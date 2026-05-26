<template>
  <div class="container mt-4 tree-view">
    <h2>Árbol Genealógico</h2>

    <div class="mb-3 d-flex gap-2">
      <button class="btn btn-secondary" @click="$router.push('/')">
        ⬅ Volver
      </button>

      <button class="btn btn-success" @click="exportToPNG" :disabled="isExporting">
        {{ isExporting ? 'Generando...' : '📄 Exportar Árbol' }}
      </button>
    </div>

    <PersonSelect v-model="selectedId" />

    <div ref="treeContainer" class="border rounded bg-light tree-wrapper" style="min-height: 400px;"></div>
  </div>
</template>

<script>
import { createApp } from 'vue';
import * as d3 from "d3";
import { dagre } from "d3-dag";
import domtoimage from 'dom-to-image-more';

import api from "../services/api";

import PersonSelect from "../components/PersonSelect.vue";
import PersonNode from '../components/PersonNode.vue';
import MarriageNode from '../components/MarriageNode.vue';

export default {
  components: {
    PersonSelect
  },

  data() {
    return {
      nodes: [],
      links: [],
      selectedId: null,
      isExporting: false,
      layoutGraph: null,
      nodeDataMap: null
    };
  },

  async mounted() {
    try {
      const res = await api.get("/person/tree-advanced");

      this.nodes = res.data.nodes || [];
      this.links = res.data.links || [];

      this.draw();

    } catch (err) {
      console.error("Error cargando árbol:", err);
    }
  },

  watch: {
    selectedId() {
      if (this.nodes.length) {
        this.draw();
      }
    }
  },

  methods: {

    draw() {

      if (!this.nodes.length) return;

      const P_W = 160;
      const P_H = 90;

      const M_W = 130;
      const M_H = 60;

      const nodeDataMap = new Map();

      this.nodes.forEach(n => {
        nodeDataMap.set(n.id, n);
      });

      const grf = new dagre.graphlib.Graph();

      grf.setGraph({
        rankdir: "TB",
        nodesep: 20,
        ranksep: 40,
        edgesep: 20
      });

      grf.setDefaultEdgeLabel(() => ({}));

      this.nodes.forEach(n => {

        grf.setNode(
          n.id,
          n.type === "marriage"
            ? { width: M_W, height: M_H }
            : { width: P_W, height: P_H }
        );
      });

      const marriageMap = new Map();
      const personToMarriage = new Map();

      this.links
        .filter(l => l.type === "participa")
        .forEach(l => {

          if (!marriageMap.has(l.target)) {
            marriageMap.set(l.target, []);
          }

          marriageMap.get(l.target).push(l.source);

          personToMarriage.set(l.source, l.target);
        });

      const childToParents = new Map();

      this.links
        .filter(l => l.type === "parent")
        .forEach(l => {

          if (!childToParents.has(l.target)) {
            childToParents.set(l.target, []);
          }

          childToParents.get(l.target).push(l.source);
        });

      const finalLinks = [];

      marriageMap.forEach((parents, marriageId) => {

        parents.forEach(parentId => {

          finalLinks.push({
            source: parentId,
            target: marriageId
          });
        });

        childToParents.forEach((parents, childId) => {

          const bothParentsAreMarried = parents.every(p =>
            personToMarriage.has(p) &&
            personToMarriage.get(p) === marriageId
          );

          if (bothParentsAreMarried && parents.length === 2) {

            finalLinks.push({
              source: marriageId,
              target: childId
            });
          }
        });
      });

      childToParents.forEach((parents, childId) => {

        parents.forEach(parentId => {

          const isMarried =
            personToMarriage.has(parentId);

          const bothParentsLinked =
            parents.every(p => {

              const marriage =
                personToMarriage.get(p);

              return marriage &&
                marriageMap.get(marriage).length === 2;
            });

          if (!isMarried || !bothParentsLinked) {

            const alreadyLinked =
              finalLinks.some(l =>
                l.source === marriageMap.get(
                  personToMarriage.get(parentId)
                )?.[0]
                ||
                l.source === marriageMap.get(
                  personToMarriage.get(parentId)
                )?.[1]
              );

            if (!alreadyLinked || !isMarried) {

              finalLinks.push({
                source: parentId,
                target: childId
              });
            }
          }
        });
      });

      finalLinks.forEach(l => {
        grf.setEdge(l.source, l.target);
      });

      dagre.layout(grf);

      this.layoutGraph = grf;
      this.nodeDataMap = nodeDataMap;

      const width = 1270;

      const height = Math.max(
        600,
        (grf.graph().height || 400) + 100
      );

      d3.select(this.$refs.treeContainer)
        .selectAll("*")
        .remove();

      const svg = d3.select(this.$refs.treeContainer)
        .append("svg")
        .attr("width", width)
        .attr("height", height)
        .attr("viewBox", [0, 0, width, height]);

      const g = svg.append("g");

      svg.call(
        d3.zoom().on("zoom", (event) => {
          g.attr("transform", event.transform);
        })
      );

      g.selectAll("path.link")
        .data(grf.edges())
        .join("path")
        .attr("class", "link")
        .attr("fill", "none")
        .attr("stroke", "#94a3b8")
        .attr("stroke-width", 2)
        .attr("d", d => {

          const s = grf.node(d.v);
          const t = grf.node(d.w);

          const sy = s.y + s.height / 2;
          const ty = t.y - t.height / 2;

          return `
            M${s.x},${sy}
            C${s.x},${(sy + ty) / 2}
            ${t.x},${(sy + ty) / 2}
            ${t.x},${ty}
          `;
        });

      g.selectAll("foreignObject.person")
        .data(
          grf.nodes().filter(
            id => nodeDataMap.get(id)?.type !== "marriage"
          ),
          d => d
        )
        .join(
          enter => {

            const fo = enter.append("foreignObject")
              .attr("width", P_W)
              .attr("height", P_H)
              .attr("x", d => grf.node(d).x - P_W / 2)
              .attr("y", d => grf.node(d).y - P_H / 2);

            fo.append("xhtml:div")
              .style("width", "100%")
              .style("height", "100%")
              .each((d, i, nodes) => {

                const app = createApp(PersonNode, {
                  data: nodeDataMap.get(d),
                  selectedId: this.selectedId
                });

                app.mount(nodes[i]);

                nodes[i].__vue_app__ = app;
              });

            return fo;
          },

          update => update,

          exit =>
            exit
              .each(el => el.__vue_app__?.unmount())
              .remove()
        );

      g.selectAll("foreignObject.marriage")
        .data(
          grf.nodes().filter(
            id => nodeDataMap.get(id)?.type === "marriage"
          ),
          d => d
        )
        .join(
          enter => {

            const fo = enter.append("foreignObject")
              .attr("width", M_W)
              .attr("height", M_H)
              .attr("x", d => grf.node(d).x - M_W / 2)
              .attr("y", d => grf.node(d).y - M_H / 2);

            fo.append("xhtml:div")
              .style("width", "100%")
              .style("height", "100%")
              .each((d, i, nodes) => {

                const app = createApp(MarriageNode, {
                  data: nodeDataMap.get(d)
                });

                app.mount(nodes[i]);

                nodes[i].__vue_app__ = app;
              });

            return fo;
          },

          update => update,

          exit =>
            exit
              .each(el => el.__vue_app__?.unmount())
              .remove()
        );
    },

    async exportToPNG() {

      try {

        this.isExporting = true;

        await this.$nextTick();

        const node = this.$refs.treeContainer;

        const scale = 3;

        const width = node.scrollWidth;
        const height = node.scrollHeight;

        const dataUrl = await domtoimage.toPng(node, {

          quality: 1,

          bgcolor: '#ffffff',

          width: width * scale,
          height: height * scale,

          style: {
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            width: width + 'px',
            height: height + 'px',
            overflow: 'visible'
          }
        });

        const link = document.createElement('a');

        link.download = 'arbol-genealogico.png';

        link.href = dataUrl;

        link.click();

      } catch (err) {

        console.error(err);

      } finally {

        this.isExporting = false;
      }
    }
  }
};
</script>

<style scoped>
.tree-wrapper {
  overflow: visible !important;
}
</style>