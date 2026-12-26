import variant from "@jitl/quickjs-singlefile-browser-release-sync";
import { newQuickJSWASMModuleFromVariant } from "quickjs-emscripten-core";
const engine = await newQuickJSWASMModuleFromVariant(variant);
export function run(source, input) {
  const vm = engine.newContext();
  vm.runtime.setMemoryLimit(16 * 1024 * 1024);
  const deadline = Date.now() + 1100;
  vm.runtime.setInterruptHandler(() => Date.now() > deadline);
  try {
    const result = vm.evalCode(
      source + "\n;JSON.stringify(solve(" + JSON.stringify(input) + "))",
    );
    if (result.error) {
      const message = vm.dump(result.error);
      result.error.dispose();
      throw Error(message?.message || String(message));
    }
    const output = vm.dump(result.value);
    result.value.dispose();
    if (typeof output !== "string") throw Error("Return a value from solve.");
    return JSON.parse(output);
  } finally {
    vm.dispose();
  }
}
