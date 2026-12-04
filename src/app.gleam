//// Animator -- an application for program-generated drawings.

import builtins
import data
import drawing
import editor
import errors
import examples
import gleam/float
import gleam/int
import gleam/list
import gleam/result
import gleam/string
import lustre
import lustre/attribute as attr
import lustre/effect.{type Effect}
import lustre/element.{type Element}
import lustre/element/html
import lustre/event
import parser
import render
import shape.{type Path}

/// Your app's public address, once you've deployed it in Problem 13, such as
/// "https://your-username.github.io/animator/".
pub const public_url = "https://minjae07222.github.io/animator/public/"

/// Set to True if you would like your app's URL included in the course gallery.
pub const include_app_in_gallery = False

/// A link to your video from Problem 14, which anyone with the link can watch.
pub const video_url = ""

/// Set to True if you would like your video included in the course gallery.
pub const include_video_in_gallery = False

const default_code =
  "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n"

// ── Model ──────────────────────────────────────────────────────────────────────

pub type Model {
  Model(
    // The code in the editor.
    source: String,
    // Whether the code editor is shown.
    code_open: Bool,
    output: String,
    shape_slider: Int,
    speed: Float,
    drawings: List(#(String, String)),
    current_drawing: String,
    palette_color: String,
  )
}

pub type Msg {
  SetCode(String)
  SetShapeSlider(String)
  SetSpeed(String)
  // Layout controls
  ToggleCode
  SelectDrawing(String)
  SetPaletteColor(String)
}

// ── Init ───────────────────────────────────────────────────────────────────────

fn find_source(
  drawings: List(#(String, String)),
  target: String,
  fallback: String,
) -> String {
  case drawings {
    [] -> fallback
    [#(name, src), ..rest] ->
      case name == target {
        True -> src
        False -> find_source(rest, target, fallback)
      }
  }
}

pub fn init(_flags: Nil) -> #(Model, Effect(Msg)) {
  let #(current_drawing, drawings) = case data.load_saved() {
    Ok(raw) -> data.decode_library(raw, examples.all)
    Error(_) -> data.decode_library("", examples.all)
  }
  let initial_source = find_source(drawings, current_drawing, default_code)
  #(
    Model(
      source: initial_source,
      code_open: True,
      output: "",
      shape_slider: 0,
      speed: 1.0,
      drawings: drawings,
      current_drawing: current_drawing,
      palette_color: "#000000",
    ),
    // Effects that happen automatically at the start go here.
    effect.batch([
      editor.mount(initial_source, SetCode),
      effect.from(fn(dispatch) { dispatch(SetCode(initial_source)) }),
    ]),
  )
}

// Parse and evaluate a draw function at the given shape-slider value, returning
// the rendered paths on success, or a human-readable message on failure.
fn run_source(shape_slider: Int, source: String) -> Result(List(Path), String) {
  case parser.parse_program(source, builtins.global_frame()) {
    Error(msg) -> Error(msg)
    Ok(program) ->
      drawing.try_draw(shape_slider, program)
      // Convert Error(EvalError) to Error(String) with a useful error message.
      |> result.map_error(errors.error_message)
  }
}

// ── Update ─────────────────────────────────────────────────────────────────────

pub fn update(model: Model, msg: Msg) -> #(Model, Effect(Msg)) {
  case msg {
    ToggleCode -> #(Model(..model, code_open: !model.code_open), effect.none())

    // After each keystroke in the editor, evaluate user code and report errors.
    SetCode(text) -> {
      let drawings =
        list.map(model.drawings, fn(pair) {
          let #(name, _) = pair
          case name == model.current_drawing {
            True -> #(name, text)
            False -> pair
          }
        })

      data.save_text(data.encode_library(model.current_drawing, drawings))
      redraw(Model(..model, source: text, drawings: drawings))
    }
    SetShapeSlider(val) -> {
      let slider = int.parse(val) |> result.unwrap(model.shape_slider)
      redraw(Model(..model, shape_slider: slider))
    }
    SetSpeed(val) -> {
      let rate = case int.parse(val) {
        Ok(n) -> int.to_float(n)
        Error(_) -> float.parse(val) |> result.unwrap(model.speed)
      }
      render.set_speed(rate)
      #(Model(..model, speed: rate), effect.none())
    }
    SelectDrawing(selected) ->
      case selected {
        "__new__" -> {
          let new_name = data.prompt_drawing_name()
          case new_name {
            "" -> #(model, effect.none())
            _ -> {
              let updated_drawings =
                list.append(model.drawings, [#(new_name, default_code)])
              data.save_text(data.encode_library(new_name, updated_drawings))
              let next_model =
                Model(
                  ..model,
                  drawings: updated_drawings,
                  current_drawing: new_name,
                  source: default_code,
                )
              #(
                next_model,
                effect.batch([
                  editor.mount(default_code, SetCode),
                  effect.from(fn(dispatch) { dispatch(SetCode(default_code)) }),
                ]),
              )
            }
          }
        }
        _ -> {
          let chosen_src = find_source(model.drawings, selected, model.source)
          data.save_text(data.encode_library(selected, model.drawings))
          let next_model =
            Model(..model, current_drawing: selected, source: chosen_src)
          #(
            next_model,
            effect.batch([
              editor.mount(chosen_src, SetCode),
              effect.from(fn(dispatch) { dispatch(SetCode(chosen_src)) }),
            ]),
          )
        }
      }
    SetPaletteColor(hex) -> redraw(Model(..model, palette_color: hex))
  }
}

