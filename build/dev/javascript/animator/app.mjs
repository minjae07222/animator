//# sourceMappingURL=app.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import * as $lustre from "../lustre/lustre.mjs";
import * as $attr from "../lustre/lustre/attribute.mjs";
import * as $effect from "../lustre/lustre/effect.mjs";
import * as $element from "../lustre/lustre/element.mjs";
import * as $html from "../lustre/lustre/element/html.mjs";
import * as $event from "../lustre/lustre/event.mjs";
import * as $builtins from "./builtins.mjs";
import * as $data from "./data.mjs";
import * as $drawing from "./drawing.mjs";
import * as $editor from "./editor.mjs";
import * as $errors from "./errors.mjs";
import * as $examples from "./examples.mjs";
import {
  Ok,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  makeError,
} from "./gleam.mjs";
import * as $parser from "./parser.mjs";
import * as $render from "./render.mjs";
import * as $shape from "./shape.mjs";

const FILEPATH = "src/app.gleam";

export class Model extends $CustomType {
  constructor(source, code_open, output, shape_slider, speed, drawings, current_drawing, palette_color) {
    super();
    this.source = source;
    this.code_open = code_open;
    this.output = output;
    this.shape_slider = shape_slider;
    this.speed = speed;
    this.drawings = drawings;
    this.current_drawing = current_drawing;
    this.palette_color = palette_color;
  }
}
export const Model$Model = (source, code_open, output, shape_slider, speed, drawings, current_drawing, palette_color) =>
  new Model(source,
  code_open,
  output,
  shape_slider,
  speed,
  drawings,
  current_drawing,
  palette_color);
export const Model$isModel = (value) => value instanceof Model;
export const Model$Model$source = (value) => value.source;
export const Model$Model$0 = (value) => value.source;
export const Model$Model$code_open = (value) => value.code_open;
export const Model$Model$1 = (value) => value.code_open;
export const Model$Model$output = (value) => value.output;
export const Model$Model$2 = (value) => value.output;
export const Model$Model$shape_slider = (value) => value.shape_slider;
export const Model$Model$3 = (value) => value.shape_slider;
export const Model$Model$speed = (value) => value.speed;
export const Model$Model$4 = (value) => value.speed;
export const Model$Model$drawings = (value) => value.drawings;
export const Model$Model$5 = (value) => value.drawings;
export const Model$Model$current_drawing = (value) => value.current_drawing;
export const Model$Model$6 = (value) => value.current_drawing;
export const Model$Model$palette_color = (value) => value.palette_color;
export const Model$Model$7 = (value) => value.palette_color;

export class SetCode extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetCode = ($0) => new SetCode($0);
export const Msg$isSetCode = (value) => value instanceof SetCode;
export const Msg$SetCode$0 = (value) => value[0];

export class SetShapeSlider extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetShapeSlider = ($0) => new SetShapeSlider($0);
export const Msg$isSetShapeSlider = (value) => value instanceof SetShapeSlider;
export const Msg$SetShapeSlider$0 = (value) => value[0];

export class SetSpeed extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetSpeed = ($0) => new SetSpeed($0);
export const Msg$isSetSpeed = (value) => value instanceof SetSpeed;
export const Msg$SetSpeed$0 = (value) => value[0];

export class ToggleCode extends $CustomType {}
export const Msg$ToggleCode$const = new ToggleCode();
export const Msg$ToggleCode = () => Msg$ToggleCode$const;
export const Msg$isToggleCode = (value) => value instanceof ToggleCode;

export class SelectDrawing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SelectDrawing = ($0) => new SelectDrawing($0);
export const Msg$isSelectDrawing = (value) => value instanceof SelectDrawing;
export const Msg$SelectDrawing$0 = (value) => value[0];

export class SetPaletteColor extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetPaletteColor = ($0) => new SetPaletteColor($0);
export const Msg$isSetPaletteColor = (value) =>
  value instanceof SetPaletteColor;
export const Msg$SetPaletteColor$0 = (value) => value[0];

const default_code = "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n";

/**
 * Your app's public address, once you've deployed it in Problem 13, such as
 * "https://your-username.github.io/animator/".
 */
export const public_url = "";

/**
 * Set to True if you would like your app's URL included in the course gallery.
 */
export const include_app_in_gallery = false;

/**
 * A link to your video from Problem 14, which anyone with the link can watch.
 */
export const video_url = "";

/**
 * Set to True if you would like your video included in the course gallery.
 */
export const include_video_in_gallery = false;

function find_source(loop$drawings, loop$target, loop$fallback) {
  while (true) {
    let drawings = loop$drawings;
    let target = loop$target;
    let fallback = loop$fallback;
    if (drawings instanceof $Empty) {
      return fallback;
    } else {
      let rest = drawings.tail;
      let name = drawings.head[0];
      let src = drawings.head[1];
      let $ = name === target;
      if ($) {
        return src;
      } else {
        loop$drawings = rest;
        loop$target = target;
        loop$fallback = fallback;
      }
    }
  }
}

