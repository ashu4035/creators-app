// Some Windows installations block native SWC. Resolve the matching JS bindings explicitly.
if (process.platform === "win32") {
  process.env.NEXT_TEST_WASM_DIR = "node_modules/@next/swc-wasm-nodejs";
  process.env.NEXT_TEST_WASM = "1";
}
export default { devIndicators: false };
