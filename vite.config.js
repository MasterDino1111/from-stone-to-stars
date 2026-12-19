// three.js in its own file: it rarely changes, so browsers keep it cached between game updates
export default { build: { chunkSizeWarningLimit: 900, rollupOptions: { output: { manualChunks: id => (id.includes('node_modules/three') ? 'three' : undefined) } } } };
