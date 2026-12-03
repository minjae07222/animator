import gleam/string
import gleam/list

//// The library of saved drawings. A drawing is a name and the source of its draw
//// function.

// ── localStorage (data_ffi.mjs) ───────────────────────────────────────────────

/// The string stored in localStorage under key, or an Error if there isn't one.
@external(javascript, "./data_ffi.mjs", "storageGet")
pub fn storage_get(key: String) -> Result(String, Nil)

/// Store value in localStorage under key, replacing anything already there. If that
/// isn't possible, this logs the reason to the browser console.
@external(javascript, "./data_ffi.mjs", "storageSet")
pub fn storage_set(key: String, value: String) -> Nil

// ── The new-drawing prompt (data_ffi.mjs) ─────────────────────────────────────

/// Prompt the user to name a new drawing; "" (empty string) means they
/// cancelled or left it blank.
@external(javascript, "./data_ffi.mjs", "promptDrawingName")
pub fn prompt_drawing_name() -> String

const storage_key = "animatory_library"

pub fn load_saved() -> Result(String, Nil) {
    storage_get(storage_key)
}

pub fn save_text(value: String) -> Nil {
    storage_set(storage_key, value)
}

const sep = "\n===ANIMATOR_SEP===\n"

pub fn encode_library(current: String, drawings: List(#(String, String))) -> String {
    let items = 
    list.map(drawings, fn(pair) {
        let #(name, src) = pair
        name <> sep <> src
    })
    string.join([current, ..items], sep)
}

pub fn decode_library(
    raw: String,
    fallback: List(#(String, String)),
) -> #(String, List(#(String, String))) {
    let parts = string.split(raw, sep)
    case parts {
        [current, ..rest] -> {
            let parsed = pair_up(rest)
            case parsed {
                [] -> init_from_examples(fallback)
                _ -> #(current, parsed)
            }
        }
        _ -> init_from_examples(fallback)
    }
}

fn pair_up(items: List(String)) -> List(#(String, String)) {
    case items {
        [name, src, ..tail] -> [#(name, src), ..pair_up(tail)]
        _ -> []
    }
}

fn init_from_examples(
    fallback: List(#(String, String)),
) -> #(String, List(#(String,String))) {
    case fallback {
        [#(first_name, _), ..] -> #(first_name, fallback)
        [] -> #("untitled", [])
    }
}