export function init(_) {
  let _block;
  let $1 = $data.load_saved();
  if ($1 instanceof Ok) {
    let raw = $1[0];
    _block = $data.decode_library(raw, $examples.all);
  } else {
    _block = $data.decode_library("", $examples.all);
  }
  let $ = _block;
  let current_drawing = $[0];
  let drawings = $[1];
  let initial_source = find_source(drawings, current_drawing, default_code);
  return [
    new Model(
      initial_source,
      true,
      "",
      0,
      1.0,
      drawings,
      current_drawing,
      "#000000",
    ),
    $effect.batch(
      listPrepend(
        $editor.mount(default_code, (var0) => { return new SetCode(var0); }),
        listPrepend(
          $effect.from(
            (dispatch) => { return dispatch(new SetCode(default_code)); },
          ),
          $List$Empty$const,
        ),
      ),
    ),
  ];
}

function run_source(shape_slider, source) {
  let $ = $parser.parse_program(source, $builtins.global_frame());
  if ($ instanceof Ok) {
    let program = $[0];
    let _pipe = $drawing.try_draw(shape_slider, program);
    return $result.map_error(_pipe, $errors.error_message);
  } else {
    return $;
  }
}

function redraw(model) {
  let $ = run_source(model.shape_slider, model.source);
  if ($ instanceof Ok) {
    let paths = $[0];
    let render_paths = $list.map(
      paths,
      (p) => { return $render.render_path(p, "#000000"); },
    );
    $render.set_drawing(render_paths);
    return [
      new Model(
        model.source,
        model.code_open,
        $string.inspect(paths),
        model.shape_slider,
        model.speed,
        model.drawings,
        model.current_drawing,
        model.palette_color,
      ),
      $effect.none(),
    ];
  } else {
    let msg = $[0];
    return [
      new Model(
        model.source,
        model.code_open,
        msg,
        model.shape_slider,
        model.speed,
        model.drawings,
        model.current_drawing,
        model.palette_color,
      ),
      $effect.none(),
    ];
  }
}

export function update(model, msg) {
  if (msg instanceof SetCode) {
    let text = msg[0];
    let $ = run_source(10, text);
    if ($ instanceof Ok) {
      let paths = $[0];
      return [
        new Model(
          text,
          model.code_open,
          $string.inspect(paths),
          model.shape_slider,
          model.speed,
          model.drawings,
          model.current_drawing,
          model.palette_color,
        ),
        (() => {
          let render_paths = $list.map(
            paths,
            (p) => { return $render.render_path(p, "#000000"); },
          );
          $render.set_drawing(render_paths);
          return $effect.none();
        })(),
      ];
    } else {
      let msg$1 = $[0];
      return [
        new Model(
          text,
          model.code_open,
          msg$1,
          model.shape_slider,
          model.speed,
          model.drawings,
          model.current_drawing,
          model.palette_color,
        ),
        $effect.none(),
      ];
    }
  } else if (msg instanceof SetShapeSlider) {
    let val = msg[0];
    let _block;
    let _pipe = $int.parse(val);
    _block = $result.unwrap(_pipe, model.shape_slider);
    let slider = _block;
    return redraw(
      new Model(
        model.source,
        model.code_open,
        model.output,
        slider,
        model.speed,
        model.drawings,
        model.current_drawing,
        model.palette_color,
      ),
    );
  } else if (msg instanceof SetSpeed) {
    let val = msg[0];
    let _block;
    let _pipe = $float.parse(val);
    _block = $result.unwrap(_pipe, model.speed);
    let rate = _block;
    $render.set_speed(rate);
    return [
      new Model(
        model.source,
        model.code_open,
        model.output,
        model.shape_slider,
        rate,
        model.drawings,
        model.current_drawing,
        model.palette_color,
      ),
      $effect.none(),
    ];
  } else if (msg instanceof ToggleCode) {
    return [
      new Model(
        model.source,
        !model.code_open,
        model.output,
        model.shape_slider,
        model.speed,
        model.drawings,
        model.current_drawing,
        model.palette_color,
      ),
      $effect.none(),
    ];
  } else if (msg instanceof SelectDrawing) {
    let selected = msg[0];
    if (selected === "__new__") {
      let new_name = $data.prompt_drawing_name();
      if (new_name === "") {
        return [model, $effect.none()];
      } else {
        let updated_drawings = $list.append(
          model.drawings,
          listPrepend([new_name, default_code], $List$Empty$const),
        );
        $data.save_text($data.encode_library(new_name, updated_drawings));
        let next_model = new Model(
          default_code,
          model.code_open,
          model.output,
          model.shape_slider,
          model.speed,
          updated_drawings,
          new_name,
          model.palette_color,
        );
        return [
          next_model,
          $editor.mount(default_code, (var0) => { return new SetCode(var0); }),
        ];
      }
    } else {
      let chosen_src = find_source(model.drawings, selected, model.source);
      $data.save_text($data.encode_library(selected, model.drawings));
      let next_model = new Model(
        chosen_src,
        model.code_open,
        model.output,
        model.shape_slider,
        model.speed,
        model.drawings,
        selected,
        model.palette_color,
      );
      return [
        next_model,
        $editor.mount(chosen_src, (var0) => { return new SetCode(var0); }),
      ];
    }
  } else {
    let hex = msg[0];
    return redraw(
      new Model(
        model.source,
        model.code_open,
        model.output,
        model.shape_slider,
        model.speed,
        model.drawings,
        model.current_drawing,
        hex,
      ),
    );
  }
}

