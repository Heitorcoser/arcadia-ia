/* =========================================================================
   ARCÁDIA STUDIO · autocompletar de código (estilo Visual Studio)
   - Ao digitar, abre uma lista do comando mais provável ao menos provável.
   - O que COMEÇA com o que foi digitado vem sempre primeiro.
   - Enter (ou Tab) com um item escolhido escreve o comando e NÃO pula linha.
     Sem lista aberta (ou quando a palavra já está completa), Enter pula linha.
   - Setas ↑ ↓ escolhem, Esc fecha, Ctrl+Espaço abre na hora.
   - No celular: toque no item para escolher.
   Linguagens: JavaScript, TypeScript, JSX, JSON, HTML, CSS, SVG/XML, Lua
   (scripts do jogo 3D e arquivos .lua), Python e Markdown.
   ========================================================================= */
(function () {
  'use strict';
  if (window.Autocompletar) return;

  /* ===================== Dicionários ===================== */
  // "a b() c": quem termina em () é função (escreve com parênteses e o cursor fica dentro)
  function L(tipo, base, txt, d) {
    const ws = String(txt).trim().split(/\s+/).filter(Boolean), n = ws.length;
    return ws.map((w, i) => {
      const p = base - (i / Math.max(1, n)) * 30;
      if (w.endsWith('()')) { const t = w.slice(0, -2); return { t, k: 'fn', p, ins: t + '()', c: t.length + 1, d }; }
      return { t: w, k: tipo, p, d };
    });
  }
  const memo = new Map();
  const D = (chave, tipo, base, txt, d) => { if (!memo.has(chave)) memo.set(chave, L(tipo, base, txt, d)); return memo.get(chave); };

  /* ---------- JavaScript ---------- */
  const JS_KW = 'const let function return if else for while new this class async await try catch true false null undefined of in break continue switch case default typeof import export from var do throw finally instanceof extends super static get set delete yield void';
  const JS_GLOBAIS = 'document console Math window requestAnimationFrame() setTimeout() setInterval() addEventListener() JSON Array Object localStorage clearInterval() clearTimeout() parseInt() parseFloat() Date String Number Boolean Promise Map Set fetch() alert() innerWidth innerHeight Image Audio performance navigator location prompt() confirm() isNaN() cancelAnimationFrame() removeEventListener() devicePixelRatio sessionStorage AudioContext structuredClone() Symbol Error RegExp globalThis WeakMap encodeURIComponent() decodeURIComponent() btoa() atob() queueMicrotask() matchMedia() getComputedStyle() Infinity NaN';
  const MEM_JS = {
    canvas: 'fillRect() fillStyle beginPath() arc() fill() stroke() strokeStyle lineWidth clearRect() moveTo() lineTo() fillText() font textAlign drawImage() save() restore() translate() rotate() scale() closePath() strokeRect() rect() globalAlpha textBaseline measureText() ellipse() roundRect() createLinearGradient() createRadialGradient() quadraticCurveTo() bezierCurveTo() setTransform() resetTransform() lineCap lineJoin setLineDash() shadowColor shadowBlur shadowOffsetX shadowOffsetY globalCompositeOperation getImageData() putImageData() createImageData() createPattern() imageSmoothingEnabled clip() strokeText() arcTo() filter canvas transform() isPointInPath() addColorStop()',
    element: 'addEventListener() textContent innerHTML style classList appendChild() getContext() width height value querySelector() querySelectorAll() remove() append() setAttribute() getAttribute() getBoundingClientRect() id className focus() click() children parentElement removeEventListener() innerText dataset src disabled checked removeChild() insertBefore() prepend() closest() matches() hidden offsetWidth offsetHeight clientWidth clientHeight scrollTop scrollIntoView() requestFullscreen() requestPointerLock() blur() toggleAttribute() hasAttribute() removeAttribute() cloneNode() replaceWith() onclick href title tagName firstElementChild lastElementChild nextElementSibling previousElementSibling insertAdjacentHTML() animate() play() pause() files',
    document: 'getElementById() querySelector() querySelectorAll() createElement() body addEventListener() head title documentElement removeEventListener() createTextNode() getElementsByClassName() getElementsByTagName() activeElement hidden visibilityState fullscreenElement exitFullscreen() pointerLockElement exitPointerLock() cookie readyState createDocumentFragment() elementFromPoint() hasFocus()',
    console: 'log() warn() error() info() table() clear() time() timeEnd() group() groupEnd() count() assert() debug() dir() trace()',
    Math: 'random() floor() PI abs() max() min() sqrt() sin() cos() round() ceil() atan2() pow() hypot() sign() trunc() tan() atan() asin() acos() log() exp() E cbrt() log2() log10() SQRT2 fround() imul()',
    JSON: 'parse() stringify()',
    Object: 'keys() values() entries() assign() freeze() create() fromEntries() defineProperty() getPrototypeOf() hasOwn() is() seal() getOwnPropertyNames()',
    Array: 'from() isArray() of()',
    Number: 'isInteger() isFinite() isNaN() parseFloat() parseInt() MAX_SAFE_INTEGER MIN_SAFE_INTEGER EPSILON MAX_VALUE POSITIVE_INFINITY NEGATIVE_INFINITY',
    String: 'fromCharCode() raw()',
    Date: 'now() parse() UTC()',
    Promise: 'all() resolve() reject() race() allSettled() any()',
    storage: 'getItem() setItem() removeItem() clear() key() length',
    performance: 'now() mark() measure()',
    navigator: 'vibrate() userAgent clipboard getGamepads() maxTouchPoints language onLine share() serviceWorker',
    location: 'href reload() search hash pathname origin host assign() replace()',
    event: 'key preventDefault() target clientX clientY code stopPropagation() offsetX offsetY button touches changedTouches shiftKey ctrlKey altKey metaKey repeat deltaY deltaX pointerId pointerType movementX movementY pageX pageY type currentTarget buttons keyCode which timeStamp detail data',
    array: 'push() length map() filter() forEach() pop() splice() slice() includes() indexOf() find() findIndex() join() reduce() some() every() sort() reverse() shift() unshift() concat() flat() flatMap() fill() at() keys() values() entries() lastIndexOf() findLast() findLastIndex() toSorted() toReversed()',
    string: 'length split() replace() includes() toUpperCase() toLowerCase() trim() startsWith() endsWith() slice() substring() indexOf() padStart() padEnd() repeat() charAt() charCodeAt() match() replaceAll() at() trimStart() trimEnd() localeCompare() normalize() search() codePointAt() matchAll()',
    classList: 'add() remove() toggle() contains() replace() length',
    promise: 'then() catch() finally()',
    audio: 'play() pause() currentTime volume loop muted duration paused src playbackRate load() addEventListener() cloneNode()',
    audioctx: 'createOscillator() createGain() destination currentTime resume() suspend() createBufferSource() decodeAudioData() createBiquadFilter() sampleRate state close() createAnalyser()',
    osc: 'frequency type connect() start() stop() disconnect() onended detune',
    gain: 'gain connect() disconnect()',
    param: 'value setValueAtTime() linearRampToValueAtTime() exponentialRampToValueAtTime() setTargetAtTime()',
    map: 'get() set() has() delete() clear() size forEach() keys() values() entries()',
    set: 'add() has() delete() clear() size forEach() values()',
    THREE: 'Scene PerspectiveCamera WebGLRenderer Mesh BoxGeometry MeshStandardMaterial DirectionalLight AmbientLight Color Vector3 SphereGeometry PlaneGeometry MeshBasicMaterial PointLight Group Clock Raycaster Vector2 CylinderGeometry ConeGeometry TorusGeometry MeshPhongMaterial MeshLambertMaterial HemisphereLight SpotLight TextureLoader Fog GridHelper AxesHelper MathUtils Quaternion Euler OrthographicCamera BufferGeometry BufferAttribute Float32BufferAttribute Points PointsMaterial Line LineBasicMaterial Object3D DoubleSide FrontSide BackSide SRGBColorSpace ACESFilmicToneMapping PCFSoftShadowMap RepeatWrapping CapsuleGeometry IcosahedronGeometry RingGeometry CircleGeometry Sprite SpriteMaterial CanvasTexture InstancedMesh Matrix4 Box3 Sphere Plane FogExp2 LoadingManager AnimationMixer',
    three3d: 'position rotation scale add() remove() lookAt() material geometry visible castShadow receiveShadow traverse() clone() userData children parent name quaternion updateMatrixWorld() getWorldPosition() translateX() translateY() translateZ() rotateX() rotateY() rotateZ() setSize() render() setPixelRatio() domElement shadowMap aspect fov updateProjectionMatrix() background fog intensity color set() copy() normalize() length() multiplyScalar() addScaledVector() distanceTo() sub() lerp() setScalar() x y z dispose() map needsUpdate getDelta() getElapsedTime() setFromCamera() intersectObjects() intersectObject()',
    Phaser: 'Game AUTO CANVAS WEBGL Scene Math Input Scale Physics Display Geom Utils Time Tweens GameObjects',
    'this.phaser': 'add physics input load cameras time tweens sound scene make events data registry anims children matter scale sys textures game',
    'this.add': 'sprite() image() text() rectangle() circle() graphics() group() container() tileSprite() particles() tween() existing() zone() ellipse() line() polygon() triangle() star() bitmapText() dom() video()',
    'physics.add': 'sprite() image() group() staticGroup() collider() overlap() existing() staticImage() staticSprite()',
    'this.load': 'image() spritesheet() audio() atlas() json() tilemapTiledJSON() bitmapFont() svg() video() on() start() baseURL path',
    'this.input': 'keyboard on() activePointer pointer1 setDraggable() mouse addPointer()',
    keyboard: 'createCursorKeys() addKey() addKeys() on() checkDown() removeKey()',
    'this.cameras': 'main add()',
    'cameras.main': 'startFollow() setBounds() shake() flash() fade() setZoom() zoom scrollX scrollY centerOn() setBackgroundColor() fadeIn() fadeOut() ignore()',
    'this.tweens': 'add() killTweensOf() addCounter() chain()',
    'this.time': 'addEvent() delayedCall() now removeAllEvents()',
    'this.sound': 'add() play() stopAll() pauseAll() mute volume',
    'this.scene': 'start() restart() pause() resume() stop() launch() get() switch() key',
    phaserObj: 'setVelocity() setVelocityX() setVelocityY() setCollideWorldBounds() setBounce() setGravityY() setScale() setOrigin() setTint() clearTint() setAlpha() setDepth() setInteractive() destroy() setPosition() setDisplaySize() setSize() setText() setFill() setFontSize() play() anims body x y angle flipX flipY setFlipX() setImmovable() disableBody() enableBody() refreshBody() setFrame() on() once() off() emit() active visible',
  };
  const TS_EXTRA = 'interface type enum implements private public protected readonly abstract declare namespace keyof as unknown never any number string boolean void object satisfies';
  const TS_TIPOS = 'Record Partial Readonly Array Promise HTMLElement HTMLCanvasElement HTMLButtonElement HTMLInputElement HTMLDivElement HTMLImageElement CanvasRenderingContext2D KeyboardEvent MouseEvent PointerEvent TouchEvent Event ReturnType Pick Omit Required NonNullable';
  const JSX_EXTRA = 'useState() useEffect() useRef() useMemo() useCallback() useContext() useReducer() React ReactDOM createRoot() Fragment className onClick onChange htmlFor props children';
  const EVENTOS_DOM = 'click keydown keyup pointerdown pointerup pointermove mousedown mouseup mousemove touchstart touchend touchmove load resize input change submit wheel contextmenu blur focus visibilitychange DOMContentLoaded dblclick mouseenter mouseleave pointercancel ended play pause scroll gamepadconnected';
  const TECLAS_KEY = 'ArrowLeft ArrowRight ArrowUp ArrowDown Enter Escape Shift Control Tab Backspace w a s d Space';
  const TECLAS_CODE = 'KeyW KeyA KeyS KeyD Space ArrowLeft ArrowRight ArrowUp ArrowDown Enter Escape ShiftLeft ControlLeft KeyE KeyQ KeyR KeyF Digit1 Digit2 Digit3';

  /* ---------- API dos scripts do jogo 3D (Lua e JavaScript) ---------- */
  const LUA_KW = 'local function end if then else elseif for in do while return not and or nil true false repeat until break continue goto';
  const STUDIO_GLOBAIS = 'game workspace script print() warn() wait() task Instance Vector3 Color3 UDim2 Vector2 TweenInfo Enum BrickColor math string table pairs() ipairs() tostring() tonumber() typeof() type() pcall() error() require() os tick() time() spawn() delay() next() select() unpack() setmetatable() getmetatable() rawget() rawset() coroutine CFrame utf8 assert()';
  const LUA_GLOBAIS_ARQ = 'print() js require() math string table pairs() ipairs() tostring() tonumber() type() pcall() error() os next() select() setmetatable() getmetatable() rawget() rawset() coroutine assert() utf8';
  const STUDIO_METODOS = 'Connect() GetService() FindFirstChild() WaitForChild() Clone() Destroy() GetChildren() IsA() Play() Stop() Create() GetDescendants() GetPlayerFromCharacter() TakeDamage() Disconnect() Once() Wait() FireServer() FireAllClients() FireClient() MoveTo() AddItem() GetPlayers() IsServer() IsClient() Pause() FindFirstChildOfClass() FindFirstAncestor() ClearAllChildren() GetPivot() PivotTo() SetAttribute() GetAttribute() Fire()';
  const STUDIO_PROPS = 'Parent Name Position Size Color Transparency Anchored CanCollide Material Touched Text Value Character Humanoid Health MaxHealth WalkSpeed JumpPower HumanoidRootPart Visible BackgroundColor3 TextColor3 Changed Players LocalPlayer PlayerAdded PlayerRemoving CharacterAdded Died MouseClick MouseButton1Click Activated Orientation Shape CanTouch Velocity CFrame TouchEnded TextSize BackgroundTransparency TextTransparency AnchorPoint Heartbeat RenderStepped Stepped InputBegan InputEnded KeyCode UserInputType SoundId Volume Looped Playing PlaybackSpeed Brightness Range Enabled OnServerEvent OnClientEvent ChildAdded ChildRemoved leaderstats Head Torso ClockTime Gravity DisplayName UserId RespawnLocation X Y Z Magnitude Unit R G B ZIndex CornerRadius Font TextXAlignment Image MouseEnter MouseLeave Chatted HealthChanged Destroying Ended Multiplayer MaxPlayers MaxActivationDistance StudsOffset Reflectance CastShadow FogEnd FogColor SkyColor Ambient ResetOnSpawn PlayerGui Workspace Lighting ReplicatedStorage ServerScriptService StarterGui SoundService RunService UserInputService TweenService Debris';
  const SERVICOS = 'Players Workspace Lighting ReplicatedStorage ServerScriptService StarterGui SoundService RunService UserInputService TweenService Debris';
  const MEM_LUA = {
    math: 'random() floor() abs() max() min() sqrt() pi huge sin() cos() rad() deg() ceil() clamp() round() noise() sign() randomseed() tan() atan2() atan() asin() acos() exp() log() fmod() modf() pow()',
    string: 'format() sub() upper() lower() len() rep() find() gsub() gmatch() match() split() byte() char() reverse()',
    table: 'insert() remove() sort() concat() find() clear() unpack() pack() create() freeze() clone()',
    task: 'wait() spawn() delay() defer() cancel()',
    os: 'time() clock() date()',
    coroutine: 'create() resume() yield() wrap() status() running()',
    utf8: 'char() len() codepoint() codes()',
    Instance: 'new()', TweenInfo: 'new()', BrickColor: 'new() random()', CFrame: 'new() Angles() lookAt()',
    Vector3: 'new() zero one xAxis yAxis zAxis', Vector2: 'new() zero one',
    Color3: 'fromRGB() new() fromHex() fromHSV()', UDim2: 'new() fromScale() fromOffset()',
    Enum: 'Material KeyCode EasingStyle EasingDirection UserInputType PartType Font TextXAlignment',
    'Enum.Material': 'Plastic SmoothPlastic Neon Wood Brick Concrete Grass Sand Metal DiamondPlate Glass Ice Marble Slate Fabric',
    'Enum.KeyCode': 'W A S D E Q F R Space LeftShift Return Escape One Two Three Up Down Left Right Tab LeftControl Z X C V B G H T Y U I O P J K L M N Four Five Backspace',
    'Enum.EasingStyle': 'Linear Sine Quad Cubic Quart Quint Back Bounce Elastic Exponential Circular',
    'Enum.EasingDirection': 'In Out InOut',
    'Enum.UserInputType': 'MouseButton1 MouseButton2 Touch Keyboard MouseMovement',
    'Enum.PartType': 'Block Ball Cylinder Wedge',
    'Enum.TextXAlignment': 'Left Center Right',
    game: SERVICOS + ' GetService()',
    js: 'global new() null typeof() instanceof() of()',
    'js.global': 'document console window Math JSON setTimeout() setInterval() requestAnimationFrame() localStorage fetch() alert()',
  };
  const SONS = 'coin jump explosion hit win lose click powerup laser music';

  /* ---------- Python ---------- */
  const PY_KW = 'def if else elif for in return import from while class True False None and or not self with as try except finally pass break continue lambda global nonlocal yield async await del is assert raise';
  const PY_BUILTINS = 'print() range() len() int() str() float() list() dict() input() abs() min() max() sum() round() sorted() enumerate() zip() map() filter() isinstance() type() set() tuple() bool() open() reversed() any() all() super() chr() ord() hex() divmod() pow() repr() format() getattr() setattr() hasattr() iter() next() id() hash() create_proxy()';
  const MEM_PY = {
    math: 'pi sqrt() floor() ceil() sin() cos() tan() atan2() hypot() radians() degrees() inf e log() exp() fabs() pow() isclose() gcd() dist()',
    random: 'randint() random() choice() shuffle() uniform() randrange() seed() sample() choices()',
    time: 'time() sleep() perf_counter() monotonic()',
    js: 'document window console Math JSON setTimeout() setInterval() requestAnimationFrame() localStorage fetch() alert()',
    json: 'loads() dumps()', asyncio: 'sleep() run() create_task() gather()',
    generico: 'append() split() join() strip() replace() upper() lower() keys() values() items() get() pop() extend() insert() remove() sort() reverse() count() index() startswith() endswith() format() find() update() copy() clear() lstrip() rstrip() title() capitalize() isdigit() isalpha() setdefault() add() discard()',
  };
  const PY_MODULOS = 'math random time js json asyncio re collections itertools pyodide';

  /* ---------- CSS ---------- */
  const CSS_PROPS = 'color background display margin padding width height font-size border position top left right bottom flex justify-content align-items background-color font-family font-weight text-align border-radius box-shadow transition transform opacity cursor overflow z-index gap max-width min-height line-height grid-template-columns flex-direction animation box-sizing outline content min-width max-height text-decoration letter-spacing white-space user-select pointer-events visibility flex-wrap align-content align-self justify-self place-items place-content grid grid-template-rows grid-area grid-column grid-row inset object-fit filter backdrop-filter background-image background-size background-position background-repeat border-top border-bottom border-left border-right border-color border-width border-style margin-top margin-bottom margin-left margin-right padding-top padding-bottom padding-left padding-right font text-shadow text-transform vertical-align list-style aspect-ratio flex-grow flex-shrink flex-basis order overflow-x overflow-y touch-action image-rendering animation-name animation-duration animation-timing-function animation-iteration-count animation-delay animation-fill-mode animation-direction transition-duration transition-property transition-timing-function transform-origin will-change clip-path mix-blend-mode outline-offset caret-color accent-color resize scroll-behavior word-break overflow-wrap text-overflow font-style row-gap column-gap columns float clear border-collapse perspective backface-visibility isolation fill stroke stroke-width';
  const CORES = 'white black red blue green yellow orange purple gray transparent currentColor pink cyan magenta gold silver navy teal lime brown crimson tomato skyblue hotpink rgb() rgba() hsl() hsla() var()';
  const VAL_GEN = 'auto none inherit initial unset var() calc() min() max() clamp()';
  const CSS_VALS = {
    display: 'flex block none grid inline-block inline inline-flex contents table',
    position: 'absolute relative fixed sticky static',
    'justify-content': 'center space-between flex-start flex-end space-around space-evenly start end',
    'align-items': 'center flex-start flex-end stretch baseline start end',
    'flex-direction': 'column row column-reverse row-reverse', 'flex-wrap': 'wrap nowrap wrap-reverse',
    'text-align': 'center left right justify',
    'font-weight': 'bold normal 100 200 300 400 500 600 700 800 900 bolder lighter',
    'font-family': 'system-ui sans-serif serif monospace cursive Arial Verdana Georgia Impact',
    cursor: 'pointer default grab grabbing crosshair move not-allowed text wait none help zoom-in',
    overflow: 'hidden auto scroll visible clip', 'box-sizing': 'border-box content-box',
    'white-space': 'nowrap pre pre-wrap normal pre-line', 'text-decoration': 'none underline line-through overline',
    'user-select': 'none auto all text', 'pointer-events': 'none auto all', visibility: 'hidden visible collapse',
    'object-fit': 'cover contain fill none scale-down', 'border-style': 'solid dashed dotted double none',
    border: 'solid dashed dotted none', outline: 'none solid dashed',
    'background-size': 'cover contain auto', 'background-repeat': 'no-repeat repeat repeat-x repeat-y', 'background-position': 'center top bottom left right',
    background: 'linear-gradient() radial-gradient() url() no-repeat center', 'background-image': 'linear-gradient() radial-gradient() url() conic-gradient()',
    'text-transform': 'uppercase lowercase capitalize none', 'font-style': 'italic normal',
    'image-rendering': 'pixelated crisp-edges auto', 'touch-action': 'none manipulation pan-x pan-y auto',
    'animation-timing-function': 'ease linear ease-in ease-out ease-in-out steps() cubic-bezier()',
    'animation-iteration-count': 'infinite', 'animation-fill-mode': 'forwards backwards both none', 'animation-direction': 'alternate normal reverse alternate-reverse',
    animation: 'infinite linear ease ease-in-out alternate forwards', transition: 'all ease linear ease-in-out',
    transform: 'translate() rotate() scale() translateX() translateY() rotateZ() skew() translate3d() perspective() matrix() none',
    filter: 'blur() brightness() contrast() grayscale() drop-shadow() hue-rotate() invert() saturate() sepia() opacity()',
    'scroll-behavior': 'smooth auto', 'word-break': 'break-all break-word keep-all normal', float: 'left right none', clear: 'both left right',
    'list-style': 'none disc circle square decimal', 'vertical-align': 'middle top bottom baseline',
    'text-overflow': 'ellipsis clip', resize: 'none both vertical horizontal', 'mix-blend-mode': 'multiply screen overlay difference',
  };
  ['align-self', 'align-content', 'place-items', 'justify-self', 'place-content'].forEach(k => CSS_VALS[k] = CSS_VALS['align-items'] + ' space-between');
  ['overflow-x', 'overflow-y'].forEach(k => CSS_VALS[k] = CSS_VALS.overflow);
  CSS_VALS['backdrop-filter'] = CSS_VALS.filter; CSS_VALS['transition-timing-function'] = CSS_VALS['animation-timing-function'];
  const CSS_COR = /(^|-)(color|background|fill|stroke|shadow)$|^border(-top|-bottom|-left|-right)?$|^outline$/;
  const PSEUDOS = 'hover active focus first-child last-child nth-child() not() before after root focus-visible checked disabled nth-of-type() first-of-type last-of-type is() where() has() empty placeholder selection focus-within visited';
  const AT_REGRAS = 'media keyframes import font-face supports layer container';
  const UNIDADES = 'px % em rem vh vw s ms deg fr vmin vmax ch dvh';

  /* ---------- HTML / SVG ---------- */
  const TAGS = 'div p span a img button h1 h2 h3 script style canvas input ul li section header footer main nav form label br link meta title head body html table tr td th textarea select option strong em small video audio source iframe article aside hr pre code ol figure figcaption svg h4 h5 h6 b i u template dialog details summary progress meter picture noscript thead tbody tfoot caption fieldset legend datalist output blockquote sup sub mark time address abbr kbd base col embed object track wbr q cite dl dt dd';
  const TAGS_SVG = 'svg rect circle path g line polyline polygon ellipse text defs linearGradient radialGradient stop use symbol image clipPath mask filter feGaussianBlur pattern tspan title';
  const VAZIAS = new Set('br hr img input meta link source area col embed wbr base track param'.split(' '));
  const ATTR_GLOBAIS = 'class id style src href type onclick title name value width height alt rel lang charset content hidden disabled placeholder for tabindex draggable contenteditable role aria-label autofocus onload oninput onchange onkeydown onsubmit spellcheck dir';
  const ATTR_TAG = {
    script: 'src type defer async crossorigin nomodule integrity', link: 'rel href type media crossorigin sizes', meta: 'name content charset http-equiv property',
    input: 'type value placeholder min max step checked name required readonly maxlength pattern autocomplete list accept multiple size', button: 'type onclick disabled form',
    a: 'href target download rel', img: 'src alt width height loading decoding srcset', video: 'src controls autoplay loop muted playsinline poster preload', audio: 'src controls autoplay loop muted preload',
    canvas: 'width height', form: 'action method enctype novalidate target', iframe: 'src allow allowfullscreen sandbox loading', select: 'name multiple size required', option: 'value selected disabled label',
    textarea: 'rows cols placeholder maxlength wrap readonly required', label: 'for', source: 'src type srcset media', html: 'lang', td: 'colspan rowspan', th: 'colspan rowspan scope',
    progress: 'value max', meter: 'value max min low high optimum', details: 'open', dialog: 'open', ol: 'start reversed type',
  };
  const ATTR_SVG = 'x y width height fill stroke stroke-width d cx cy r rx ry points viewBox transform opacity xmlns x1 y1 x2 y2 offset stop-color stroke-linecap stroke-linejoin fill-opacity stroke-dasharray font-size text-anchor id class style href gradientUnits preserveAspectRatio';
  const ATTR_VALS = {
    'input.type': 'text number password checkbox radio range color button submit email file date time hidden search tel url reset image',
    'script.type': 'module text/python application/lua importmap text/javascript', 'button.type': 'button submit reset', 'source.type': 'audio/mpeg audio/ogg video/mp4 image/webp',
    rel: 'stylesheet icon preload manifest modulepreload noopener', target: '_blank _self _parent _top', charset: 'utf-8',
    'meta.name': 'viewport description theme-color author keywords robots', content: 'width=device-width,\u00a0initial-scale=1', lang: 'pt-BR en es',
    loading: 'lazy eager', preload: 'auto metadata none', method: 'post get', dir: 'ltr rtl auto', autocomplete: 'off on', crossorigin: 'anonymous use-credentials',
    sandbox: 'allow-scripts allow-same-origin allow-forms allow-popups', fill: 'none currentColor', stroke: 'none currentColor', 'stroke-linecap': 'round square butt', 'stroke-linejoin': 'round miter bevel', 'text-anchor': 'middle start end',
  };
  const BOOLEANOS = new Set('hidden disabled checked defer async autofocus autoplay loop muted controls playsinline multiple required readonly selected open allowfullscreen novalidate reversed nomodule contenteditable draggable spellcheck'.split(' '));

  /* ===================== Estilo da lista ===================== */
  const css = document.createElement('style');
  css.textContent = `
  .ac-caixa{position:fixed;z-index:99999;min-width:220px;max-width:min(440px,94vw);overflow-y:auto;overscroll-behavior:contain;background:#1b1e26;border:1px solid #39404f;border-radius:8px;box-shadow:0 10px 30px rgba(0,0,0,.55);font:13px/1.2 Consolas,"Cascadia Code",monospace;color:#e5e7eb;padding:3px;-webkit-user-select:none;user-select:none;touch-action:pan-y}
  .ac-item{display:flex;align-items:center;gap:8px;padding:4px 8px;border-radius:5px;cursor:pointer;white-space:nowrap}
  .ac-item:hover{background:#262b36}
  .ac-item.on{background:#2c3e63}
  .ac-ic{flex:0 0 auto;width:20px;text-align:center;font-weight:700;font-size:12px}
  .ac-t{flex:1 1 auto;overflow:hidden;text-overflow:ellipsis}
  .ac-t b{color:#7dd3fc;font-weight:700}
  .ac-d{flex:0 0 auto;color:#8a93a6;font-size:11px;font-family:system-ui,sans-serif}
  body.toque .ac-caixa{font-size:15px}
  body.toque .ac-item{padding:10px 10px}
  .ac-dica{padding:4px 8px 3px;color:#8a93a6;font:11px system-ui,sans-serif;border-top:1px solid #2c3240;margin-top:3px}
  body.toque .ac-dica{display:none}`;
  document.head.appendChild(css);
  const ICONE = { kw: ['k', '#c792ea', 'palavra-chave'], fn: ['ƒ', '#82aaff', 'função'], prop: ['◆', '#89ddff', 'propriedade'], var: ['v', '#f78c6c', 'variável'], cls: ['C', '#ffcb6b', 'classe'], tag: ['<>', '#c3e88d', 'tag'], attr: ['=', '#ffcb6b', 'atributo'], val: ['•', '#c3e88d', 'valor'], word: ['ab', '#8a93a6', 'do código'], unit: ['#', '#f78c6c', 'unidade'], svc: ['S', '#ffcb6b', 'serviço'], arq: ['📄', '#e5e7eb', 'arquivo'] };

  /* ===================== Uso recente (aprende o que você escolhe) ===================== */
  let usos = {};
  try { usos = JSON.parse(localStorage.getItem('studio.ac.usos') || '{}') || {}; } catch (e) { usos = {}; }
  function marcarUso(t) {
    usos[t] = (usos[t] || 0) + 1;
    const ks = Object.keys(usos); if (ks.length > 400) { ks.sort((a, b) => usos[a] - usos[b]).slice(0, 100).forEach(k => delete usos[k]); }
    try { localStorage.setItem('studio.ac.usos', JSON.stringify(usos)); } catch (e) {}
  }

  /* ===================== Palavras do próprio código ===================== */
  function contarPalavras(txt, re) {
    const m = new Map(); re.lastIndex = 0; let r;
    while ((r = re.exec(txt))) { const w = r[1] || r[0]; m.set(w, (m.get(w) || 0) + 1); }
    return m;
  }
  function palavrasDoc(st, estilo) {
    const cm = st.cm, g = cm.changeGeneration(), chave = g + ':' + estilo;
    if (st.cachePal && st.cachePal.chave === chave) return st.cachePal;
    let txt = cm.getValue(); if (txt.length > 150000) { const i = cm.indexFromPos(cm.getCursor()); txt = txt.slice(Math.max(0, i - 75000), i + 75000); }
    const reW = estilo === 'css' ? /-{0,2}[A-Za-z_][\w-]{2,}/g : /[A-Za-z_$][\w$]{2,}/g;
    const pal = contarPalavras(txt, reW), membros = contarPalavras(txt, /[.:]([A-Za-z_$][\w$]*)/g);
    let outros = new Map();
    if (st.opts.outros) {
      const agora = Date.now();
      if (!st.cacheOutros || agora - st.cacheOutros.t > 4000) { let o = ''; try { o = String(st.opts.outros() || '').slice(0, 200000); } catch (e) {} st.cacheOutros = { t: agora, pal: contarPalavras(o, /-{0,2}[A-Za-z_$][\w$-]{2,}/g), txt: o }; }
      outros = st.cacheOutros.pal;
    }
    st.cachePal = { chave, pal, membros, outros, txt };
    return st.cachePal;
  }

  /* ===================== Linguagem no cursor ===================== */
  function linguagem(st, cur) {
    const cm = st.cm, top = cm.getOption('mode'), nome = typeof top === 'string' ? top : top && top.name;
    let dentro = ''; try { dentro = cm.getModeAt(cur).name || ''; } catch (e) {}
    if (nome === 'javascript') {
      if (top && top.json) return 'json';
      if (st.opts.ext === 'jsx' || st.opts.ext === 'tsx') return st.opts.ext;
      return top && top.typescript ? 'ts' : 'js';
    }
    if (nome === 'htmlmixed') return dentro === 'css' ? 'css' : dentro === 'javascript' ? 'js' : dentro === 'xml' ? 'html' : 'txt';
    if (nome === 'xml') return 'svg';
    if (nome === 'css') return 'css';
    if (nome === 'lua') return 'lua';
    if (nome === 'python') return 'py';
    if (nome === 'markdown') return dentro === 'javascript' ? 'js' : dentro === 'css' ? 'css' : 'md';
    return 'txt';
  }

  /* ===================== Contextos ===================== */
  const fimPalavra = (antes, re) => { const m = antes.match(re); return m ? m[0] : ''; };
  const itensDe = (lista, tipo, base, d) => L(tipo, base, lista, d);
  const palavrasComoItens = (mapa, base, excluir, peso = 1) => {
    const out = [];
    for (const [w, n0] of mapa) { const n = n0 - (w === excluir ? 1 : 0); if (n <= 0) continue; out.push({ t: w, k: 'word', p: base + Math.min(20, n * 2) * peso }); }
    return out;
  };

  // descobre o "tipo" de uma variável olhando como ela foi criada no código
  function inferirObjeto(nome, txt) {
    if (/^(ctx|context|ctx2d|pincel|c2d)$/i.test(nome) || /Ctx$|ctx$/.test(nome)) return 'canvas';
    if (/^(e|ev|evt|event|evento|ev\d)$/.test(nome)) return 'event';
    if (/^(localStorage|sessionStorage)$/.test(nome)) return 'storage';
    if (MEM_JS[nome]) return nome;
    const esc = nome.replace(/[$]/g, '\\$');
    const m = txt.match(new RegExp('(?:^|[^\\w$.])' + esc + '\\s*=\\s*([^;\\n]{0,120})'));
    if (!m) return null;
    const v = m[1].trim();
    if (/getContext\(\s*['"]2d/.test(v)) return 'canvas';
    if (/getElementById|querySelector\(|createElement|\.closest\(|document\.body|\.firstElementChild|\.parentElement/.test(v)) return 'element';
    if (/^\[|querySelectorAll|\.split\(|\.map\(|\.filter\(|Array\.from|\.slice\(/.test(v)) return 'array';
    if (/^['"`]/.test(v)) return 'string';
    if (/new Audio\b/.test(v)) return 'audio';
    if (/new \(?(window\.)?(AudioContext|webkitAudioContext)/.test(v)) return 'audioctx';
    if (/createOscillator/.test(v)) return 'osc';
    if (/createGain/.test(v)) return 'gain';
    if (/new Map\b/.test(v)) return 'map';
    if (/new Set\b/.test(v)) return 'set';
    if (/new THREE\.|new (Scene|Mesh|PerspectiveCamera|WebGLRenderer|Group)\b/.test(v)) return 'three3d';
    if (/this\.(physics\.)?add\./.test(v)) return 'phaserObj';
    if (/fetch\(|new Promise/.test(v)) return 'promise';
    return null;
  }
  // chaves de um objeto literal: const jogador = { x: 1, y: 2 } → x, y
  function chavesLiteral(nome, txt) {
    const esc = nome.replace(/[$]/g, '\\$'); const re = new RegExp('(?:^|[^\\w$.])' + esc + '\\s*=\\s*\\{', 'g'); const out = new Set(); let m;
    while ((m = re.exec(txt))) {
      let i = m.index + m[0].length, prof = 1, ini = i;
      for (; i < txt.length && i - ini < 3000 && prof > 0; i++) { const ch = txt[i]; if (ch === '{' || ch === '[' || ch === '(') prof++; else if (ch === '}' || ch === ']' || ch === ')') prof--; else if (prof === 1) { const r = txt.slice(i).match(/^[\s,{]*([A-Za-z_$][\w$]*)\s*[:(]/); if (r && (i === ini || /[,{\s]/.test(txt[i - 1]) || /[\s,]/.test(ch))) { out.add(r[1]); } } }
    }
    return out;
  }
  function membrosUsados(nome, txt, sep = '\\.') {
    const esc = nome.replace(/[$]/g, '\\$'); const re = new RegExp('(?:^|[^\\w$.])' + esc + sep + '([A-Za-z_$][\\w$]*)', 'g'); const m = new Map(); let r;
    while ((r = re.exec(txt))) m.set(r[1], (m.get(r[1]) || 0) + 1);
    return m;
  }
  const camel = s => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  const RETORNO = { getElementById: 'element', querySelector: 'element', createElement: 'element', closest: 'element', getContext: 'canvas', querySelectorAll: 'array', getElementsByClassName: 'array', getElementsByTagName: 'array', map: 'array', filter: 'array', slice: 'array', concat: 'array', sort: 'array', split: 'array', keys: 'array', values: 'array', entries: 'array', toUpperCase: 'string', toLowerCase: 'string', trim: 'string', replace: 'string', join: 'string', toFixed: 'string', padStart: 'string', then: 'promise', fetch: 'promise', json: 'promise', text: 'promise', play: 'promise', getItem: 'string', createOscillator: 'osc', createGain: 'gain' };

  function ctxMembrosJS(st, cadeia, pref, txt, lang, depoisDeChamada) {
    const partes = cadeia.split('.'), ult = partes[partes.length - 1], dois = partes.slice(-2).join('.');
    const itens = [], P = (lista, base) => itens.push(...L('prop', base, lista));
    let tipo = depoisDeChamada ? RETORNO[depoisDeChamada] || null : null;
    const phaser = /Phaser/.test(txt);
    if (!depoisDeChamada) {
      if (MEM_JS[cadeia]) tipo = cadeia; else if (MEM_JS[dois]) tipo = dois;
      else if (phaser && cadeia === 'this') tipo = 'this.phaser';
      else if (phaser && /^this\.(add|load|input|cameras|tweens|time|sound|scene)$/.test(cadeia)) tipo = cadeia;
      else if (/(^|\.)physics\.add$/.test(cadeia)) tipo = 'physics.add';
      else if (/(^|\.)input\.keyboard$/.test(cadeia)) tipo = 'keyboard';
      else if (/(^|\.)cameras\.main$/.test(cadeia)) tipo = 'cameras.main';
      else if (ult === 'style') { itens.push(...CSS_PROPS.split(' ').map((p, i) => ({ t: camel(p), k: 'prop', p: 85 - i * 0.2 }))); tipo = '-'; }
      else if (ult === 'classList') tipo = 'classList';
      else if (/^(frequency|gain|detune|playbackRate)$/.test(ult)) tipo = 'param';
      else if (ult === 'body' || ult === 'documentElement' || ult === 'target' || ult === 'currentTarget' || ult === 'parentElement') tipo = 'element';
      else if (ult === 'window' || ult === 'globalThis' || ult === 'self') { itens.push(...L('var', 80, JS_GLOBAIS)); tipo = '-'; }
      else tipo = inferirObjeto(ult, txt);
    }
    if (st.opts.studio && !depoisDeChamada) {
      const chave = MEM_LUA[cadeia] ? cadeia : MEM_LUA[dois] ? dois : null;
      if (chave) { itens.push(...D('lua:' + chave, chave === 'game' ? 'svc' : 'prop', 92, MEM_LUA[chave])); tipo = tipo || '-'; }
      else if (cadeia !== 'Math' && cadeia !== 'console' && cadeia !== 'JSON') {
        itens.push(...D('studio:m', 'fn', 70, STUDIO_METODOS), ...D('studio:p', 'prop', 72, STUDIO_PROPS));
        for (const n of nomesCena(st)) itens.push({ t: n, k: 'var', p: 74 });
        tipo = tipo || '-';
      }
    }
    if (tipo && tipo !== '-' && MEM_JS[tipo]) P(MEM_JS[tipo], 92);
    // o que você já usou com este objeto vem bem no alto
    if (!depoisDeChamada) {
      for (const [w, n] of membrosUsados(ult, txt)) if (w !== pref) itens.push({ t: w, k: 'prop', p: 96 + Math.min(10, n) });
      for (const w of chavesLiteral(ult, txt)) itens.push({ t: w, k: 'prop', p: 98 });
    }
    if (!tipo) {
      P(MEM_JS.element, 40); P(MEM_JS.array, 38); P(MEM_JS.string, 30); P(MEM_JS.promise, 30);
      if (/THREE|three/.test(txt)) P(MEM_JS.three3d, 45);
      if (phaser) P(MEM_JS.phaserObj, 45);
      const pd = palavrasDoc(st, 'js'); for (const [w, n] of pd.membros) itens.push({ t: w, k: 'prop', p: 50 + Math.min(20, n * 2) });
    }
    return itens;
  }
  function nomesCena(st) {
    if (!st.opts.nomes) return [];
    const agora = Date.now();
    if (!st.cacheNomes || agora - st.cacheNomes.t > 3000) { let n = []; try { n = st.opts.nomes() || []; } catch (e) {} st.cacheNomes = { t: agora, n: [...new Set(n)].filter(x => /^[A-Za-z_][\w]*$/.test(x)).slice(0, 300) }; }
    return st.cacheNomes.n;
  }
  function nomesTodosCena(st) { if (!st.opts.nomes) return []; try { return [...new Set(st.opts.nomes() || [])].slice(0, 300); } catch (e) { return []; } }
  const CLASSES = () => (window.ASN && ASN.CLASSES ? Object.keys(ASN.CLASSES).filter(c => !ASN.CLASSES[c].servico && !['DataModel', 'Player', 'PlayerGui', 'Humanoid'].includes(c)) : ['Part', 'Model', 'Folder', 'Script']);

  // texto dentro de aspas nos scripts do jogo: Instance.new("…"), GetService("…"), WaitForChild("…")…
  function ctxStringStudio(st, antes) {
    let m;
    if ((m = antes.match(/Instance\.new\(\s*["']([\w]*)$/))) return { pref: m[1], itens: CLASSES().map((c, i) => ({ t: c, k: 'cls', p: 90 - i * 0.5 })) };
    if ((m = antes.match(/GetService\(\s*["']([\w]*)$/))) return { pref: m[1], itens: L('svc', 90, SERVICOS) };
    if ((m = antes.match(/(?:IsA|FindFirstChildOfClass)\(\s*["']([\w]*)$/))) return { pref: m[1], itens: [...CLASSES(), 'BasePart', 'GuiObject', 'ValueBase', 'Instance'].map((c, i) => ({ t: c, k: 'cls', p: 90 - i * 0.5 })) };
    if ((m = antes.match(/(?:WaitForChild|FindFirstChild|FindFirstAncestor)\(\s*["']([\w ]*)$/))) return { pref: m[1], itens: nomesTodosCena(st).map(n => ({ t: n, k: 'var', p: 80 })).concat(L('prop', 60, 'Humanoid HumanoidRootPart Head Torso leaderstats')) };
    if ((m = antes.match(/SoundId\s*=\s*["']([\w]*)$/))) return { pref: m[1], itens: L('val', 90, SONS) };
    if ((m = antes.match(/Material\s*=\s*["']([\w]*)$/))) return { pref: m[1], itens: L('val', 90, MEM_LUA['Enum.Material']) };
    return null;
  }
  function ctxStringJS(st, antes) {
    let m;
    if (st.opts.studio) { const r = ctxStringStudio(st, antes); if (r) return r; }
    if ((m = antes.match(/(?:addEventListener|removeEventListener)\(\s*['"`]([\w]*)$/))) return { pref: m[1], itens: L('val', 90, EVENTOS_DOM) };
    if ((m = antes.match(/getContext\(\s*['"`]([\w]*)$/))) return { pref: m[1], itens: L('val', 90, '2d webgl webgl2') };
    if ((m = antes.match(/createElement\(\s*['"`]([\w]*)$/))) return { pref: m[1], itens: L('tag', 90, TAGS) };
    if ((m = antes.match(/\.key\s*[!=]==?\s*['"`]([\w ]*)$/) || antes.match(/(?:teclas|keys|tecla|key)\[\s*['"`]([\w]*)$/))) return { pref: m[1], itens: L('val', 90, TECLAS_KEY) };
    if ((m = antes.match(/\.code\s*[!=]==?\s*['"`]([\w]*)$/))) return { pref: m[1], itens: L('val', 90, TECLAS_CODE) };
    if ((m = antes.match(/(?:getElementById)\(\s*['"`]([\w-]*)$/))) { const ids = idsEClasses(st).ids; return { pref: m[1], itens: ids.map(n => ({ t: n, k: 'val', p: 85 })) }; }
    if ((m = antes.match(/(?:querySelector(?:All)?)\(\s*['"`]([#.]?[\w-]*)$/))) { const r = idsEClasses(st); const pref = m[1]; return { pref, itens: [...r.ids.map(n => ({ t: '#' + n, k: 'val', p: 85 })), ...r.classes.map(n => ({ t: '.' + n, k: 'val', p: 84 })), ...L('tag', 60, TAGS)] }; }
    if ((m = antes.match(/(?:fetch|new Audio|import|src\s*=)\s*\(?\s*['"`]([\w\-./]*)$/))) return { pref: m[1], itens: arquivosItens(st) };
    return null;
  }
  function idsEClasses(st) {
    const pd = palavrasDoc(st, 'js'); const txt = pd.txt + '\n' + ((st.cacheOutros && st.cacheOutros.txt) || '');
    const ids = new Set(), classes = new Set(); let m;
    const r1 = /\bid\s*=\s*["']([\w-]+)["']/g; while ((m = r1.exec(txt))) ids.add(m[1]);
    const r2 = /\bclass(?:Name)?\s*=\s*["']([\w\s-]+)["']/g; while ((m = r2.exec(txt))) m[1].split(/\s+/).forEach(c => c && classes.add(c));
    const r3 = /(^|[\s,}])\.([A-Za-z_][\w-]*)\s*[{,:]/gm; while ((m = r3.exec(txt))) classes.add(m[2]);
    const r4 = /(^|[\s,}])#([A-Za-z_][\w-]*)\s*[{,:]/gm; while ((m = r4.exec(txt))) ids.add(m[2]);
    return { ids: [...ids], classes: [...classes] };
  }
  function arquivosItens(st) {
    if (!st.opts.arquivos) return [];
    let a = []; try { a = st.opts.arquivos() || []; } catch (e) {}
    return a.map(c => ({ t: c, k: 'arq', p: 85 }));
  }

  function ctxJS(st, cur, antes, txt, lang) {
    const tok = st.cm.getTokenAt(cur);
    if (/string/.test(tok.type || '') && !(tok.end === cur.ch && tok.string.length > 1 && /['"`]$/.test(tok.string) && tok.string[0] === tok.string.slice(-1))) {
      const r = ctxStringJS(st, antes); if (!r) return null;
      return { pref: r.pref, itens: r.itens, tipoPal: 'js', gatilhoVazio: true };
    }
    if (lang === 'jsx' || lang === 'tsx') { const r = ctxJsxTag(st, cur, antes); if (r) return r; }
    let m = antes.match(/\.?([\w$]+)\([^()]*\)\.([\w$]*)$/);
    if (m && /\)\.[\w$]*$/.test(antes)) return { pref: m[2], itens: ctxMembrosJS(st, '', m[2], txt, lang, m[1]), membro: true };
    m = antes.match(/([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*)\s*\??\.([\w$]*)$/);
    if (m) return { pref: m[2], itens: ctxMembrosJS(st, m[1], m[2], txt, lang), membro: true };
    if (/\d\.?[\w$]*$/.test(antes) && /(^|[^\w$])\d+\.?\d*[\w$]*$/.test(antes)) return null; // número
    const pref = fimPalavra(antes, /[A-Za-z_$][\w$]*$/);
    const itens = [...L('kw', 92, JS_KW), ...L('var', 88, JS_GLOBAIS)];
    if (lang === 'ts' || lang === 'tsx') itens.push(...L('kw', 80, TS_EXTRA), ...L('cls', 75, TS_TIPOS));
    if (lang === 'jsx' || lang === 'tsx') itens.push(...L('fn', 78, JSX_EXTRA));
    if (/THREE/.test(txt)) itens.push({ t: 'THREE', k: 'var', p: 95 });
    if (/Phaser/.test(txt)) itens.push({ t: 'Phaser', k: 'var', p: 95 });
    if (st.opts.studio) itens.push(...D('studio:g', 'var', 96, STUDIO_GLOBAIS.replace(/\b(math|string|table|pairs\(\)|ipairs\(\)|tostring\(\)|tonumber\(\)|pcall\(\)|unpack\(\)|setmetatable\(\)|getmetatable\(\)|rawget\(\)|rawset\(\)|coroutine|utf8|os|select\(\)|next\(\))\s*/g, '')));
    return { pref, itens, tipoPal: 'js' };
  }

  // JSX: <Tag … dentro do JavaScript
  function ctxJsxTag(st, cur, antes) {
    let m = antes.match(/(?:^|[\s(=>{,?:]|return)\s*<(\/?)([\w.]*)$/);
    if (m) return { pref: m[2], itens: [...L('tag', 85, TAGS), ...[...palavrasDoc(st, 'js').pal.keys()].filter(w => /^[A-Z]/.test(w)).map(w => ({ t: w, k: 'cls', p: 88 }))], gatilhoVazio: true };
    const lt = antes.lastIndexOf('<'), gt = antes.lastIndexOf('>');
    if (lt > gt && (m = antes.slice(lt).match(/^<([\w.]+)\s[^<>{}]*?(?:\s)([\w-]*)$/))) {
      const tag = m[1].toLowerCase();
      const at = (ATTR_TAG[tag] ? ATTR_TAG[tag] + ' ' : '') + 'className onClick onChange style key ref id htmlFor onInput onKeyDown onPointerDown disabled value src alt';
      return { pref: m[2], itens: L('attr', 88, at).map(it => Object.assign(it, { k: 'attr', ins: it.t + (/^on|^style$|^ref$|^key$/.test(it.t) ? '={}' : '=""'), c: it.t.length + 2 })) };
    }
    return null;
  }

  function ctxLua(st, cur, antes, txt) {
    const tok = st.cm.getTokenAt(cur);
    if (/string/.test(tok.type || '') && !(tok.end === cur.ch && tok.string.length > 1 && /['"]$/.test(tok.string) && tok.string[0] === tok.string.slice(-1))) {
      if (!st.opts.studio) return null;
      const r = ctxStringStudio(st, antes); return r ? { pref: r.pref, itens: r.itens, gatilhoVazio: true } : null;
    }
    let m = antes.match(/([A-Za-z_][\w]*(?:\.[A-Za-z_][\w]*)*)\s*([.:])([\w]*)$/);
    if (m && !/\.\.[\w]*$/.test(antes)) {
      const cadeia = m[1], sep = m[2], pref = m[3], partes = cadeia.split('.'), ult = partes[partes.length - 1], dois = partes.slice(-2).join('.');
      const itens = [];
      if (sep === ':') {
        if (st.opts.studio) itens.push(...D('studio:m', 'fn', 90, STUDIO_METODOS));
        else { const t = inferirObjeto(ult, txt); itens.push(...L('fn', 85, MEM_JS[t || 'element'] || '').filter(i => i.k === 'fn')); if (/document/.test(ult)) itens.push(...L('fn', 90, MEM_JS.document).filter(i => i.k === 'fn')); if (/ctx/i.test(ult)) itens.push(...L('fn', 90, MEM_JS.canvas).filter(i => i.k === 'fn')); }
        itens.push(...L('fn', 50, MEM_LUA.string));
        for (const [w, n] of membrosUsados(ult, txt, ':')) if (w !== pref) itens.push({ t: w, k: 'fn', p: 96 + Math.min(10, n), ins: w + '()', c: w.length + 1 });
        return { pref, itens, membro: true };
      }
      const chave = MEM_LUA[cadeia] ? cadeia : MEM_LUA[dois] ? dois : null;
      if (chave) itens.push(...D('lua:' + chave, chave === 'game' ? 'svc' : 'prop', 92, MEM_LUA[chave]));
      else if (st.opts.studio) { itens.push(...D('studio:p', 'prop', 80, STUDIO_PROPS)); for (const n of nomesCena(st)) itens.push({ t: n, k: 'var', p: 85 }); }
      else { const t = inferirObjeto(ult, txt); if (t && MEM_JS[t]) itens.push(...L('prop', 85, MEM_JS[t]).map(i => (delete i.ins, i.k = i.k === 'fn' ? 'fn' : 'prop', i))); if (/^(window|global)$/.test(ult)) itens.push(...L('var', 80, MEM_LUA['js.global'])); }
      for (const [w, n] of membrosUsados(ult, txt)) if (w !== pref) itens.push({ t: w, k: 'prop', p: 96 + Math.min(10, n) });
      return { pref, itens, membro: true };
    }
    if (/(^|[^\w])\d+\.?\d*[\w]*$/.test(antes)) return null;
    const pref = fimPalavra(antes, /[A-Za-z_][\w]*$/);
    const itens = [...L('kw', 92, LUA_KW), ...(st.opts.studio ? D('studio:g', 'var', 90, STUDIO_GLOBAIS) : L('var', 88, LUA_GLOBAIS_ARQ))];
    if (!st.opts.studio && /require\s*\(?\s*["']js/.test(txt)) itens.push(...L('var', 89, 'window document'));
    return { pref, itens, tipoPal: 'lua' };
  }

  function ctxPy(st, cur, antes, txt) {
    const tok = st.cm.getTokenAt(cur);
    if (/string|comment/.test(tok.type || '')) return null;
    let m;
    if ((m = antes.match(/^\s*from\s+js\s+import\s+(?:[\w]+\s*,\s*)*([\w]*)$/))) return { pref: m[1], itens: L('var', 90, MEM_PY.js), gatilhoVazio: true };
    if ((m = antes.match(/^\s*(?:import|from)\s+([\w.]*)$/))) return { pref: m[1], itens: L('cls', 90, PY_MODULOS) };
    m = antes.match(/([A-Za-z_][\w]*(?:\.[A-Za-z_][\w]*)*)\.([\w]*)$/);
    if (m) {
      const cadeia = m[1], pref = m[2], ult = cadeia.split('.').pop(), itens = [];
      if (MEM_PY[cadeia]) itens.push(...L('prop', 92, MEM_PY[cadeia]));
      else { const t = inferirObjeto(ult, txt); if (t && MEM_JS[t]) itens.push(...L('prop', 90, MEM_JS[t])); itens.push(...L('fn', 60, MEM_PY.generico)); }
      for (const [w, n] of membrosUsados(ult, txt)) if (w !== pref) itens.push({ t: w, k: 'prop', p: 96 + Math.min(10, n) });
      return { pref, itens, membro: true };
    }
    if (/(^|[^\w])\d+\.?\d*[\w]*$/.test(antes)) return null;
    return { pref: fimPalavra(antes, /[A-Za-z_][\w]*$/), itens: [...L('kw', 92, PY_KW), ...L('fn', 88, PY_BUILTINS)], tipoPal: 'py' };
  }

  // CSS: texto = o CSS antes do cursor (arquivo, bloco <style> ou atributo style="")
  function ctxCSSTexto(st, texto, emAtributo) {
    if (/\/\*(?:(?!\*\/)[\s\S])*$/.test(texto)) return null; // dentro de comentário
    const pilha = []; let ini = 0;
    for (let i = 0; i < texto.length; i++) {
      const ch = texto[i];
      if (ch === '{') { pilha.push(texto.slice(ini, i).trim()); ini = i + 1; }
      else if (ch === '}') { pilha.pop(); ini = i + 1; }
      else if (ch === ';') ini = i + 1;
    }
    const seg = texto.slice(ini), topo = pilha[pilha.length - 1] || '';
    const ehSeletor = !emAtributo && (!pilha.length || /^@(media|supports|container|layer|document)/.test(topo) || /^@keyframes/.test(topo));
    let m;
    if (ehSeletor) {
      if (/^@keyframes/.test(topo)) return { pref: fimPalavra(seg, /[\w%]*$/), itens: L('val', 90, 'from to 0% 50% 100% 25% 75%') };
      if ((m = seg.match(/@([\w-]*)$/))) return { pref: m[1], itens: L('kw', 90, AT_REGRAS), gatilhoVazio: true };
      if ((m = seg.match(/::?([\w-]*)$/))) return { pref: m[1], itens: L('kw', 90, PSEUDOS), gatilhoVazio: true };
      if ((m = seg.match(/([.#])([\w-]*)$/))) { const r = idsEClasses(st); return { pref: m[2], itens: (m[1] === '.' ? r.classes : r.ids).map(n => ({ t: n, k: 'val', p: 85 })), gatilhoVazio: true }; }
      return { pref: fimPalavra(seg, /[\w-]*$/), itens: [...L('tag', 88, TAGS), ...L('tag', 40, TAGS_SVG)] };
    }
    const dois = seg.indexOf(':');
    if (dois >= 0) {
      const prop = seg.slice(0, dois).trim().toLowerCase(), val = seg.slice(dois + 1);
      if ((m = val.match(/(-?\d*\.?\d+)([a-z%]*)$/))) {
        const num = m[1], u = m[2];
        return { pref: num + u, itens: L('unit', 90, prop === 'line-height' || prop === 'opacity' || prop === 'z-index' || prop === 'flex' ? '' : UNIDADES).map(it => ({ ...it, t: num + it.t })), numero: true };
      }
      if ((m = val.match(/var\(\s*(--[\w-]*)$/))) return { pref: m[1], itens: [...palavrasDoc(st, 'css').pal.keys()].filter(w => w.startsWith('--')).map(w => ({ t: w, k: 'var', p: 90 })) };
      const pref = fimPalavra(val, /[\w-]*$/), itens = [];
      if (CSS_VALS[prop]) itens.push(...L('val', 95, CSS_VALS[prop]));
      if (CSS_COR.test(prop)) itens.push(...L('val', 90, CORES));
      if (prop === 'animation' || prop === 'animation-name') { const r = /@keyframes\s+([\w-]+)/g; let k; const t = palavrasDoc(st, 'css').txt; while ((k = r.exec(t))) itens.push({ t: k[1], k: 'val', p: 99 }); }
      if (prop === 'font-family' || prop === 'transition-property' || prop === 'will-change') { if (prop !== 'font-family') itens.push(...CSS_PROPS.split(' ').map(p => ({ t: p, k: 'prop', p: 60 }))); }
      itens.push(...L('val', 40, VAL_GEN), { t: '!important', k: 'kw', p: 20 });
      const umaPalavra = CSS_VALS[prop] && !/^(border|outline|background|transition|animation|font|transform|filter|backdrop-filter|box-shadow|text-shadow|margin|padding|grid|inset|flex|gap|columns|list-style)$/.test(prop);
      if (umaPalavra) itens.forEach(i => { if (i.k === 'val' && !i.ins) i.pulaPV = true; });
      return { pref, itens, valor: true, gatilhoVazio: true };
    }
    if (pilha.length || emAtributo) {
      const pref = fimPalavra(seg, /-{0,2}[\w-]*$/);
      if (pref.startsWith('--')) return { pref, itens: [...palavrasDoc(st, 'css').pal.keys()].filter(w => w.startsWith('--')).map(w => ({ t: w, k: 'var', p: 90 })) };
      return { pref, itens: CSS_PROPS.split(' ').map((p, i) => ({ t: p, k: 'prop', p: 95 - i * 0.25, ins: p + ': ;', c: p.length + 2, depois: 'abrir', css: true })) };
    }
    return null;
  }
  function ctxCSS(st, cur) {
    const cm = st.cm; const top = cm.getOption('mode'); const nome = typeof top === 'string' ? top : top && top.name;
    let texto;
    if (nome === 'css') texto = cm.getRange({ line: Math.max(0, cur.line - 400), ch: 0 }, cur);
    else { const t = cm.getRange({ line: Math.max(0, cur.line - 400), ch: 0 }, cur); const i = t.toLowerCase().lastIndexOf('<style'); const j = i >= 0 ? t.indexOf('>', i) : -1; texto = j >= 0 ? t.slice(j + 1) : t; }
    return ctxCSSTexto(st, texto, false);
  }

  // HTML / SVG
  function tagsAbertas(txt) {
    const pilha = [], re = /<(\/?)([A-Za-z][\w-]*)[^>]*?(\/?)>/g; let m;
    while ((m = re.exec(txt))) { const t = m[2].toLowerCase(); if (m[3] || VAZIAS.has(t)) continue; if (m[1]) { const i = pilha.lastIndexOf(t); if (i >= 0) pilha.splice(i); } else pilha.push(t); }
    return pilha;
  }
  function ctxHTML(st, cur, lang) {
    const cm = st.cm; const txt = cm.getRange({ line: Math.max(0, cur.line - 200), ch: 0 }, cur);
    const lt = txt.lastIndexOf('<'), gt = txt.lastIndexOf('>');
    const svg = lang === 'svg';
    if (/<!--(?:(?!-->)[\s\S])*$/.test(txt)) return null;
    if (lt > gt) {
      const tag = txt.slice(lt); let m;
      if ((m = tag.match(/^<\/([\w-]*)$/))) { const ab = tagsAbertas(txt.slice(0, lt)).reverse(); return { pref: m[1], itens: ab.map((t, i) => ({ t, k: 'tag', p: 100 - i, ins: t + '>', c: t.length + 1 })), gatilhoVazio: true }; }
      if ((m = tag.match(/^<([\w-]*)$/))) return { pref: m[1], itens: svg ? L('tag', 90, TAGS_SVG) : [...L('tag', 90, TAGS), ...L('tag', 45, TAGS_SVG)], gatilhoVazio: true };
      const nomeTag = (tag.match(/^<([\w-]+)/) || [])[1]; if (!nomeTag) return null;
      const t = nomeTag.toLowerCase();
      if ((m = tag.match(/([\w-:]+)\s*=\s*(["'])([^"']*)$/))) {
        const at = m[1].toLowerCase(), valor = m[3];
        if (at === 'style') { const r = ctxCSSTexto(st, valor, true); return r && Object.assign(r, { emAttr: true }); }
        if (at === 'class') { const r = idsEClasses(st); return { pref: fimPalavra(valor, /[\w-]*$/), itens: r.classes.map(n => ({ t: n, k: 'val', p: 85 })) }; }
        if (at === 'src' || at === 'href' || at === 'poster') return { pref: fimPalavra(valor, /[\w\-./#:]*$/), itens: arquivosItens(st), gatilhoVazio: true };
        const lista = ATTR_VALS[t + '.' + at] || ATTR_VALS[at];
        if (!lista) return null;
        return { pref: fimPalavra(valor, /[\w\-/.,=\u00a0]*$/), itens: L('val', 90, lista).map(i => Object.assign(i, { t: i.t.replace(/\u00a0/g, ' ') })), gatilhoVazio: true };
      }
      if ((m = tag.match(/\s([\w-:@]*)$/))) {
        const ja = new Set((tag.match(/\s([\w-:]+)(?==|\s|$)/g) || []).map(s => s.trim()));
        const lista = svg || /^(svg|rect|circle|path|g|line|polyline|polygon|ellipse|text|stop|use|linearGradient|radialGradient)$/.test(nomeTag) ? ATTR_SVG : (ATTR_TAG[t] ? ATTR_TAG[t] + ' ' : '') + ATTR_GLOBAIS;
        const itens = L('attr', 90, lista).filter(i => !ja.has(i.t)).map(i => BOOLEANOS.has(i.t) ? i : Object.assign(i, { ins: i.t + '=""', c: i.t.length + 2, depois: 'abrir' }));
        return { pref: m[1], itens };
      }
      return null;
    }
    // fora de tag: no começo da linha, digitar o nome da tag cria <tag></tag>
    const linha = cm.getLine(cur.line).slice(0, cur.ch); let m = linha.match(/^\s*([A-Za-z][\w-]*)$/);
    if (m && !svg) {
      const ab = tagsAbertas(txt); if (ab.includes('script') || ab.includes('style')) return null;
      return { pref: m[1], itens: L('tag', 80, TAGS).map(i => Object.assign(i, VAZIAS.has(i.t) ? { ins: '<' + i.t + '>', c: i.t.length + 2 } : { ins: '<' + i.t + '></' + i.t + '>', c: i.t.length + 2 })), soPrefixo: true };
    }
    return null;
  }

  function contexto(st) {
    const cm = st.cm, cur = cm.getCursor();
    if (cm.somethingSelected()) return null;
    const tok = cm.getTokenAt(cur);
    if (tok.type && /comment/.test(tok.type)) return null;
    const linha = cm.getLine(cur.line), antes = linha.slice(0, cur.ch);
    const lang = linguagem(st, cur);
    let r = null, estilo = 'js';
    const txtDoc = () => palavrasDoc(st, lang === 'css' ? 'css' : 'js').txt;
    if (lang === 'js' || lang === 'ts' || lang === 'jsx' || lang === 'tsx') r = ctxJS(st, cur, antes, txtDoc(), lang);
    else if (lang === 'lua') r = ctxLua(st, cur, antes, txtDoc());
    else if (lang === 'py') r = ctxPy(st, cur, antes, txtDoc());
    else if (lang === 'css') { r = ctxCSS(st, cur); estilo = 'css'; }
    else if (lang === 'html' || lang === 'svg') { r = ctxHTML(st, cur, lang); estilo = 'css'; }
    else if (lang === 'json') { const t = tok.type || ''; const pref = fimPalavra(antes, /[A-Za-z_$][\w$]*$/); r = /string/.test(t) ? { pref: fimPalavra(antes, /[\w$-]*$/), itens: [], soPalavras: true } : { pref, itens: L('kw', 90, 'true false null') }; }
    else { const pref = fimPalavra(antes, /[A-Za-zÀ-ÿ_][\wÀ-ÿ]*$/); r = { pref, itens: [], soPalavras: true, minimo: 3 }; }
    if (!r) return null;
    // palavras que já existem no código (e nos outros arquivos do projeto)
    if (!r.numero && !r.emAttr && (r.tipoPal || r.soPalavras || r.membro === undefined && lang !== 'html' && lang !== 'svg' && (lang !== 'css' || r.valor))) {
      const pd = palavrasDoc(st, estilo);
      const depois = linha.slice(cur.ch).match(/^[\w$-]*/)[0];
      const atual = r.pref + depois;
      r.itens.push(...palavrasComoItens(pd.pal, 45, atual));
      if (pd.outros.size && lang !== 'css') r.itens.push(...palavrasComoItens(pd.outros, 30, atual, 0.5));
    }
    const depois = linha.slice(cur.ch).match(lang === 'css' || lang === 'html' || lang === 'svg' ? /^[\w-]*/ : /^[\w$]*/)[0];
    r.de = cur.ch - r.pref.length; r.ate = cur.ch + depois.length; r.linha = cur.line; r.lang = lang;
    return r;
  }

  /* ===================== Ordenar: mais provável → menos provável ===================== */
  function iniciais(t) { return (t[0] + t.slice(1).replace(/[^A-Z_\-]/g, '').replace(/[_-]/g, '')).toLowerCase(); }
  function subsequencia(t, q) { let i = 0; for (const ch of t) if (ch === q[i]) i++; return i === q.length; }
  function ranquear(itens, pref, docPal, soPrefixo) {
    const pl = pref.toLowerCase(), unicos = new Map();
    for (const it of itens) {
      if (!it || !it.t) continue;
      const j = unicos.get(it.t);
      if (j) { if (it.k !== 'word' && (j.k === 'word' || it.p > j.p)) unicos.set(it.t, Object.assign({}, it, { p: Math.max(it.p, j.p) })); else j.p = Math.max(j.p, it.p); continue; }
      unicos.set(it.t, Object.assign({}, it));
    }
    const out = [];
    for (const it of unicos.values()) {
      const t = it.t, tl = t.toLowerCase();
      let nivel;
      if (!pref) nivel = 0;
      else if (t.startsWith(pref)) nivel = 0;
      else if (tl.startsWith(pl)) nivel = 1;
      else if (soPrefixo) continue;
      else if (pl.length >= 2 && iniciais(t).startsWith(pl)) nivel = 2;
      else if (pl.length >= 2 && tl.includes(pl)) nivel = 3;
      else if (pl.length >= 3 && subsequencia(tl, pl)) nivel = 4;
      else continue;
      let s = it.p + Math.min(40, (usos[t] || 0) * 4);
      if (it.k !== 'word' && docPal && docPal.has(t)) s += Math.min(20, docPal.get(t) * 2);
      it.nivel = nivel; it.s = s; out.push(it);
    }
    out.sort((a, b) => a.nivel - b.nivel || b.s - a.s || a.t.length - b.t.length || (a.t < b.t ? -1 : 1));
    return out.slice(0, 60);
  }

  /* ===================== Lista na tela ===================== */
  function criarCaixa(st) {
    const el = document.createElement('div'); el.className = 'ac-caixa'; el.style.display = 'none';
    // não tira o foco do editor (o teclado do celular continua aberto)
    el.addEventListener('mousedown', e => e.preventDefault());
    el.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') e.preventDefault(); st.toqueIni = { x: e.clientX, y: e.clientY }; });
    el.addEventListener('click', e => {
      const item = e.target.closest('.ac-item'); if (!item) return;
      if (st.toqueIni && Math.hypot(e.clientX - st.toqueIni.x, e.clientY - st.toqueIni.y) > 12) return; // arrastou a lista
      st.sel = +item.dataset.i; st.navegou = true; aceitar(st, true);
    });
    document.body.appendChild(el);
    return el;
  }
  const escH = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function render(st) {
    if (!st.el) st.el = criarCaixa(st);
    const pref = st.pref || '';
    let h = '';
    st.itens.forEach((it, i) => {
      const ic = ICONE[it.k] || ICONE.word;
      const t = it.t; let rot;
      if (pref && t.toLowerCase().startsWith(pref.toLowerCase())) rot = '<b>' + escH(t.slice(0, pref.length)) + '</b>' + escH(t.slice(pref.length));
      else rot = escH(t);
      if (it.ins && it.k === 'fn') rot += '<span style="color:#8a93a6">()</span>';
      h += `<div class="ac-item${i === st.sel ? ' on' : ''}" data-i="${i}"><span class="ac-ic" style="color:${ic[1]}">${ic[0]}</span><span class="ac-t">${rot}</span><span class="ac-d">${escH(it.d || ic[2])}</span></div>`;
    });
    h += '<div class="ac-dica">Enter/Tab escreve · ↑↓ escolhe · Esc fecha</div>';
    st.el.innerHTML = h; st.el.style.display = 'block';
    posicionar(st); rolarSel(st);
  }
  function posicionar(st) {
    if (!st.aberto || !st.el) return;
    const cm = st.cm; const c = cm.cursorCoords({ line: st.linha, ch: st.de }, 'window');
    const vv = window.visualViewport, topoV = vv ? vv.offsetTop : 0, altV = vv ? vv.height : innerHeight, largV = vv ? vv.width : innerWidth, esqV = vv ? vv.offsetLeft : 0;
    const toque = document.body.classList.contains('toque');
    const altItem = toque ? 40 : 23, maxItens = toque ? 5 : 9;
    const desejada = Math.min(st.itens.length, maxItens) * altItem + (toque ? 8 : 28);
    const embaixo = topoV + altV - c.bottom - 6, emcima = c.top - topoV - 6;
    let top, alt;
    if (embaixo >= Math.min(desejada, 160) || embaixo >= emcima) { top = c.bottom + 2; alt = Math.min(desejada, embaixo); }
    else { alt = Math.min(desejada, emcima); top = c.top - alt - 2; }
    const s = st.el.style; s.maxHeight = Math.max(60, alt) + 'px'; s.top = top + 'px';
    const larg = st.el.offsetWidth || 260; s.left = Math.max(esqV + 4, Math.min(c.left - 26, esqV + largV - larg - 4)) + 'px';
    // a palavra ficou fora da tela (rolou o editor): fecha
    const caixaEd = cm.getWrapperElement().getBoundingClientRect();
    if (caixaEd.height > 0 && (c.bottom < caixaEd.top || c.top > caixaEd.bottom)) fechar(st);
  }
  function rolarSel(st) { const el = st.el && st.el.querySelector('.ac-item.on'); if (el) { const p = st.el; if (el.offsetTop < p.scrollTop) p.scrollTop = el.offsetTop - 3; else if (el.offsetTop + el.offsetHeight > p.scrollTop + p.clientHeight) p.scrollTop = el.offsetTop + el.offsetHeight - p.clientHeight + 3; } }
  function mover(st, d) {
    if (!st.itens.length) return;
    st.sel = (st.sel + d + st.itens.length) % st.itens.length; st.navegou = true;
    st.el.querySelectorAll('.ac-item').forEach((el, i) => el.classList.toggle('on', i === st.sel)); rolarSel(st);
  }

  /* ===================== Abrir / atualizar / fechar ===================== */
  const GATILHOS = { js: /[.'"`<]/, ts: /[.'"`<]/, jsx: /[.'"`<]/, tsx: /[.'"`<]/, lua: /[.:'"]/, py: /[.]/, css: /[:@.#(\s]/, html: /[<'"\/\s]/, svg: /[<'"\/\s]/, json: /$^/, md: /$^/, txt: /$^/ };
  function atualizar(st, forcar) {
    const r = contexto(st);
    if (!r) return fechar(st);
    const ultimo = st.ultimoTexto || '';
    const vazioOk = forcar || (r.gatilhoVazio || r.membro || r.valor) && (GATILHOS[r.lang] || /$^/).test(ultimo.slice(-1));
    if (!r.pref && !vazioOk && !(st.aberto && st.prefAnterior === '' && st.linhaAnterior === r.linha && r.de === st.de)) return fechar(st);
    if (r.pref && r.minimo && r.pref.length < r.minimo) return fechar(st);
    const pd = st.cachePal;
    let itens = ranquear(r.itens, r.pref, pd && pd.pal, r.soPrefixo);
    // a palavra já está completa e não há nada mais longo começando com ela: fecha (Enter volta a pular linha)
    const exato = itens.find(i => i.t === r.pref && (i.ins || i.t) === r.pref);
    if (exato && !itens.some(i => i !== exato && i.nivel === 0)) return fechar(st);
    if (exato) { itens = [exato, ...itens.filter(i => i !== exato)]; }
    if (!itens.length) return fechar(st);
    const antigo = st.aberto && st.itens[st.sel] && st.itens[st.sel].t;
    st.itens = itens; st.pref = r.pref; st.de = r.de; st.ate = r.ate; st.linha = r.linha; st.r = r;
    st.sel = 0; if (antigo && st.navegou) { const i = itens.findIndex(x => x.t === antigo); if (i >= 0) st.sel = i; else st.navegou = false; }
    if (!st.aberto) { st.aberto = true; st.navegou = false; st.cm.addKeyMap(st.mapa); }
    st.prefAnterior = r.pref; st.linhaAnterior = r.linha;
    render(st);
  }
  function fechar(st) {
    if (st.el) st.el.style.display = 'none';
    if (st.aberto) st.cm.removeKeyMap(st.mapa);
    st.aberto = false; st.itens = []; st.navegou = false; st.prefAnterior = null;
  }
  function aceitar(st, tocou) {
    if (!st.aberto) return false;
    const it = st.itens[st.sel]; if (!it) { fechar(st); return false; }
    const cm = st.cm, cur = cm.getCursor();
    if (cur.line !== st.linha) { fechar(st); return false; }
    const linha = cm.getLine(st.linha), depois = linha.slice(st.ate);
    let ins = it.ins || it.t, c = it.c != null ? it.c : ins.length;
    if (it.k === 'fn' && it.ins && /^\s*\(/.test(depois)) { ins = it.t; c = ins.length; }
    if (it.css && /^\s*:/.test(depois)) { ins = it.t; c = ins.length; }
    if (it.css && st.r && st.r.emAttr === undefined && /^\s*;/.test(depois)) { ins = it.t + ': '; c = ins.length; }
    if (it.k === 'attr' && it.ins && /^\s*=/.test(depois)) { ins = it.t; c = ins.length; }
    if (it.k === 'tag' && it.ins && it.ins.endsWith('>') && !it.ins.startsWith('<') && /^>/.test(depois)) { ins = it.t; c = ins.length; }
    if (it.pulaPV && /^;/.test(depois)) { c = ins.length + 1; }
    const de = { line: st.linha, ch: st.de }, ate = { line: st.linha, ch: st.ate };
    st.aceitando = true;
    cm.operation(() => { cm.replaceRange(ins, de, ate, 'complete'); cm.setCursor(cm.posFromIndex(cm.indexFromPos(de) + c)); });
    st.aceitando = false;
    marcarUso(it.t); fechar(st);
    if (tocou) cm.focus();
    if (it.depois === 'abrir') setTimeout(() => { st.ultimoTexto = ':'; atualizar(st, true); }, 0);
    return true;
  }

  /* ===================== Ligar num editor ===================== */
  function ligar(cm, opts) {
    if (!cm || cm.__ac) return; const CM = window.CodeMirror;
    const st = { cm, opts: opts || {}, aberto: false, itens: [], sel: 0, el: null };
    cm.__ac = st;
    st.mapa = {
      Up: () => mover(st, -1), Down: () => mover(st, 1),
      PageUp: () => mover(st, -5), PageDown: () => mover(st, 5),
      // Enter só escreve o comando quando você está digitando um (ou escolheu com as setas); senão pula linha normal
      Enter: () => {
        const it = st.itens[st.sel];
        if (it && !st.navegou && (it.ins || it.t) === st.pref) { fechar(st); return CM.Pass; } // já está escrito
        if (st.pref || st.navegou) { aceitar(st); return; }
        fechar(st); return CM.Pass;
      },
      Tab: () => { aceitar(st); },
      Esc: () => { fechar(st); },
    };
    cm.addKeyMap({ 'Ctrl-Space': () => { st.ultimoTexto = ''; atualizar(st, true); }, 'Cmd-Space': () => { st.ultimoTexto = ''; atualizar(st, true); } });
    let timer = 0;
    const agendar = forcar => { clearTimeout(timer); timer = setTimeout(() => atualizar(st, forcar), 0); };
    cm.on('changes', (c, mudancas) => {
      if (st.aceitando) return;
      const ult = mudancas[mudancas.length - 1]; if (!ult) return;
      if (mudancas.some(m => m.text.length > 1 && /^\+input|^\*compose|^input$/.test(m.origin || ''))) { fechar(st); return; } // Enter / linha nova
      const o = ult.origin || '';
      if (o === 'complete' || o === 'setValue' || o === 'undo' || o === 'redo' || o === 'paste' || o === 'drag' || o === 'cut') { fechar(st); return; }
      const txt = ult.text.join('\n');
      if (/^\+input|^\*compose|^input$/.test(o) && txt) {
        st.ultimoTexto = txt;
        const ch = txt.slice(-1);
        if (txt.includes('\n') && txt.trim() === '') { fechar(st); return; }
        if (st.aberto || /[\w$\-]/.test(ch) || /[.:<@'"`\/#( ]/.test(ch)) agendar(false);
      } else if (/^\+delete/.test(o)) { st.ultimoTexto = ''; if (st.aberto) agendar(false); }
      else if (st.aberto) agendar(false);
    });
    // celular (Android): o Enter às vezes chega como texto, não como tecla. Com a lista aberta, vira "escolher"
    cm.on('beforeChange', (c, ch) => {
      if (!st.aberto || st.aceitando) return;
      const o = ch.origin || '';
      if (!/^\+input|^\*compose/.test(o)) return;
      const t = ch.text;
      if (t.length === 2 && t[1] === '' && (st.pref || st.navegou)) {
        if (t[0] === '') { ch.cancel(); setTimeout(() => aceitar(st), 0); }
        else { ch.update(ch.from, ch.to, [t[0]]); setTimeout(() => { st.ultimoTexto = t[0]; atualizar(st); aceitar(st); }, 0); }
      }
    });
    cm.on('cursorActivity', () => { if (st.aberto && !st.aceitando) { const cur = cm.getCursor(); if (cur.line !== st.linha || cur.ch < st.de) fechar(st); } });
    cm.on('blur', () => setTimeout(() => { if (!cm.hasFocus()) fechar(st); }, 200));
    cm.on('scroll', () => { if (st.aberto) posicionar(st); });
    window.addEventListener('resize', () => { if (st.aberto) posicionar(st); });
    if (window.visualViewport) visualViewport.addEventListener('resize', () => { if (st.aberto) posicionar(st); });
    // apagar o editor: some a lista junto
    const w = cm.getWrapperElement();
    new MutationObserver(() => { if (!document.body.contains(w)) { fechar(st); if (st.el) st.el.remove(); } }).observe(document.body, { childList: true, subtree: true });
    return st;
  }

  window.Autocompletar = { ligar, _teste: { contexto, ranquear, linguagem } };
})();