fn redraw(model: Model) -> #(Model, Effect(Msg)) {
  case run_source(model.shape_slider, model.source) {
    Ok(paths) -> {
      let render_paths =
        list.map(paths, fn(p) { render.render_path(p, model.palette_color) })
      render.set_drawing(render_paths)
      #(Model(..model, output: string.inspect(paths)), effect.none())
    }
    Error(msg) -> #(Model(..model, output: msg), effect.none())
  }
}

// ── View ──────────────────────────────────────────────────────────────────
//
// Two side-by-side panes: the code editor on the left and its rendered output on
// the right. The code column can be hidden to expand the right pane.

pub fn view(model: Model) -> Element(Msg) {
  let app_class = case model.code_open {
    True -> "app"
    False -> "app code-hidden"
  }
  // The code column still exists even when hidden (CSS collapses it) so the
  // mounted CodeMirror editor keeps its state across show/hide.
  html.div([attr.class(app_class)], [
    html.div([attr.class("code-col")], [
      editor.view_panel(ToggleCode),
    ]),
    element.element(
      "select",
      [
        attr.attribute("data-test-id", "drawing-select"),
        event.on_input(SelectDrawing),
      ],
      list.append(
        list.map(model.drawings, fn(pair) {
          let #(name, _) = pair
          element.element(
            "option",
            [
              attr.attribute("value", name),
              attr.selected(name == model.current_drawing),
            ],
            [
              html.text(name),
            ],
          )
        }),
        [
          element.element("option", [attr.attribute("value", "__new__")], [
            html.text("New drawing ..."),
          ]),
        ],
      ),
    ),
    view_anim(model),
  ])
}

fn view_anim(model: Model) -> Element(Msg) {
  html.div([attr.class("canvas-area")], [
    view_reveal_code(model),
    element.element(
      "label",
      [
        attr.style("position", "absolute"),
        attr.style("top", "8px"),
        attr.style("right", "12px"),
        attr.style("z-index", "1"),
        attr.style("background", "#1a1a2e"),
        attr.style("color", "white"),
        attr.style("padding", "4px 8px"),
      ],
      [
        html.text("Line color "),
        element.element(
          "input",
          [
            attr.type_("color"),
            attr.style("width", "32px"),
            attr.value(model.palette_color),
            attr.attribute("data-test-id", "color-picker"),
            event.on_input(SetPaletteColor),
          ],
          [],
        ),
      ],
    ),
    element.element(
      "canvas",
      [attr.id("animation-canvas"), attr.class("canvas")],
      [],
    ),
    html.pre([attr.class("output")], [html.text(model.output)]),
    element.element(
      "input",
      [
        attr.type_("range"),
        attr.attribute("data-test-id", "shape-slider"),
        attr.attribute("min", "0"),
        attr.attribute("max", "100"),
        attr.value(int.to_string(model.shape_slider)),
        event.on_input(SetShapeSlider),
      ],
      [],
    ),
    element.element(
      "input",
      [
        attr.type_("range"),
        attr.attribute("data-test-id", "speed-slider"),
        attr.min("-3"),
        attr.max("3"),
        attr.step("0.1"),
        attr.value(float.to_string(model.speed)),
        event.on_input(SetSpeed),
      ],
      [],
    ),
  ])
}

// The button that brings the code column back, overlaid on the top-left of the
// right pane. Nothing is rendered while the column is already showing (its own
// header holds the button that hides it).
fn view_reveal_code(model: Model) -> Element(Msg) {
  case model.code_open {
    True -> element.none()
    False ->
      html.button(
        [
          attr.class("icon-btn reveal-code"),
          attr.attribute("title", "Show code"),
          event.on_click(ToggleCode),
        ],
        [html.text("⟩")],
      )
  }
}

// ── Main ───────────────────────────────────────────────────────────────────────

pub fn main() -> Nil {
  let app = lustre.application(init, update, view)
  let assert Ok(_) = lustre.start(app, "#app", Nil)
  Nil
}