function view_reveal_code(model) {
  let $ = model.code_open;
  if ($) {
    return $element.none();
  } else {
    return $html.button(
      listPrepend(
        $attr.class$("icon-btn reveal-code"),
        listPrepend(
          $attr.attribute("title", "Show code"),
          listPrepend($event.on_click(Msg$ToggleCode$const), $List$Empty$const),
        ),
      ),
      listPrepend($html.text("⟩"), $List$Empty$const),
    );
  }
}

function view_anim(model) {
  return $html.div(
    listPrepend($attr.class$("canvas-area"), $List$Empty$const),
    listPrepend(
      view_reveal_code(model),
      listPrepend(
        $element.element(
          "canvas",
          listPrepend(
            $attr.id("animation-canvas"),
            listPrepend($attr.class$("canvas"), $List$Empty$const),
          ),
          $List$Empty$const,
        ),
        listPrepend(
          $html.pre(
            listPrepend($attr.class$("output"), $List$Empty$const),
            listPrepend($html.text(model.output), $List$Empty$const),
          ),
          listPrepend(
            $element.element(
              "input",
              listPrepend(
                $attr.type_("range"),
                listPrepend(
                  $attr.attribute("data-test-id", "shape-slider"),
                  listPrepend(
                    $attr.attribute("min", "0"),
                    listPrepend(
                      $attr.attribute("max", "10"),
                      listPrepend(
                        $event.on_input(
                          (var0) => { return new SetShapeSlider(var0); },
                        ),
                        $List$Empty$const,
                      ),
                    ),
                  ),
                ),
              ),
              $List$Empty$const,
            ),
            listPrepend(
              $element.element(
                "input",
                listPrepend(
                  $attr.type_("range"),
                  listPrepend(
                    $attr.attribute("data-test-id", "speed-slider"),
                    listPrepend(
                      $attr.min("-3"),
                      listPrepend(
                        $attr.max("3"),
                        listPrepend(
                          $attr.step("0.1"),
                          listPrepend(
                            $attr.value($float.to_string(model.speed)),
                            listPrepend(
                              $event.on_input(
                                (var0) => { return new SetSpeed(var0); },
                              ),
                              $List$Empty$const,
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
                $List$Empty$const,
              ),
              $List$Empty$const,
            ),
          ),
        ),
      ),
    ),
  );
}

export function view(model) {
  let _block;
  let $ = model.code_open;
  if ($) {
    _block = "app";
  } else {
    _block = "app code-hidden";
  }
  let app_class = _block;
  return $html.div(
    listPrepend($attr.class$(app_class), $List$Empty$const),
    listPrepend(
      $html.div(
        listPrepend($attr.class$("code-col"), $List$Empty$const),
        listPrepend($editor.view_panel(Msg$ToggleCode$const), $List$Empty$const),
      ),
      listPrepend(
        $element.element(
          "select",
          listPrepend(
            $attr.attribute("data-test-id", "drawing-select"),
            listPrepend(
              $event.on_input((var0) => { return new SelectDrawing(var0); }),
              $List$Empty$const,
            ),
          ),
          $list.append(
            $list.map(
              model.drawings,
              (pair) => {
                let name = pair[0];
                return $element.element(
                  "option",
                  listPrepend($attr.attribute("value", name), $List$Empty$const),
                  listPrepend($html.text(name), $List$Empty$const),
                );
              },
            ),
            listPrepend(
              $element.element(
                "option",
                listPrepend(
                  $attr.attribute("value", "__new__"),
                  $List$Empty$const,
                ),
                listPrepend($html.text("New drawing ..."), $List$Empty$const),
              ),
              $List$Empty$const,
            ),
          ),
        ),
        listPrepend(view_anim(model), $List$Empty$const),
      ),
    ),
  );
}

export function main() {
  let app = $lustre.application(init, update, view);
  let $ = $lustre.start(app, "#app", undefined);
  if (!($ instanceof Ok)) {
    throw makeError(
      "let_assert",
      FILEPATH,
      "app",
      296,
      "main",
      "Pattern match failed, no pattern matched the value.",
      {
        value: $,
        start: 9661,
        end: 9710,
        pattern_start: 9672,
        pattern_end: 9677
      }
    )
  }
  return undefined;
}
