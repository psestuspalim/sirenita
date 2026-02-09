<script lang="ts">
  import { SvelteFlow, Background, Controls, type Node, type Edge } from '@xyflow/svelte';
  import '@xyflow/svelte/dist/style.css';
  import { mermaidToFlow, flowToMermaid } from '$lib/util/visualEditorUtils';
  import { writable } from 'svelte/store';

  let { code, onUpdate } = $props<{
    code: string;
    onUpdate: (code: string) => void;
  }>();

  const nodes = writable<Node[]>([]);
  const edges = writable<Edge[]>([]);

  let internalUpdate = false;

  // Sync Code -> Graph
  $effect(() => {
    if (code && !internalUpdate) {
      try {
        const { nodes: newNodes, edges: newEdges } = mermaidToFlow(code);
        nodes.set(newNodes);
        edges.set(newEdges);
      } catch (e) {
        console.error('Failed to parse mermaid to flow', e);
      }
    }
  });

  // Function to sync Graph -> Code
  const syncToCode = () => {
    internalUpdate = true;
    setTimeout(() => {
      nodes.subscribe((currentNodes) => {
        edges.subscribe((currentEdges) => {
          const newCode = flowToMermaid(currentNodes, currentEdges);
          if (newCode !== code) {
            onUpdate(newCode);
          }
        })();
      })();

      setTimeout(() => {
        internalUpdate = false;
      }, 500);
    }, 50);
  };
</script>

<div class="relative h-full w-full flex-grow bg-gray-50">
  <SvelteFlow
    nodes={$nodes}
    edges={$edges}
    fitView
    onconnect={syncToCode}
    ondelete={syncToCode}
    onnodedragstop={syncToCode}>
    <Background />
    <Controls />
  </SvelteFlow>
</div>
