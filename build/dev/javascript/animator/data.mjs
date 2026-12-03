//# sourceMappingURL=data.mjs.map
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import {
  storageGet as storage_get,
  storageSet as storage_set,
  promptDrawingName as prompt_drawing_name,
} from "./data_ffi.mjs";
import {
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
} from "./gleam.mjs";

export { prompt_drawing_name, storage_get, storage_set };

const storage_key = "animatory_library";

const sep = "\n===ANIMATOR_SEP===\n";

export function load_saved() {
  return storage_get(storage_key);
}

export function save_text(value) {
  return storage_set(storage_key, value);
}

export function encode_library(current, drawings) {
  let items = $list.map(
    drawings,
    (pair) => {
      let name = pair[0];
      let src = pair[1];
      return (name + sep) + src;
    },
  );
  return $string.join(listPrepend(current, items), sep);
}

function init_from_examples(fallback) {
  if (fallback instanceof $Empty) {
    return ["untitled", $List$Empty$const];
  } else {
    let first_name = fallback.head[0];
    return [first_name, fallback];
  }
}

function pair_up(items) {
  if (items instanceof $Empty) {
    return $List$Empty$const;
  } else {
    let $ = items.tail;
    if ($ instanceof $Empty) {
      return $List$Empty$const;
    } else {
      let name = items.head;
      let src = $.head;
      let tail = $.tail;
      return listPrepend([name, src], pair_up(tail));
    }
  }
}

export function decode_library(raw, fallback) {
  let parts = $string.split(raw, sep);
  if (parts instanceof $Empty) {
    return init_from_examples(fallback);
  } else {
    let current = parts.head;
    let rest = parts.tail;
    let parsed = pair_up(rest);
    if (parsed instanceof $Empty) {
      return init_from_examples(fallback);
    } else {
      return [current, parsed];
    }
  }
}
