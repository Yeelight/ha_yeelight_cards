//#region node_modules/@lit/reactive-element/css-tag.js
var e = globalThis, t = e.ShadowRoot && (e.ShadyCSS === void 0 || e.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, n = Symbol(), r = /* @__PURE__ */ new WeakMap(), i = class {
	constructor(e, t, r) {
		if (this._$cssResult$ = !0, r !== n) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, n = this.t;
		if (t && e === void 0) {
			let t = n !== void 0 && n.length === 1;
			t && (e = r.get(n)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), t && r.set(n, e));
		}
		return e;
	}
	toString() {
		return this.cssText;
	}
}, a = (e) => new i(typeof e == "string" ? e : e + "", void 0, n), o = (e, ...t) => new i(e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
	if (!0 === e._$cssResult$) return e.cssText;
	if (typeof e == "number") return e;
	throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n) + e[r + 1], e[0]), e, n), s = (n, r) => {
	if (t) n.adoptedStyleSheets = r.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
	else for (let t of r) {
		let r = document.createElement("style"), i = e.litNonce;
		i !== void 0 && r.setAttribute("nonce", i), r.textContent = t.cssText, n.appendChild(r);
	}
}, c = t ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
	let t = "";
	for (let n of e.cssRules) t += n.cssText;
	return a(t);
})(e) : e, { is: l, defineProperty: u, getOwnPropertyDescriptor: ee, getOwnPropertyNames: te, getOwnPropertySymbols: ne, getPrototypeOf: re } = Object, d = globalThis, ie = d.trustedTypes, ae = ie ? ie.emptyScript : "", oe = d.reactiveElementPolyfillSupport, f = (e, t) => e, se = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? ae : null;
				break;
			case Object:
			case Array: e = e == null ? e : JSON.stringify(e);
		}
		return e;
	},
	fromAttribute(e, t) {
		let n = e;
		switch (t) {
			case Boolean:
				n = e !== null;
				break;
			case Number:
				n = e === null ? null : Number(e);
				break;
			case Object:
			case Array: try {
				n = JSON.parse(e);
			} catch {
				n = null;
			}
		}
		return n;
	}
}, ce = (e, t) => !l(e, t), le = {
	attribute: !0,
	type: String,
	converter: se,
	reflect: !1,
	useDefault: !1,
	hasChanged: ce
};
Symbol.metadata ??= Symbol("metadata"), d.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var p = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = le) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && u(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = ee(this.prototype, e) ?? {
			get() {
				return this[t];
			},
			set(e) {
				this[t] = e;
			}
		};
		return {
			get: r,
			set(t) {
				let a = r?.call(this);
				i?.call(this, t), this.requestUpdate(e, a, n);
			},
			configurable: !0,
			enumerable: !0
		};
	}
	static getPropertyOptions(e) {
		return this.elementProperties.get(e) ?? le;
	}
	static _$Ei() {
		if (this.hasOwnProperty(f("elementProperties"))) return;
		let e = re(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(f("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(f("properties"))) {
			let e = this.properties, t = [...te(e), ...ne(e)];
			for (let n of t) this.createProperty(n, e[n]);
		}
		let e = this[Symbol.metadata];
		if (e !== null) {
			let t = litPropertyMetadata.get(e);
			if (t !== void 0) for (let [e, n] of t) this.elementProperties.set(e, n);
		}
		this._$Eh = /* @__PURE__ */ new Map();
		for (let [e, t] of this.elementProperties) {
			let n = this._$Eu(e, t);
			n !== void 0 && this._$Eh.set(n, e);
		}
		this.elementStyles = this.finalizeStyles(this.styles);
	}
	static finalizeStyles(e) {
		let t = [];
		if (Array.isArray(e)) {
			let n = new Set(e.flat(Infinity).reverse());
			for (let e of n) t.unshift(c(e));
		} else e !== void 0 && t.push(c(e));
		return t;
	}
	static _$Eu(e, t) {
		let n = t.attribute;
		return !1 === n ? void 0 : typeof n == "string" ? n : typeof e == "string" ? e.toLowerCase() : void 0;
	}
	constructor() {
		super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
	}
	_$Ev() {
		this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((e) => e(this));
	}
	addController(e) {
		(this._$EO ??= /* @__PURE__ */ new Set()).add(e), this.renderRoot !== void 0 && this.isConnected && e.hostConnected?.();
	}
	removeController(e) {
		this._$EO?.delete(e);
	}
	_$E_() {
		let e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
		for (let n of t.keys()) this.hasOwnProperty(n) && (e.set(n, this[n]), delete this[n]);
		e.size > 0 && (this._$Ep = e);
	}
	createRenderRoot() {
		let e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
		return s(e, this.constructor.elementStyles), e;
	}
	connectedCallback() {
		this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
	}
	enableUpdating(e) {}
	disconnectedCallback() {
		this._$EO?.forEach((e) => e.hostDisconnected?.());
	}
	attributeChangedCallback(e, t, n) {
		this._$AK(e, n);
	}
	_$ET(e, t) {
		let n = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, n);
		if (r !== void 0 && !0 === n.reflect) {
			let i = (n.converter?.toAttribute === void 0 ? se : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? se : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? ce)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
			this.C(e, t, n);
		}
		!1 === this.isUpdatePending && (this._$ES = this._$EP());
	}
	C(e, t, { useDefault: n, reflect: r, wrapped: i }, a) {
		n && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), !0 !== i || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || n || (t = void 0), this._$AL.set(e, t)), !0 === r && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
	}
	async _$EP() {
		this.isUpdatePending = !0;
		try {
			await this._$ES;
		} catch (e) {
			Promise.reject(e);
		}
		let e = this.scheduleUpdate();
		return e != null && await e, !this.isUpdatePending;
	}
	scheduleUpdate() {
		return this.performUpdate();
	}
	performUpdate() {
		if (!this.isUpdatePending) return;
		if (!this.hasUpdated) {
			if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
				for (let [e, t] of this._$Ep) this[e] = t;
				this._$Ep = void 0;
			}
			let e = this.constructor.elementProperties;
			if (e.size > 0) for (let [t, n] of e) {
				let { wrapped: e } = n, r = this[t];
				!0 !== e || this._$AL.has(t) || r === void 0 || this.C(t, void 0, n, r);
			}
		}
		let e = !1, t = this._$AL;
		try {
			e = this.shouldUpdate(t), e ? (this.willUpdate(t), this._$EO?.forEach((e) => e.hostUpdate?.()), this.update(t)) : this._$EM();
		} catch (t) {
			throw e = !1, this._$EM(), t;
		}
		e && this._$AE(t);
	}
	willUpdate(e) {}
	_$AE(e) {
		this._$EO?.forEach((e) => e.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
	}
	_$EM() {
		this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
	}
	get updateComplete() {
		return this.getUpdateComplete();
	}
	getUpdateComplete() {
		return this._$ES;
	}
	shouldUpdate(e) {
		return !0;
	}
	update(e) {
		this._$Eq &&= this._$Eq.forEach((e) => this._$ET(e, this[e])), this._$EM();
	}
	updated(e) {}
	firstUpdated(e) {}
};
p.elementStyles = [], p.shadowRootOptions = { mode: "open" }, p[f("elementProperties")] = /* @__PURE__ */ new Map(), p[f("finalized")] = /* @__PURE__ */ new Map(), oe?.({ ReactiveElement: p }), (d.reactiveElementVersions ??= []).push("2.1.2");
//#endregion
//#region node_modules/lit-html/lit-html.js
var ue = globalThis, de = (e) => e, m = ue.trustedTypes, fe = m ? m.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, pe = "$lit$", h = `lit$${Math.random().toFixed(9).slice(2)}$`, me = "?" + h, he = `<${me}>`, g = document, _ = () => g.createComment(""), v = (e) => e === null || typeof e != "object" && typeof e != "function", ge = Array.isArray, _e = (e) => ge(e) || typeof e?.[Symbol.iterator] == "function", ve = "[ 	\n\f\r]", y = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ye = /-->/g, be = />/g, b = RegExp(`>|${ve}(?:([^\\s"'>=/]+)(${ve}*=${ve}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), xe = /'/g, Se = /"/g, Ce = /^(?:script|style|textarea|title)$/i, we = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), x = we(1), Te = we(2), S = Symbol.for("lit-noChange"), C = Symbol.for("lit-nothing"), Ee = /* @__PURE__ */ new WeakMap(), w = g.createTreeWalker(g, 129);
function De(e, t) {
	if (!ge(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return fe === void 0 ? t : fe.createHTML(t);
}
var Oe = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = y;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === y ? c[1] === "!--" ? o = ye : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = b) : (Ce.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = b) : o = be : o === b ? c[0] === ">" ? (o = i ?? y, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? b : c[3] === "\"" ? Se : xe) : o === Se || o === xe ? o = b : o === ye || o === be ? o = y : (o = b, i = void 0);
		let ee = o === b && e[t + 1].startsWith("/>") ? " " : "";
		a += o === y ? n + he : l >= 0 ? (r.push(s), n.slice(0, l) + pe + n.slice(l) + h + ee) : n + h + (l === -2 ? t : ee);
	}
	return [De(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, ke = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = Oe(t, n);
		if (this.el = e.createElement(l, r), w.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = w.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(pe)) {
					let t = u[o++], n = i.getAttribute(e).split(h), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? Me : r[1] === "?" ? Ne : r[1] === "@" ? Pe : E
					}), i.removeAttribute(e);
				} else e.startsWith(h) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (Ce.test(i.tagName)) {
					let e = i.textContent.split(h), t = e.length - 1;
					if (t > 0) {
						i.textContent = m ? m.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], _()), w.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], _());
					}
				}
			} else if (i.nodeType === 8) if (i.data === me) c.push({
				type: 2,
				index: a
			});
			else {
				let e = -1;
				for (; (e = i.data.indexOf(h, e + 1)) !== -1;) c.push({
					type: 7,
					index: a
				}), e += h.length - 1;
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = g.createElement("template");
		return n.innerHTML = e, n;
	}
};
function T(e, t, n = e, r) {
	if (t === S) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = v(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = T(e, i._$AS(e, t.values), i, r)), t;
}
var Ae = class {
	constructor(e, t) {
		this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
	}
	get parentNode() {
		return this._$AM.parentNode;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	u(e) {
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? g).importNode(t, !0);
		w.currentNode = r;
		let i = w.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new je(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new Fe(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = w.nextNode(), a++);
		}
		return w.currentNode = g, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, je = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = C, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
	}
	get parentNode() {
		let e = this._$AA.parentNode, t = this._$AM;
		return t !== void 0 && e?.nodeType === 11 && (e = t.parentNode), e;
	}
	get startNode() {
		return this._$AA;
	}
	get endNode() {
		return this._$AB;
	}
	_$AI(e, t = this) {
		e = T(this, e, t), v(e) ? e === C || e == null || e === "" ? (this._$AH !== C && this._$AR(), this._$AH = C) : e !== this._$AH && e !== S && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? _e(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== C && v(this._$AH) ? this._$AA.nextSibling.data = e : this.T(g.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = ke.createElement(De(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new Ae(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = Ee.get(e.strings);
		return t === void 0 && Ee.set(e.strings, t = new ke(e)), t;
	}
	k(t) {
		ge(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(_()), this.O(_()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = de(e).nextSibling;
			de(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, E = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = C, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = C;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = T(this, e, t, 0), a = !v(e) || e !== this._$AH && e !== S, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = T(this, r[n + o], t, o), s === S && (s = this._$AH[o]), a ||= !v(s) || s !== this._$AH[o], s === C ? e = C : e !== C && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === C ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, Me = class extends E {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === C ? void 0 : e;
	}
}, Ne = class extends E {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== C);
	}
}, Pe = class extends E {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = T(this, e, t, 0) ?? C) === S) return;
		let n = this._$AH, r = e === C && n !== C || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== C && (n === C || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, Fe = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		T(this, e);
	}
}, Ie = ue.litHtmlPolyfillSupport;
Ie?.(ke, je), (ue.litHtmlVersions ??= []).push("3.3.3");
var Le = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new je(t.insertBefore(_(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, Re = globalThis, D = class extends p {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Le(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return S;
	}
};
D._$litElement$ = !0, D.finalized = !0, Re.litElementHydrateSupport?.({ LitElement: D });
var ze = Re.litElementPolyfillSupport;
ze?.({ LitElement: D }), (Re.litElementVersions ??= []).push("4.2.2");
//#endregion
//#region src/styles.ts
var Be = o`
  :host {
    display: block;
    container-type: inline-size;
  }

  ha-card {
    /* 品牌语义 token：定义在 ha-card 上，使卡片级 theme 注入的 --yl-* 也能参与解析 */
    --yc-accent: var(--yl-accent, var(--primary-color, #03a9f4));
    --yc-warm: var(--yl-warm, #f6a400);
    --yc-surface: var(--yl-surface, var(--ha-card-background, var(--card-background-color, #fff)));
    --yc-surface-soft: var(--yl-surface-soft, var(--secondary-background-color, #f3f3f3));
    --yc-surface-elevated: var(--yl-surface-elevated, var(--ha-card-background, var(--card-background-color, #fff)));
    --yc-accent-soft: var(--yl-accent-soft, color-mix(in srgb, var(--yc-accent) 16%, transparent));
    --yc-border: var(--yl-border, var(--divider-color, rgba(0, 0, 0, 0.12)));
    --yc-text: var(--yl-text, var(--primary-text-color, #212121));
    --yc-muted: var(--yl-muted, var(--secondary-text-color, #727272));
    --yc-good: var(--yl-state-good-color, var(--success-color, #43a047));
    --yc-warn: var(--yl-state-warn-color, var(--warning-color, #ffb300));
    --yc-danger: var(--yl-state-danger-color, var(--error-color, #db4437));
    --yc-radius: var(--yl-radius-card, var(--ha-card-border-radius, 12px));
    --yc-shadow: var(--yl-card-shadow, none);
    --yc-control-active: var(--yl-control-active-color, var(--yc-accent));
    --yc-control-idle: var(--yl-control-idle-color, color-mix(in srgb, var(--yc-muted) 55%, transparent));
    /* 品牌琥珀作文字/描边/填充时的安全色：#FFB84D 在白底上只有 1.72、承白字只有 2.20，
       做不了正文色也做不了选中态填充。直接用 --primary-color —— 六套主题里它已经是对比度
       审计过的档位（浅色 40 档 #C87E00，深色 60 档 #FFA811），同时满足「白底文字 >= 3」
       与「承白字 >= 3」。不再引入 --yl-control-ink-color：它今天在六套主题里与 primary-color
       完全相同，多一个 token 只是多一处要同步的地方。 */
    --yc-ink: var(--primary-color, #c87e00);
    --yc-focus-ring: 0 0 0 2px var(--yc-surface), 0 0 0 4px var(--yc-accent);

    /* 映射到 HA 原生控件 token。
       选中态填充一律走 --yc-ink 而不是 --yc-control-active：后者是纯装饰琥珀，
       在浅色主题里既看不清（轨道对卡底 1.72）也托不住白色滑块（1.72）。
       轨道/滑杆底色沿用 HA 原生派生（跟随主题色阶），不再用 --yc-control-idle 覆盖。 */
    --ha-color-fill-primary-normal-resting: var(--yc-ink);
    --ha-color-fill-primary-normal-hover: color-mix(in srgb, var(--yc-ink) 84%, var(--yc-text));
    --ha-color-border-primary-loud: var(--yc-ink);
    --ha-color-on-primary-normal: var(--yc-surface-elevated);
    --ha-switch-thumb-background-color: var(--yc-surface-elevated);
    --ha-switch-thumb-border-color: transparent;
    --ha-switch-min-touch-size: 44px;
    --control-slider-color: var(--yc-ink);
    --control-slider-border-radius: 999px;
    --ha-slider-thumb-color: var(--yc-ink);
    --ha-slider-indicator-color: var(--yc-accent-soft);
    --ha-icon-button-size: 44px;
    --ha-button-height: 44px;

    height: 100%;
    overflow: hidden;
    border-radius: var(--yc-radius);
    background: var(--yc-surface);
    box-shadow: var(--yc-shadow);
    color: var(--yc-text);
    transition: box-shadow 180ms ease, border-color 180ms ease;
  }

  .card {
    display: grid;
    gap: 12px;
    min-width: 0;
    padding: 16px;
    border-radius: inherit;
  }

  .card.compact {
    gap: 10px;
    padding: 12px;
  }

  .card.fill {
    min-height: 100%;
    box-sizing: border-box;
    grid-template-rows: auto 1fr;
  }

  /* appearance：filled / tonal / plain（默认为 default，不额外处理） */
  .card.filled {
    background: radial-gradient(
      120% 90% at 100% 0%,
      color-mix(in srgb, var(--yc-accent) 22%, transparent) 0%,
      transparent 60%
    ),
      linear-gradient(180deg, var(--yc-surface-soft), var(--yc-surface));
  }

  .card.tonal {
    background: color-mix(in srgb, var(--yc-accent) 8%, var(--yc-surface));
  }

  .card.plain {
    background: transparent;
    box-shadow: inset 0 0 0 1px var(--yc-border);
  }

  /* Yeelight Pro 品牌实体：角落的暖色光晕，使用主题变量而非硬编码 */
  .card.pro {
    background-image: radial-gradient(
      140px 100px at 100% 0%,
      color-mix(in srgb, var(--yc-warm) 16%, transparent),
      transparent 70%
    );
  }

  .card.vertical .header {
    grid-template-columns: 1fr;
    justify-items: start;
  }

  .card.vertical .state {
    justify-self: start;
  }

  .header {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: 12px;
    min-width: 0;
  }

  .heading {
    display: grid;
    gap: 2px;
    min-width: 0;
  }

  .icon {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border: 0;
    border-radius: 999px;
    background: var(--yc-surface-soft);
    color: var(--yc-text);
    cursor: pointer;
    overflow: hidden;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 180ms ease, color 180ms ease, transform 120ms ease;
  }

  .icon.square {
    border-radius: calc(var(--yc-radius) - 4px);
  }

  .icon.rounded {
    border-radius: calc(var(--yc-radius) + 2px);
  }

  .icon.active {
    color: var(--yc-ink);
    background: var(--yc-accent-soft);
  }

  /* 灯光卡片开启态走品牌暖色：底色保留暖调琥珀，图标本身必须用 --yc-ink。
     --yc-warm (#F6A400) 在浅底上只有 1.9，图标会糊成一片。 */
  .card.light .icon.active {
    color: var(--yc-ink);
    background: color-mix(in srgb, var(--yc-warm) 18%, transparent);
  }

  .icon:active {
    transform: scale(0.94);
  }

  .entity-picture {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }

  .title,
  .subtitle,
  .state {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .title {
    font-size: 15px;
    font-weight: 600;
  }

  .subtitle,
  .state,
  .chip {
    color: var(--yc-muted);
    font-size: 12px;
  }

  .state {
    justify-self: end;
    max-width: 160px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .body {
    display: grid;
    gap: 10px;
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .chip {
    min-height: 24px;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    border: 1px solid var(--yc-border);
    border-radius: 999px;
    padding: 0 8px;
    background: color-mix(in srgb, var(--yc-surface-soft) 80%, transparent);
    transition: background-color 180ms ease, border-color 180ms ease;
  }

  .chip ha-icon {
    --mdc-icon-size: 14px;
    color: var(--yc-muted);
  }

  /* Yeelight Pro 品牌徽标 */
  .chip.brand {
    border-color: color-mix(in srgb, var(--yc-ink) 45%, transparent);
    background: color-mix(in srgb, var(--yc-accent) 26%, var(--yc-surface));
    color: var(--yc-ink);
    font-weight: 600;
    letter-spacing: 0.02em;
  }

  .controls,
  .tiles {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    min-width: 0;
  }

  .controls {
    align-items: center;
  }

  /* 原生控件 */
  ha-switch.control-toggle {
    --ha-switch-size: 32px;
    min-height: 44px;
  }

  button.control-toggle {
    min-width: 88px;
  }

  ha-control-slider.control-slider,
  ha-slider.control-slider {
    flex: 1 1 160px;
    min-width: 140px;
    --control-slider-thickness: 40px;
  }

  ha-selector.control-select {
    flex: 0 1 auto;
    min-width: 140px;
    max-width: 100%;
  }

  .control-select-fallback {
    display: inline-flex;
    flex-direction: column;
    gap: 2px;
    min-width: 140px;
    max-width: 100%;
  }

  ha-button.control-action {
    --ha-button-height: 44px;
  }

  .value {
    min-width: 48px;
    text-align: right;
    font-size: 13px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--yc-text);
  }

  button.text,
  select,
  input[type="range"] {
    min-height: 44px;
  }

  button.text,
  select {
    border: 1px solid var(--yc-border);
    border-radius: 12px;
    background: var(--yc-surface-soft);
    color: var(--yc-text);
    cursor: pointer;
    padding: 0 12px;
    font: inherit;
    transition: border-color 180ms ease, background-color 180ms ease;
  }

  button.text:hover,
  select:hover {
    border-color: var(--yc-ink);
  }

  .icon:focus-visible,
  .tile:focus-visible,
  button.text:focus-visible,
  select:focus-visible,
  input[type="range"]:focus-visible {
    outline: 2px solid var(--yc-ink);
    outline-offset: 2px;
  }

  button:disabled,
  select:disabled,
  input:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }

  select {
    min-width: 132px;
    max-width: 100%;
  }

  input[type="range"] {
    flex: 1 1 150px;
    min-width: 140px;
    accent-color: var(--yc-ink);
  }

  .tile {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
    flex: 1 1 150px;
    min-width: 140px;
    border: 1px solid var(--yc-border);
    border-radius: calc(var(--yc-radius) - 2px);
    padding: 10px;
    background: color-mix(in srgb, var(--yc-surface-soft) 72%, transparent);
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: border-color 180ms ease, background-color 180ms ease, transform 120ms ease;
  }

  .tile:hover {
    border-color: color-mix(in srgb, var(--yc-accent) 60%, var(--yc-border));
    background: color-mix(in srgb, var(--yc-accent-soft) 50%, var(--yc-surface-soft));
  }

  .tile:active {
    transform: scale(0.985);
  }

  .tile.unavailable {
    opacity: 0.6;
  }

  .tile.readonly {
    cursor: pointer;
  }

  .tile-head {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }

  .tile-head strong {
    flex: 1 1 auto;
    font-weight: 600;
  }

  .tile strong,
  .tile span {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .dot {
    flex: 0 0 auto;
    width: 8px;
    height: 8px;
    border-radius: 999px;
    background: var(--yc-control-idle);
  }

  .dot.good {
    background: var(--yc-good);
  }

  .dot.warn {
    background: var(--yc-warn);
  }

  .dot.danger {
    background: var(--yc-danger);
  }

  .tag {
    flex: 0 0 auto;
    padding: 0 6px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--yc-muted) 16%, transparent);
    color: var(--yc-muted);
    font-size: 11px;
    line-height: 16px;
  }

  .tile-state {
    font-size: 13px;
    font-variant-numeric: tabular-nums;
    color: var(--yc-text);
  }

  /* 历史趋势迷你图 */
  .history {
    display: grid;
    gap: 2px;
    min-width: 0;
  }

  .sparkline {
    display: block;
    width: 100%;
    height: 28px;
    overflow: visible;
  }

  .sparkline .area {
    fill: var(--yc-accent-soft);
  }

  .sparkline .line {
    fill: none;
    stroke: var(--yc-ink);
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
    vector-effect: non-scaling-stroke;
  }

  .range {
    font-size: 11px;
    color: var(--yc-muted);
  }

  .error {
    border-radius: 8px;
    padding: 8px 10px;
    color: var(--yc-danger);
    background: color-mix(in srgb, var(--yc-danger) 10%, transparent);
    font-size: 12px;
  }

  .empty,
  .empty-line {
    color: var(--yc-muted);
    font-size: 13px;
  }

  .empty-line {
    padding: 10px 12px;
    border: 1px dashed var(--yc-border);
    border-radius: calc(var(--yc-radius) - 2px);
  }

  /* 宽容器：horizontal 布局让头部与内容左右并列 */
  @container (min-width: 520px) {
    .card.horizontal {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      align-items: center;
    }

    .card.horizontal .header {
      grid-template-columns: auto minmax(0, 1fr);
    }

    .card.horizontal .state {
      grid-column: 2;
      justify-self: start;
    }
  }

  @container (max-width: 360px) {
    .card {
      padding: 12px;
    }

    .header {
      grid-template-columns: auto minmax(0, 1fr);
    }

    .state {
      grid-column: 2;
      justify-self: start;
      max-width: 100%;
    }

    .controls,
    .tiles {
      display: grid;
      grid-template-columns: 1fr;
    }

    input[type="range"],
    ha-control-slider.control-slider,
    ha-selector.control-select,
    .tile,
    select {
      min-width: 0;
      width: 100%;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    ha-card,
    .icon,
    .chip,
    .tile,
    button.text,
    select {
      transition: none;
    }

    .icon:active,
    .tile:active {
      transform: none;
    }
  }
`, Ve = {
	"card.light.name": "Yeelight 灯光卡",
	"card.light.description": "基于 HA 实体和服务的单灯增强控制。",
	"card.light.label": "Yeelight 灯光",
	"card.room.name": "Yeelight 房间卡",
	"card.room.description": "房间级灯光层、灯组和相关传感器摘要。",
	"card.room.label": "Yeelight 房间",
	"card.scene.name": "Yeelight 场景卡",
	"card.scene.description": "通过 HA 场景、按钮和选项实体控制场景、效果、节律和模式。",
	"card.scene.label": "Yeelight 场景",
	"card.strip.name": "Yeelight 灯带卡",
	"card.strip.description": "灯带、多区、渐变和效果控制，能力来自 HA 暴露的实体。",
	"card.strip.label": "Yeelight 灯带",
	"card.health.name": "Yeelight 诊断卡",
	"card.health.description": "展示 LAN、固件、在线、网关和能力诊断信息。",
	"card.health.label": "Yeelight 诊断",
	"card.channel.name": "Yeelight 多通道卡",
	"card.channel.description": "表达主光、氛围光、夜灯、继电器和多照明层关系。",
	"card.channel.label": "Yeelight 多通道",
	"card.panel.name": "Yeelight 面板卡",
	"card.panel.description": "场景面板、旋钮和屏幕快捷入口。",
	"card.panel.label": "Yeelight 面板",
	"card.device.name": "Yeelight 设备卡",
	"card.device.description": "面向同一设备扩展能力的自适应组合卡。",
	"card.device.label": "Yeelight 设备",
	"state.on": "开启",
	"state.off": "关闭",
	"state.open": "打开",
	"state.closed": "关闭",
	"state.unavailable": "不可用",
	"state.unknown": "未知",
	"state.action": "可执行",
	"domain.light": "灯光",
	"domain.switch": "开关",
	"domain.group": "分组",
	"domain.scene": "场景",
	"domain.button": "按钮",
	"domain.select": "选项",
	"domain.number": "数值",
	"domain.sensor": "传感器",
	"domain.binary_sensor": "二元传感器",
	"domain.event": "事件",
	"domain.update": "更新",
	"domain.fan": "风扇",
	"domain.cover": "窗帘",
	"domain.climate": "温控",
	"domain.lock": "门锁",
	"domain.media_player": "媒体播放器",
	"empty.select_entity": "请选择一个 Home Assistant 实体。",
	"empty.entity_unavailable": "{entity} 当前不可用。",
	"a11y.more_info": "查看更多信息",
	"a11y.toggle_entity": "开关 {entity}",
	"a11y.brightness_of": "{entity} 亮度",
	"a11y.percentage_of": "{entity} 风速",
	"a11y.value_of": "{entity} 数值",
	"a11y.option_of": "{entity} 选项",
	"a11y.effect_of": "{entity} 效果",
	"a11y.open_entity": "打开 {entity} 的更多信息",
	"chip.read_only": "只读",
	"chip.yeelight": "易来",
	"chip.pro": "Yeelight Pro",
	"category.config": "设置",
	"category.diagnostic": "诊断",
	"history.range": "近 24 小时 {range}",
	"time.just_now": "刚刚",
	"time.minutes_ago": "{count} 分钟前",
	"time.hours_ago": "{count} 小时前",
	"time.days_ago": "{count} 天前",
	"summary.health.ok": "诊断：可见实体均可用",
	"summary.health.issue": "诊断：{count} 个实体需要关注",
	"summary.health.empty": "未发现同设备诊断实体",
	"summary.room.layers": "已开启 {active}/{total} 个照明层",
	"summary.channel": "主光 / 氛围光 / 夜灯 / 继电器通道由 HA 实体提供",
	"summary.strip": "颜色、效果、渐变和分区能力来自 HA 暴露的实体",
	"summary.strip.empty": "未发现灯带效果、渐变或分区参数",
	"summary.scene": "场景、效果、节律和模式快捷入口",
	"summary.scene.empty": "未发现同设备场景、模式或效果入口",
	"summary.panel": "场景面板和旋钮快捷入口",
	"summary.device.empty": "未发现同设备的扩展能力实体",
	"summary.yeelight_pro_hint": "Yeelight Pro 实体可自动聚合同设备能力",
	"experience.main_light": "主光",
	"experience.ambient": "氛围光",
	"experience.night": "夜灯",
	"experience.strip": "灯带",
	"experience.relay": "继电器",
	"experience.mode": "模式 / 效果",
	"experience.scene": "场景",
	"experience.effect_param": "效果参数",
	"action.turn_on": "开启",
	"action.turn_off": "关闭",
	"action.press": "按下",
	"action.activate": "激活",
	"control.option": "选项",
	"control.effect": "效果",
	"control.brightness": "亮度",
	"control.percentage": "百分比",
	"health.firmware": "固件",
	"health.lan": "LAN 控制",
	"health.gateway": "网关",
	"health.cloud": "云连接",
	"health.online": "在线状态",
	"editor.loading_native": "正在加载 Home Assistant 原生可视化编辑器。",
	"editor.primary_helper": "选择一个 Home Assistant 实体即可开始。卡片会在显示时根据实体能力组织灯光层、场景和诊断信息。",
	"editor.entity_helper": "从 Home Assistant 已有实体中选择，不需要手写实体 ID。",
	"editor.entities_helper": "可选，使用 Home Assistant 实体选择器添加同一张卡内展示或控制的关联实体。",
	"editor.name_helper": "留空时使用 HA 实体名称。",
	"editor.card": "卡片",
	"editor.entity": "实体",
	"editor.entities": "实体",
	"editor.title": "标题",
	"editor.name": "名称",
	"editor.icon": "图标",
	"editor.icon_height": "图标高度",
	"editor.color": "颜色",
	"editor.theme": "主题",
	"editor.columns": "列数",
	"editor.display": "显示",
	"editor.actions": "动作",
	"editor.tap_action": "点击",
	"editor.hold_action": "长按",
	"editor.icon_hold_action": "图标长按",
	"editor.double_tap_action": "双击",
	"editor.icon_double_tap_action": "图标双击",
	"editor.advanced": "高级",
	"editor.layout": "布局",
	"editor.content_layout": "内容布局",
	"editor.appearance": "外观",
	"editor.primary_info": "主要信息",
	"editor.secondary_info": "次要信息",
	"editor.state_content": "状态内容",
	"editor.icon_type": "图标类型",
	"editor.icon_shape": "图标形态",
	"editor.show_entity_picture": "显示实体图片",
	"editor.show_name": "显示名称",
	"editor.show_icon": "显示图标",
	"editor.show_state": "显示状态",
	"editor.hide_state": "隐藏状态",
	"editor.show_controls": "显示控制项",
	"editor.show_history": "显示历史趋势",
	"editor.show_diagnostics": "显示诊断实体",
	"editor.show_history_helper": "数值传感器磁贴展示来自 HA recorder 的近 24 小时走势与区间最小/最大值。",
	"editor.show_diagnostics_helper": "关闭后隐藏同设备里 entity_category 为 diagnostic 的实体。",
	"editor.state_color": "按状态着色",
	"editor.fill_container": "填充容器",
	"editor.vertical": "垂直布局",
	"editor.icon_tap_action": "图标点击",
	"option.default": "默认",
	"option.compact": "紧凑",
	"option.horizontal": "横向",
	"option.vertical": "纵向",
	"option.filled": "填充",
	"option.tonal": "柔和",
	"option.plain": "简洁",
	"option.icon": "图标",
	"option.entity-picture": "实体图片",
	"option.circle": "圆形",
	"option.square": "方形",
	"option.rounded": "圆角",
	"option.more-info": "更多信息",
	"option.toggle": "切换",
	"option.call-service": "调用服务",
	"option.perform-action": "执行动作",
	"option.navigate": "导航",
	"option.url": "打开 URL",
	"option.name": "名称",
	"option.state": "状态",
	"option.entity-id": "实体 ID",
	"option.last-changed": "最后变化",
	"option.last-updated": "最后更新",
	"option.area": "区域",
	"option.brightness": "亮度",
	"option.color-temp": "色温",
	"option.effect": "效果",
	"option.bottom": "底部",
	"option.inline": "内联",
	"option.none": "不显示"
}, O = {
	"card.light.name": "Yeelight Light Card",
	"card.light.description": "Enhanced single-light control using HA entities and services.",
	"card.light.label": "Yeelight Light",
	"card.room.name": "Yeelight Room Card",
	"card.room.description": "Room-level lighting summary for layers, groups, and related sensors.",
	"card.room.label": "Yeelight Room",
	"card.scene.name": "Yeelight Scene Card",
	"card.scene.description": "Scene, effect, rhythm, and mode actions through HA entities.",
	"card.scene.label": "Yeelight Scene",
	"card.strip.name": "Yeelight Strip Card",
	"card.strip.description": "Strip, multi-zone, gradient, and effect controls exposed by HA.",
	"card.strip.label": "Yeelight Strip",
	"card.health.name": "Yeelight Health Card",
	"card.health.description": "LAN, firmware, online, gateway, and capability diagnostics.",
	"card.health.label": "Yeelight Health",
	"card.channel.name": "Yeelight Channel Card",
	"card.channel.description": "Main, ambient, night, relay, and layered lighting channels.",
	"card.channel.label": "Yeelight Channel",
	"card.panel.name": "Yeelight Panel Card",
	"card.panel.description": "Scene panel, knob, and screen-oriented shortcuts.",
	"card.panel.label": "Yeelight Panel",
	"card.device.name": "Yeelight Device Card",
	"card.device.description": "Adaptive bundle card for extended capabilities on one device.",
	"card.device.label": "Yeelight Device",
	"state.on": "On",
	"state.off": "Off",
	"state.open": "Open",
	"state.closed": "Closed",
	"state.unavailable": "Unavailable",
	"state.unknown": "Unknown",
	"state.action": "Ready",
	"domain.light": "Light",
	"domain.switch": "Switch",
	"domain.group": "Group",
	"domain.scene": "Scene",
	"domain.button": "Button",
	"domain.select": "Select",
	"domain.number": "Number",
	"domain.sensor": "Sensor",
	"domain.binary_sensor": "Binary sensor",
	"domain.event": "Event",
	"domain.update": "Update",
	"domain.fan": "Fan",
	"domain.cover": "Cover",
	"domain.climate": "Climate",
	"domain.lock": "Lock",
	"domain.media_player": "Media player",
	"empty.select_entity": "Select a Home Assistant entity.",
	"empty.entity_unavailable": "{entity} is not available.",
	"a11y.more_info": "More information",
	"a11y.toggle_entity": "Toggle {entity}",
	"a11y.brightness_of": "{entity} brightness",
	"a11y.percentage_of": "{entity} fan speed",
	"a11y.value_of": "{entity} value",
	"a11y.option_of": "{entity} option",
	"a11y.effect_of": "{entity} effect",
	"a11y.open_entity": "Open {entity} more info",
	"chip.read_only": "Read only",
	"chip.yeelight": "Yeelight",
	"chip.pro": "Yeelight Pro",
	"category.config": "Config",
	"category.diagnostic": "Diagnostic",
	"history.range": "Last 24h {range}",
	"time.just_now": "Just now",
	"time.minutes_ago": "{count} min ago",
	"time.hours_ago": "{count} h ago",
	"time.days_ago": "{count} d ago",
	"summary.health.ok": "Diagnostics: all visible entities available",
	"summary.health.issue": "Diagnostics: {count} visible entities need attention",
	"summary.health.empty": "No diagnostic entities found on this device",
	"summary.room.layers": "{active}/{total} lighting layers active",
	"summary.channel": "Main / ambient / night / relay channels from HA entities",
	"summary.strip": "Color, effect, gradient, and zone controls exposed by HA",
	"summary.strip.empty": "No strip effect, gradient, or zone parameters found",
	"summary.scene": "Scenes, effects, rhythm, and mode shortcuts",
	"summary.scene.empty": "No scene, mode, or effect entry found on this device",
	"summary.panel": "Scene panel and knob shortcuts",
	"summary.device.empty": "No extended capability entities found on this device",
	"summary.yeelight_pro_hint": "Yeelight Pro entities can auto-group same-device capabilities",
	"experience.main_light": "Main light",
	"experience.ambient": "Ambient light",
	"experience.night": "Night light",
	"experience.strip": "Strip",
	"experience.relay": "Relay",
	"experience.mode": "Mode / effect",
	"experience.scene": "Scene",
	"experience.effect_param": "Effect parameter",
	"action.turn_on": "Turn on",
	"action.turn_off": "Turn off",
	"action.press": "Press",
	"action.activate": "Activate",
	"control.option": "Option",
	"control.effect": "Effect",
	"control.brightness": "Brightness",
	"control.percentage": "Percentage",
	"health.firmware": "Firmware",
	"health.lan": "LAN control",
	"health.gateway": "Gateway",
	"health.cloud": "Cloud",
	"health.online": "Online",
	"editor.loading_native": "Loading the Home Assistant native visual editor.",
	"editor.primary_helper": "Pick a Home Assistant entity to start. The card organizes lighting layers, scenes, and diagnostics from the entity capabilities while rendering.",
	"editor.entity_helper": "Choose from existing Home Assistant entities. No manual entity ID typing is needed.",
	"editor.entities_helper": "Optional. Use the Home Assistant entity selector to add related entities shown or controlled by this card.",
	"editor.name_helper": "Leave empty to use the HA entity name.",
	"editor.card": "Card",
	"editor.entity": "Entity",
	"editor.entities": "Entities",
	"editor.title": "Title",
	"editor.name": "Name",
	"editor.icon": "Icon",
	"editor.icon_height": "Icon height",
	"editor.color": "Color",
	"editor.theme": "Theme",
	"editor.columns": "Columns",
	"editor.display": "Display",
	"editor.actions": "Actions",
	"editor.tap_action": "Tap",
	"editor.hold_action": "Hold",
	"editor.icon_hold_action": "Icon hold",
	"editor.double_tap_action": "Double tap",
	"editor.icon_double_tap_action": "Icon double tap",
	"editor.advanced": "Advanced",
	"editor.layout": "Layout",
	"editor.content_layout": "Content layout",
	"editor.appearance": "Appearance",
	"editor.primary_info": "Primary info",
	"editor.secondary_info": "Secondary info",
	"editor.state_content": "State content",
	"editor.icon_type": "Icon type",
	"editor.icon_shape": "Icon shape",
	"editor.show_entity_picture": "Show entity picture",
	"editor.show_name": "Show name",
	"editor.show_icon": "Show icon",
	"editor.show_state": "Show state",
	"editor.hide_state": "Hide state",
	"editor.show_controls": "Show controls",
	"editor.show_history": "Show history",
	"editor.show_diagnostics": "Show diagnostic entities",
	"editor.show_history_helper": "Numeric sensor tiles show the last 24h trend with min/max from the HA recorder.",
	"editor.show_diagnostics_helper": "Hide same-device entities whose entity_category is diagnostic.",
	"editor.state_color": "State color",
	"editor.fill_container": "Fill container",
	"editor.vertical": "Vertical",
	"editor.icon_tap_action": "Icon tap",
	"option.default": "Default",
	"option.compact": "Compact",
	"option.horizontal": "Horizontal",
	"option.vertical": "Vertical",
	"option.filled": "Filled",
	"option.tonal": "Tonal",
	"option.plain": "Plain",
	"option.icon": "Icon",
	"option.entity-picture": "Entity picture",
	"option.circle": "Circle",
	"option.square": "Square",
	"option.rounded": "Rounded",
	"option.more-info": "More info",
	"option.toggle": "Toggle",
	"option.call-service": "Call service",
	"option.perform-action": "Perform action",
	"option.navigate": "Navigate",
	"option.url": "Open URL",
	"option.name": "Name",
	"option.state": "State",
	"option.entity-id": "Entity ID",
	"option.last-changed": "Last changed",
	"option.last-updated": "Last updated",
	"option.area": "Area",
	"option.brightness": "Brightness",
	"option.color-temp": "Color temperature",
	"option.effect": "Effect",
	"option.bottom": "Bottom",
	"option.inline": "Inline",
	"option.none": "None"
};
//#endregion
//#region src/i18n.ts
function k(e, t, n = {}) {
	return Ye((Ke(e) === "zh" ? Ve : O)[t] ?? O[t] ?? t, n);
}
function He(e, t = "zh-Hans") {
	return Ye((Je(t) ? Ve : O)[e] ?? O[e] ?? e);
}
function Ue(e, t) {
	let n = `state.${t}`;
	return qe(n) ? k(e, n) : t;
}
function We(e, t) {
	let n = `domain.${t}`;
	return qe(n) ? k(e, n) : t;
}
function Ge(e, t, n = Date.now()) {
	let r = t ? Date.parse(t) : NaN;
	if (!Number.isFinite(r)) return "";
	let i = Math.max(0, Math.floor((n - r) / 6e4));
	if (i < 1) return k(e, "time.just_now");
	if (i < 60) return k(e, "time.minutes_ago", { count: i });
	let a = Math.floor(i / 60);
	return a < 24 ? k(e, "time.hours_ago", { count: a }) : k(e, "time.days_ago", { count: Math.floor(a / 24) });
}
function A(e, t) {
	return `card.${e}.${t}`;
}
function Ke(e) {
	return Je(e?.locale?.language) ? "zh" : "en";
}
function qe(e) {
	return e in O;
}
function Je(e) {
	return !e || /^zh\b|^zh-/i.test(e);
}
function Ye(e, t = {}) {
	return Object.entries(t).reduce((e, [t, n]) => e.replaceAll(`{${t}}`, String(n)), e);
}
//#endregion
//#region src/entity.ts
var Xe = new Set([
	"sensor",
	"binary_sensor",
	"event"
]), Ze = new Set(["button", "scene"]);
function j(e) {
	return e.split(".", 1)[0] ?? "";
}
function M(e, t) {
	if (!e || !t) return;
	let n = e.states?.[t];
	if (!n) return;
	let r = j(t);
	return {
		entityId: t,
		domain: r,
		state: n.state,
		name: tt(n),
		icon: rt(n, r),
		available: e.connected !== !1 && n.state !== "unavailable" && (n.state !== "unknown" || Ze.has(r)),
		readOnly: Xe.has(r),
		attributes: n.attributes ?? {},
		lastChanged: n.last_changed,
		lastUpdated: n.last_updated,
		unit: I(n.attributes, "unit_of_measurement"),
		deviceClass: I(n.attributes, "device_class"),
		stateClass: I(n.attributes, "state_class")
	};
}
function Qe(e, t) {
	if (e?.states) return Object.keys(e.states).filter((e) => t.includes(j(e))).sort((t, n) => et(e.states[n]) - et(e.states[t]) || t.localeCompare(n)).at(0);
}
function $e(e) {
	if (!e) return !1;
	let t = e.attributes ?? {}, n = `${e.entity_id} ${String(t.friendly_name ?? "")} ${String(t.manufacturer ?? "")} ${String(t.model ?? "")} ${String(t.device_class ?? "")}`.toLowerCase();
	return n.includes("yeelight") || n.includes("易来") || n.includes("yeelink");
}
function N(e, t) {
	if (Ze.has(e.domain) && e.state === "unknown") return k(t, "state.action");
	let n = t?.states?.[e.entityId];
	if (n && t.formatEntityState && e.state !== "unavailable" && e.state !== "unknown") return t.formatEntityState(n);
	let r = I(e.attributes, "unit_of_measurement");
	return r ? `${e.state} ${r}` : Ue(t, e.state);
}
function P(e, t) {
	let n = e[t];
	return typeof n == "number" && Number.isFinite(n) ? n : void 0;
}
function F(e, t) {
	let n = e[t];
	return Array.isArray(n) ? n.filter((e) => typeof e == "string") : [];
}
function et(e) {
	let t = e.state !== "unavailable" && e.state !== "unknown" ? 10 : 0, n = `${e.entity_id} ${e.attributes?.friendly_name ?? ""}`.toLowerCase();
	return t + (n.includes("yeelight") || n.includes("易来") ? 1 : 0);
}
function tt(e) {
	return typeof e.attributes?.friendly_name == "string" && e.attributes.friendly_name.trim() ? e.attributes.friendly_name : e.entity_id;
}
var nt = {
	temperature: "mdi:thermometer",
	humidity: "mdi:water-percent",
	illuminance: "mdi:brightness-5",
	power: "mdi:flash",
	energy: "mdi:lightning-bolt",
	voltage: "mdi:sine-wave",
	current: "mdi:current-ac",
	battery: "mdi:battery",
	signal_strength: "mdi:wifi",
	timestamp: "mdi:clock-outline",
	duration: "mdi:timer-outline",
	pressure: "mdi:gauge",
	carbon_dioxide: "mdi:molecule-co2",
	carbon_monoxide: "mdi:molecule-co",
	pm25: "mdi:blur",
	pm10: "mdi:blur",
	gas: "mdi:meter-gas",
	weight: "mdi:weight-kilogram",
	distance: "mdi:arrow-expand-horizontal",
	door: "mdi:door-open",
	window: "mdi:window-open",
	lock: "mdi:lock",
	motion: "mdi:motion-sensor",
	occupancy: "mdi:home-outline",
	presence: "mdi:account",
	smoke: "mdi:smoke-detector",
	connectivity: "mdi:connection",
	plug: "mdi:power-plug",
	update: "mdi:package-up",
	moisture: "mdi:water"
};
function rt(e, t) {
	if (typeof e.attributes?.icon == "string" && e.attributes.icon) return e.attributes.icon;
	let n = I(e.attributes ?? {}, "device_class");
	return n && nt[n] ? nt[n] : {
		light: "mdi:lightbulb",
		switch: "mdi:toggle-switch",
		cover: "mdi:curtains",
		climate: "mdi:thermostat",
		fan: "mdi:fan",
		sensor: "mdi:gauge",
		binary_sensor: "mdi:checkbox-marked-circle-outline",
		event: "mdi:calendar-alert",
		scene: "mdi:movie-open-play",
		button: "mdi:button-pointer",
		select: "mdi:form-dropdown",
		number: "mdi:numeric"
	}[t] ?? "mdi:devices";
}
function I(e, t) {
	let n = e[t];
	return typeof n == "string" && n ? n : void 0;
}
//#endregion
//#region src/actions.ts
var it = new Set([
	"light",
	"switch",
	"fan"
]);
function at(e, t) {
	e.dispatchEvent(new CustomEvent("hass-more-info", {
		detail: { entityId: t },
		bubbles: !0,
		composed: !0
	}));
}
async function ot(e, t, n, r, i) {
	let a = lt(n, i), o = a?.action ?? (i === "tap" || i.startsWith("icon_") ? "more-info" : "none");
	if (!(a?.confirmation && !ut(a))) {
		if (o === "more-info") {
			at(e, r.entityId);
			return;
		}
		if (o === "toggle") {
			await ct(t, r.entityId);
			return;
		}
		if (o === "call-service") {
			if (!a) throw Error("call-service action requires configuration.");
			await dt(t, a);
			return;
		}
		if (o === "perform-action") {
			if (!a?.perform_action) throw Error("perform-action requires perform_action: domain.service.");
			await dt(t, {
				service: a.perform_action,
				service_data: a.data,
				target: a.target
			});
			return;
		}
		if (o === "navigate" && a?.navigation_path) {
			if (typeof window.navigate == "function") {
				window.navigate(a.navigation_path, { replace: a.navigation_replace_path });
				return;
			}
			history.pushState(null, "", a.navigation_path), window.dispatchEvent(new CustomEvent("location-changed"));
			return;
		}
		o === "url" && a?.url_path && window.open(a.url_path, "_blank", "noopener");
	}
}
async function st(e, t, n, r) {
	let i = ft(e, t);
	switch (n) {
		case "turn_on":
		case "turn_off": return L(i, [
			"light",
			"switch",
			"fan"
		]), R(e, i.domain, n, i.entityId);
		case "brightness": return L(i, ["light"]), R(e, "light", "turn_on", i.entityId, { brightness_pct: Number(r) });
		case "effect": return L(i, ["light"]), R(e, "light", "turn_on", i.entityId, { effect: String(r) });
		case "open": return L(i, ["cover"]), R(e, "cover", "open_cover", i.entityId);
		case "close": return L(i, ["cover"]), R(e, "cover", "close_cover", i.entityId);
		case "temperature": return L(i, ["climate"]), R(e, "climate", "set_temperature", i.entityId, { temperature: Number(r) });
		case "hvac_mode": return L(i, ["climate"]), R(e, "climate", "set_hvac_mode", i.entityId, { hvac_mode: String(r) });
		case "fan_mode": return L(i, ["climate"]), R(e, "climate", "set_fan_mode", i.entityId, { fan_mode: String(r) });
		case "percentage": return L(i, ["fan"]), R(e, "fan", "set_percentage", i.entityId, { percentage: Number(r) });
		case "press": return L(i, ["button"]), R(e, "button", "press", i.entityId);
		case "option": return L(i, ["select"]), R(e, "select", "select_option", i.entityId, { option: String(r) });
		case "scene": return L(i, ["scene"]), R(e, "scene", "turn_on", i.entityId);
		case "number": return L(i, ["number"]), R(e, "number", "set_value", i.entityId, { value: pt(i, Number(r)) });
		default: throw Error(`Unsupported action: ${n}`);
	}
}
async function ct(e, t) {
	let n = ft(e, t);
	if (!it.has(n.domain)) throw Error(`Toggle is not supported for ${n.domain}.`);
	return R(e, n.domain, n.state === "on" ? "turn_off" : "turn_on", n.entityId);
}
function lt(e, t) {
	return t === "tap" ? e.tap_action : t === "icon_tap" ? e.icon_tap_action : t === "icon_hold" ? e.icon_hold_action : t === "icon_double_tap" ? e.icon_double_tap_action : t === "hold" ? e.hold_action : e.double_tap_action;
}
function ut(e) {
	let t = typeof e.confirmation == "object" ? e.confirmation.text : "Are you sure?";
	return window.confirm(t || "Are you sure?");
}
async function dt(e, t) {
	if (!e || e.connected === !1) throw Error("Home Assistant is not connected.");
	let [n, r] = String(t.service ?? "").split(".");
	if (!n || !r) throw Error("call-service action requires service: domain.service.");
	let i = mt(t.service_data), a = mt(t.target);
	await e.callService(n, r, {
		...i,
		...a
	});
}
function ft(e, t) {
	if (!e || e.connected === !1) throw Error("Home Assistant is not connected.");
	let n = M(e, t);
	if (!n || !n.available || n.readOnly) throw Error("Entity is not available for write actions.");
	return n;
}
function L(e, t) {
	if (!t.includes(e.domain)) throw Error(`${e.entityId} cannot run this action.`);
}
async function R(e, t, n, r, i = {}) {
	await e?.callService(t, n, {
		entity_id: r,
		...i
	});
}
function pt(e, t) {
	let n = P(e.attributes, "min") ?? -Infinity, r = P(e.attributes, "max") ?? Infinity, i = P(e.attributes, "step") ?? 1;
	return Math.min(r, Math.max(n, Math.round(t / i) * i));
}
function mt(e) {
	return e && typeof e == "object" && !Array.isArray(e) ? e : {};
}
//#endregion
//#region src/cards/definitions.ts
function z(e, t, n, r) {
	return {
		kind: e,
		tag: t,
		type: `custom:${t}`,
		name: He(A(e, "name")),
		nameKey: A(e, "name"),
		description: He(A(e, "description")),
		descriptionKey: A(e, "description"),
		icon: n,
		domains: r,
		semantic: e,
		label: He(A(e, "label")),
		labelKey: A(e, "label")
	};
}
var B = [
	z("light", "yeelight-light-card", "mdi:lightbulb", ["light"]),
	z("room", "yeelight-room-card", "mdi:home-lightbulb", [
		"light",
		"group",
		"switch"
	]),
	z("scene", "yeelight-scene-card", "mdi:movie-open-play", [
		"scene",
		"button",
		"select"
	]),
	z("strip", "yeelight-strip-card", "mdi:led-strip-variant", [
		"light",
		"select",
		"number",
		"sensor"
	]),
	z("health", "yeelight-health-card", "mdi:heart-pulse", [
		"sensor",
		"binary_sensor",
		"switch",
		"update"
	]),
	z("channel", "yeelight-channel-card", "mdi:lightbulb-group", [
		"light",
		"switch",
		"number",
		"select",
		"sensor"
	]),
	z("panel", "yeelight-panel-card", "mdi:gesture-tap-button", [
		"light",
		"button",
		"select",
		"number",
		"sensor",
		"switch"
	]),
	z("device", "yeelight-device-card", "mdi:devices", [
		"light",
		"switch",
		"sensor",
		"binary_sensor",
		"event",
		"button",
		"select",
		"number",
		"scene",
		"update"
	])
], ht = Object.fromEntries(B.map((e) => [e.kind, e]));
function gt(e) {
	let t = _t(e);
	return B.find((e) => e.type === t || e.tag === t);
}
function _t(e) {
	let t = e?.trim();
	return t ? t.startsWith("custom:") ? t : t.endsWith("-card") ? `custom:${t}` : `custom:yeelight-${t}-card` : "";
}
//#endregion
//#region src/config.ts
var V = {
	layout: "default",
	content_layout: "horizontal",
	appearance: "default",
	primary_info: "name",
	secondary_info: "state",
	icon_type: "icon",
	icon_shape: "circle",
	show_entity_picture: !1,
	show_name: !0,
	show_icon: !0,
	show_state: !0,
	hide_state: !1,
	show_controls: !0,
	show_history: !0,
	show_diagnostics: !0,
	state_color: !1,
	fill_container: !1,
	vertical: !1
}, vt = [
	"state",
	"entity-id",
	"last-changed",
	"area",
	"none"
], yt = [
	"state",
	"last-changed",
	"last-updated",
	"brightness",
	"color-temp",
	"effect"
];
function H(e, t) {
	if (!e || typeof e != "object") throw Error("Card config must be an object.");
	let n = e, r = _t(typeof n.type == "string" ? n.type : t), i = gt(r);
	if (!i) throw Error(`Unsupported Yeelight card type: ${r || "(missing)"}.`);
	return {
		...V,
		type: i.type,
		entity: U(n.entity),
		entities: Tt(n.entities),
		title: U(n.title),
		name: U(n.name),
		icon: U(n.icon),
		icon_height: U(n.icon_height),
		color: U(n.color),
		theme: U(n.theme),
		columns: xt(n.columns),
		layout: G(n.layout, [
			"default",
			"compact",
			"horizontal"
		], V.layout),
		content_layout: G(n.content_layout, ["horizontal", "vertical"], V.content_layout),
		appearance: G(n.appearance, [
			"default",
			"filled",
			"tonal",
			"plain"
		], V.appearance),
		primary_info: G(n.primary_info, ["name", "state"], V.primary_info),
		secondary_info: G(n.secondary_info, vt, V.secondary_info),
		state_content: wt(n.state_content),
		icon_type: G(n.icon_type, [
			"icon",
			"entity-picture",
			"none"
		], V.icon_type),
		icon_shape: G(n.icon_shape, [
			"circle",
			"square",
			"rounded"
		], V.icon_shape),
		show_entity_picture: W(n.show_entity_picture, V.show_entity_picture),
		show_name: W(n.show_name, V.show_name),
		show_icon: W(n.show_icon, V.show_icon),
		show_state: W(n.show_state, V.show_state),
		hide_state: W(n.hide_state, V.hide_state),
		show_controls: W(n.show_controls, V.show_controls),
		show_history: W(n.show_history, V.show_history),
		show_diagnostics: W(n.show_diagnostics, V.show_diagnostics),
		state_color: W(n.state_color, V.state_color),
		fill_container: W(n.fill_container, V.fill_container),
		vertical: W(n.vertical, V.vertical),
		grid_options: St(n.grid_options),
		tap_action: K(n.tap_action),
		icon_tap_action: K(n.icon_tap_action),
		hold_action: K(n.hold_action),
		icon_hold_action: K(n.icon_hold_action),
		double_tap_action: K(n.double_tap_action),
		icon_double_tap_action: K(n.icon_double_tap_action)
	};
}
function bt(e, t) {
	let n = _t(e);
	return t ? {
		type: n,
		entity: t
	} : { type: n };
}
function U(e) {
	return typeof e == "string" && e.trim() ? e.trim() : void 0;
}
function W(e, t) {
	return typeof e == "boolean" ? e : t;
}
function xt(e) {
	return typeof e == "number" && Number.isFinite(e) && e > 0 ? e : void 0;
}
function G(e, t, n) {
	return typeof e == "string" && t.includes(e) ? e : n;
}
function K(e) {
	return e && typeof e == "object" ? e : void 0;
}
function St(e) {
	return e && typeof e == "object" && !Array.isArray(e) ? { ...e } : void 0;
}
function Ct(e) {
	if (typeof e == "string" && e.trim()) return [e.trim()];
	if (!Array.isArray(e)) return;
	let t = e.filter((e) => typeof e == "string" && !!e.trim()).map((e) => e.trim());
	return t.length ? t : void 0;
}
function wt(e) {
	return Ct(e)?.filter((e) => yt.includes(e));
}
function Tt(e) {
	if (!Array.isArray(e)) return;
	let t = e.map((e) => {
		if (typeof e == "string" && e.trim()) return e.trim();
		if (e && typeof e == "object") {
			let t = U(e.entity);
			if (t) {
				let n = U(e.name);
				return n ? {
					entity: t,
					name: n
				} : { entity: t };
			}
		}
	}).filter((e) => !!e);
	return t.length ? t : void 0;
}
//#endregion
//#region src/experience.ts
function Et(e, t) {
	let n = q(t);
	return /firmware|固件/.test(n) ? k(e, "health.firmware") : /lan|局域网/.test(n) ? k(e, "health.lan") : /gateway|网关/.test(n) ? k(e, "health.gateway") : /cloud|云/.test(n) ? k(e, "health.cloud") : /online|在线/.test(n) ? k(e, "health.online") : t.name;
}
function Dt(e, t) {
	let n = q(t);
	return t.domain === "light" && /ambient|氛围|辅光|背光/.test(n) ? k(e, "experience.ambient") : t.domain === "light" && /night|夜灯|起夜/.test(n) ? k(e, "experience.night") : t.domain === "light" && /strip|led|灯带|彩光|gradient|flow/.test(n) ? k(e, "experience.strip") : t.domain === "light" ? k(e, "experience.main_light") : t.domain === "switch" ? /relay|继电器|开关/.test(n) ? k(e, "experience.relay") : t.name : t.domain === "select" ? /scene|mode|effect|场景|模式|效果|律动|节律/.test(n) ? k(e, "experience.mode") : t.name : t.domain === "button" || t.domain === "scene" ? k(e, "experience.scene") : t.domain === "number" ? /duration|time|delay|speed|时长|延时|速度|渐变/.test(n) ? k(e, "experience.effect_param") : t.name : t.domain === "sensor" || t.domain === "binary_sensor" ? Et(e, t) : t.name;
}
function Ot(e, t) {
	return jt(t) ? !1 : e === "device" ? !0 : e === "health" ? [
		"sensor",
		"binary_sensor",
		"update"
	].includes(t.domain) || Ft(t) : e === "scene" || e === "panel" ? It(t) || Lt(t) || Rt(t) : e === "strip" ? zt(t) || Lt(t) || Rt(t) : e === "channel" || e === "room" ? Mt(t) || Nt(t) || Pt(t) : !0;
}
function kt(e, t) {
	let n = q(t);
	return e === "device" ? t.domain === "light" ? 0 : [
		"switch",
		"fan",
		"cover",
		"climate",
		"lock",
		"media_player"
	].includes(t.domain) ? 1 : [
		"button",
		"scene",
		"select"
	].includes(t.domain) ? 2 : t.domain === "number" ? 3 : t.domain === "sensor" || t.domain === "binary_sensor" ? 4 : 5 : e === "health" ? /online|在线|lan|局域网|gateway|网关|cloud|云/.test(n) ? 0 : /firmware|固件|update/.test(n) ? 1 : t.readOnly ? 2 : 3 : e === "scene" || e === "panel" ? ["scene", "button"].includes(t.domain) ? 0 : t.domain === "select" ? 1 : 2 : e === "strip" ? /strip|led|灯带|彩光|gradient|flow/.test(n) ? 0 : t.domain === "select" ? 1 : t.domain === "number" ? 2 : 3 : t.domain === "light" && /ambient|氛围|night|夜灯|strip|灯带/.test(n) ? 0 : t.domain === "switch" ? 1 : t.domain === "select" || t.domain === "scene" || t.domain === "button" ? 2 : t.domain === "number" ? 3 : 4;
}
function At(e, t) {
	return e.domain === "scene" || e.domain === "button" ? k(t, "state.action") : N(e, t);
}
function jt(e) {
	return e.state === "unknown" && !["button", "scene"].includes(e.domain) && !F(e.attributes, "options").length;
}
function Mt(e) {
	return e.domain === "light";
}
function Nt(e) {
	return e.domain === "switch" && /relay|继电器|双路|开关/.test(q(e));
}
function Pt(e) {
	return [
		"sensor",
		"binary_sensor",
		"update"
	].includes(e.domain) && /lux|照度|luminance|brightness|功率|power|energy|电量|online|在线|lan|局域网|firmware|固件|gateway|网关|cloud|云/.test(q(e));
}
function Ft(e) {
	return e.domain === "switch" && /lan|局域网|gateway|网关|cloud|云|online|在线/.test(q(e));
}
function It(e) {
	let t = q(e);
	return ["scene", "button"].includes(e.domain) || e.domain === "switch" && /scene|场景|movie|观影|sleep|睡眠|night|起夜|rhythm|律动|节律/.test(t);
}
function Lt(e) {
	return e.domain === "select" && /scene|mode|effect|场景|模式|效果|律动|节律|music|音乐/.test(q(e));
}
function Rt(e) {
	return e.domain === "number" && /duration|time|delay|speed|brightness|时长|延时|速度|渐变|亮度/.test(q(e));
}
function zt(e) {
	return e.domain === "light" && /strip|led|灯带|彩光|gradient|flow|渐变|流光/.test(q(e));
}
function q(e) {
	return `${e.entityId} ${e.name} ${String(e.attributes.device_class ?? "")}`.toLowerCase();
}
//#endregion
//#region src/editor-element.ts
var Bt = "ha-yeelight-card-editor", Vt = "yeelight-card-editor";
function Ht(e) {
	let t = document.createElement(Bt);
	return t.cardType = e.type, t;
}
//#endregion
//#region src/layout.ts
function Ut(e, t) {
	return {
		...e === "device" ? {
			columns: 6,
			rows: 3,
			min_columns: 3,
			min_rows: 2
		} : {
			columns: 6,
			rows: 2,
			min_columns: 3,
			min_rows: 2
		},
		...Gt(t?.grid_options)
	};
}
function Wt(e) {
	let t = Kt(e.icon_height);
	return t ? `width:${t};height:${t}` : "";
}
function Gt(e) {
	return e ? Object.fromEntries(Object.entries(e).filter(([, e]) => typeof e == "number" && Number.isFinite(e) && e > 0)) : {};
}
function Kt(e) {
	return e ? /^\d+(\.\d+)?$/.test(e) ? `${e}px` : /^[\w\s.%(),#-]+$/.test(e) ? e : "" : "";
}
//#endregion
//#region src/registry.ts
var qt = new Set(["yeelight_pro", "lucore_gateway"]), Jt = /* @__PURE__ */ new WeakMap(), Yt = 600 * 1e3;
function Xt(e) {
	if (!e?.callWS) return Promise.resolve(pn());
	let t = ln(e), n = Jt.get(t);
	if (n && n.expires > Date.now()) return n.promise;
	let r = {
		promise: Promise.resolve(pn()),
		expires: Infinity
	};
	return r.promise = on(e).catch(() => pn()).then((e) => (r.expires = Date.now() + Yt, e)), Jt.set(t, r), r.promise;
}
function Zt(e, t) {
	return e?.status === "ready" && e.entitySources.get(t) === "yeelight_pro";
}
function Qt(e, t) {
	return t && e?.status === "ready" ? e.entityDeviceIds.get(t) : void 0;
}
function $t(e, t) {
	return t && e?.status === "ready" ? e.entityCategories.get(t) : void 0;
}
function en(e, t) {
	return !!(t && e?.status === "ready" && e.hiddenEntities.has(t));
}
function tn(e, t) {
	let n = Qt(e, t);
	return n && e?.status === "ready" ? e.devices.get(n) : void 0;
}
function nn(e, t) {
	let n = tn(e, t);
	return [n?.manufacturer, n?.model].filter((e) => typeof e == "string" && !!e.trim()).map((e) => e.trim()).join(" ") || void 0;
}
function rn(e, t) {
	if (!t || e?.status !== "ready") return;
	let n = e.entityAreaIds.get(t) ?? tn(e, t)?.area_id;
	return (typeof n == "string" ? e.areas.get(n) : void 0) || void 0;
}
function an(e, t, n = {}) {
	if (!t || e?.status !== "ready") return [];
	let r = n.proOnly !== !1;
	return Array.from(e.entityDeviceIds.entries()).filter(([n, i]) => i === t && (!r || Zt(e, n))).map(([e]) => e).sort((t, n) => J(e.entityCategories.get(t)) - J(e.entityCategories.get(n)) || t.localeCompare(n));
}
function J(e) {
	return e === "diagnostic" ? 2 : +(e === "config");
}
async function on(e) {
	let [t, n, r] = await Promise.all([
		sn(e, "entity_registry/list", "config/entity_registry/list"),
		sn(e, "device_registry/list", "config/device_registry/list").catch(() => []),
		sn(e, "config/area_registry/list", "area_registry/list").catch(() => [])
	]), i = new Set(n.filter(un).map((e) => e.id).filter((e) => !!e)), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Set();
	for (let e of t) {
		let t = typeof e.entity_id == "string" ? e.entity_id : "";
		t && (typeof e.device_id == "string" && e.device_id && o.set(t, e.device_id), (e.entity_category === "config" || e.entity_category === "diagnostic") && s.set(t, e.entity_category), typeof e.area_id == "string" && e.area_id && c.set(t, e.area_id), typeof e.hidden_by == "string" && e.hidden_by && l.add(t), a.set(t, fn(e.platform) || typeof e.device_id == "string" && i.has(e.device_id) ? "yeelight_pro" : "other"));
	}
	return {
		status: "ready",
		entitySources: a,
		entityDeviceIds: o,
		entityCategories: s,
		entityAreaIds: c,
		hiddenEntities: l,
		devices: new Map(n.map((e) => [e.id ?? "", e])),
		areas: new Map(r.map((e) => [e.area_id ?? "", e.name ?? ""]))
	};
}
async function sn(e, t, n) {
	try {
		return cn(await e.callWS?.({ type: t }));
	} catch {
		return cn(await e.callWS?.({ type: n }));
	}
}
function cn(e) {
	return Array.isArray(e) ? e : [];
}
function ln(e) {
	return e.connection ?? e;
}
function un(e) {
	return dn(e.identifiers).some(([e]) => fn(e));
}
function dn(e) {
	return Array.isArray(e) ? e.map((e) => {
		if (Array.isArray(e) && typeof e[0] == "string" && typeof e[1] == "string") return [e[0], e[1]];
		if (e && typeof e == "object" && !Array.isArray(e)) {
			let t = Object.entries(e);
			if (t.length && typeof t[0][1] == "string") return [t[0][0], t[0][1]];
		}
	}).filter((e) => !!e) : [];
}
function fn(e) {
	return typeof e == "string" && qt.has(e);
}
function pn() {
	return {
		status: "unavailable",
		entitySources: /* @__PURE__ */ new Map(),
		entityDeviceIds: /* @__PURE__ */ new Map(),
		entityCategories: /* @__PURE__ */ new Map(),
		entityAreaIds: /* @__PURE__ */ new Map(),
		hiddenEntities: /* @__PURE__ */ new Set(),
		devices: /* @__PURE__ */ new Map(),
		areas: /* @__PURE__ */ new Map()
	};
}
//#endregion
//#region src/history.ts
var mn = 1440 * 60 * 1e3, hn = 600 * 1e3, gn = /* @__PURE__ */ new WeakMap();
function _n(e = Date.now()) {
	return {
		start: e - mn,
		end: e
	};
}
async function vn(e, t, n = Date.now()) {
	let r = /* @__PURE__ */ new Map();
	if (!e?.callWS || !t.length) return r;
	let i = e.connection ?? e, a = gn.get(i);
	a || (a = /* @__PURE__ */ new Map(), gn.set(i, a));
	let o = _n(n);
	return await Promise.all(t.map(async (t) => {
		let i = a?.get(t), s = i && i.expires > n ? i.promise : void 0;
		s || (s = yn(e, t, o).catch(() => void 0), a?.set(t, {
			expires: n + hn,
			promise: s
		}));
		let c = await s;
		c && r.set(t, c);
	})), r;
}
async function yn(e, t, n) {
	let r = await e.callWS?.({
		type: "history/history_during_period",
		start_time: new Date(n.start).toISOString(),
		end_time: new Date(n.end).toISOString(),
		entity_ids: [t],
		minimal_response: !0,
		significant_changes_only: !1
	}), i = Array.isArray(r) ? r[0] : r && typeof r == "object" ? r[t] : void 0;
	return bn(t, Array.isArray(i) ? i : [], n);
}
function bn(e, t, n) {
	let r = [];
	for (let e of t) {
		let t = Number(e.state);
		(typeof e.state == "string" || typeof e.state == "number") && e.state !== "unknown" && e.state !== "unavailable" && Number.isFinite(t) && r.push(t);
	}
	if (!(r.length < 2)) return {
		entityId: e,
		points: r,
		min: Math.min(...r),
		max: Math.max(...r),
		start: n.start,
		end: n.end
	};
}
function xn(e, t = 100, n = 28, r = 2) {
	if (!e.length) return "";
	let i = Math.min(...e), a = Math.max(...e) - i, o = e.length > 1 ? (t - r * 2) / (e.length - 1) : 0;
	return e.map((s, c) => {
		let l = r + (e.length > 1 ? c * o : (t - r * 2) / 2), u = a > 0 ? n - r - (s - i) / a * (n - r * 2) : n / 2;
		return `${c === 0 ? "M" : "L"}${l.toFixed(2)} ${u.toFixed(2)}`;
	}).join(" ");
}
function Sn(e, t) {
	let n = xn(e.points);
	return x`<svg class="sparkline" viewBox="0 0 100 28" preserveAspectRatio="none" role="img" aria-label=${t}>
    ${Te`<path class="area" d=${`${n} L100 28 L0 28 Z`}></path><path class="line" d=${n}></path>`}
  </svg>`;
}
function Cn(e) {
	return Number.isFinite(e) ? String(Number.isInteger(e) || Math.abs(e) >= 100 ? Math.round(e) : Math.round(e * 10) / 10) : "";
}
function wn(e, t) {
	return `${Cn(e.min)} – ${Cn(e.max)}${t ? ` ${t}` : ""}`;
}
//#endregion
//#region src/controls.ts
var Tn = new Set([
	"ha-switch",
	"ha-slider",
	"ha-control-slider",
	"ha-control-button",
	"ha-control-button-group",
	"ha-control-select",
	"ha-selector",
	"ha-button",
	"ha-icon-button",
	"ha-outlined-icon-button",
	"ha-input",
	"ha-textfield",
	"ha-form",
	"ha-entity-toggle",
	"wa-switch",
	"wa-slider",
	"wa-button",
	"wa-select",
	"wa-input",
	"wa-dropdown"
]), En = "button,input,select,textarea,a,[role='button'],[role='slider'],[role='switch'],[role='option'],[role='combobox']";
function Y(e, t) {
	let n = typeof e.composedPath == "function" ? e.composedPath() : [];
	for (let e of n) {
		if (t && e === t) return !1;
		if (e instanceof Element && (Tn.has(e.localName) || e.matches(En))) return !0;
	}
	return !1;
}
function X(e) {
	return !!customElements.get(e);
}
function Dn(e) {
	return X("ha-switch") ? x`<ha-switch
      class="control-toggle"
      .checked=${e.checked}
      .disabled=${e.disabled ?? !1}
      aria-label=${e.label}
      @change=${(t) => e.onChange(t.target.checked, t)}
    ></ha-switch>` : x`<button class="text control-toggle" type="button" aria-pressed=${e.checked ? "true" : "false"} aria-label=${e.label} ?disabled=${e.disabled} @click=${(t) => e.onChange(!e.checked, t)}>
    ${e.checked ? e.offLabel : e.onLabel}
  </button>`;
}
function On(e) {
	return e.max <= e.min ? x`` : X("ha-control-slider") ? x`<ha-control-slider
      class="control-slider"
      mode="start"
      .min=${e.min}
      .max=${e.max}
      .step=${e.step}
      .value=${e.value}
      .disabled=${e.disabled ?? !1}
      aria-label=${e.label}
      @value-changed=${(t) => e.onChange(Number(t.detail?.value), t)}
    ></ha-control-slider>` : x`<input
    class="control-slider"
    type="range"
    min=${e.min}
    max=${e.max}
    step=${e.step}
    .value=${String(e.value)}
    aria-label=${e.label}
    ?disabled=${e.disabled}
    @change=${(t) => e.onChange(Number(t.target.value), t)}
  />`;
}
function kn(e) {
	return e.options.length ? X("ha-selector") ? x`<ha-selector
      class="control-select"
      .hass=${e.hass}
      .selector=${{ select: {
		options: e.options,
		mode: "dropdown"
	} }}
      .value=${e.value}
      .label=${e.label}
      .disabled=${e.disabled ?? !1}
      @value-changed=${(t) => e.onChange(String(t.detail?.value ?? ""), t)}
    ></ha-selector>` : x`<label class="control-select-fallback">
    <span class="subtitle">${e.label}</span>
    <select aria-label=${e.label} ?disabled=${e.disabled} @change=${(t) => e.onChange(t.target.value, t)}>
      ${e.options.map((t) => x`<option value=${t} ?selected=${t === e.value}>${t}</option>`)}
    </select>
  </label>` : x``;
}
function An(e) {
	return X("ha-button") ? x`<ha-button class="control-action" size="small" variant="brand" appearance="filled" @click=${e.onClick}>${e.label}</ha-button>` : x`<button class="text control-action" type="button" @click=${e.onClick}>${e.label}</button>`;
}
//#endregion
//#region src/card.ts
var jn = 900 * 1e3, Mn = new Set([
	"brightness",
	"color_temp",
	"ct",
	"hs",
	"xy",
	"rgb",
	"rgbw",
	"rgbww"
]);
function Nn(e) {
	let t = ht[e];
	return class extends Pn {
		constructor(...e) {
			super(...e), this.definition = t;
		}
		static getConfigElement() {
			return Ht(t);
		}
		static getStubConfig(e) {
			return bt(t.type, Qe(e, t.domains));
		}
	};
}
var Pn = class extends D {
	constructor(...e) {
		super(...e), this.definition = ht.device, this.error = "", this.registryRequest = 0, this.history = /* @__PURE__ */ new Map(), this.historyKey = "";
	}
	static {
		this.styles = Be;
	}
	setConfig(e) {
		this.config = H(e, this.definition.type);
	}
	set hass(e) {
		this._hass = e, this.loadRegistry(), this.requestUpdate();
	}
	get hass() {
		return this._hass;
	}
	connectedCallback() {
		super.connectedCallback(), this.loadRegistry();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.clearTapTimer(), this.clearHistoryTimer();
	}
	getCardSize() {
		return this.definition.kind === "device" ? 3 : 2;
	}
	getGridOptions() {
		return Ut(this.definition.kind, this.config);
	}
	updated(e) {
		super.updated(e), this.scheduleHistory();
	}
	render() {
		let e = this.config;
		if (!e?.entity) return x`<ha-card><div class="card"><div class="empty">${k(this.hass, "empty.select_entity")}</div></div></ha-card>`;
		let t = M(this.hass, e.entity);
		if (!t) return x`<ha-card><div class="card"><div class="empty">${k(this.hass, "empty.entity_unavailable", { entity: e.entity })}</div></div></ha-card>`;
		let n = Zt(this.registryIndex, t.entityId), r = t.state === "on" || t.state === "open" || t.domain === "scene", i = [
			"card",
			e.layout === "compact" ? "compact" : "",
			e.layout === "horizontal" ? "horizontal" : "",
			e.content_layout === "vertical" || e.vertical ? "vertical" : "",
			e.appearance,
			t.domain === "light" ? "light" : "",
			n ? "pro" : "",
			e.fill_container ? "fill" : ""
		].filter(Boolean).join(" ");
		return x`
      <ha-card .header=${e.title || C} .theme=${e.theme || C}>
        <div
          class=${i}
          @click=${(e) => this.onSurfaceClick(e, t)}
          @dblclick=${(e) => this.onSurfaceDoubleClick(e, t)}
          @contextmenu=${(e) => this.onSurfaceHold(e, t)}
        >
          ${this.renderHeader(e, t, r)}
          <div class="body">
            ${this.renderExperienceSummary(e, t)}
            ${this.renderChips(t, n)}
            ${e.show_controls ? this.renderControls(t) : C}
            ${this.renderHistoryBlock(e, t)}
            ${this.renderExperienceTiles(e, t)}
          </div>
          ${this.error ? x`<div class="error" role="status">${this.error}</div>` : C}
        </div>
      </ha-card>
    `;
	}
	renderHeader(e, t, n) {
		let r = e.name || (e.primary_info === "state" ? this.stateText(e, t) : t.name), i = this.subtitleText(e, t);
		return x`
      <div class="header">
        ${e.show_icon && e.icon_type !== "none" ? x`<button
              class=${`icon ${e.icon_shape} ${n && e.state_color ? "active" : ""}`}
              style=${Wt(e)}
              aria-label=${k(this.hass, "a11y.more_info")}
              @click=${(e) => this.onIconClick(e, t)}
              @dblclick=${(e) => this.onIconDoubleClick(e, t)}
              @contextmenu=${(e) => this.onIconHold(e, t)}
            >
              ${this.renderIcon(e, t)}
            </button>` : C}
        <div class="heading">
          ${e.show_name ? x`<div class="title">${r}</div>` : C}
          ${i ? x`<div class="subtitle">${i}</div>` : C}
        </div>
        ${e.show_state && !e.hide_state ? x`<div class="state">${this.stateText(e, t)}</div>` : C}
      </div>
    `;
	}
	renderIcon(e, t) {
		let n = typeof t.attributes.entity_picture == "string" ? t.attributes.entity_picture : "";
		return (e.icon_type === "entity-picture" || e.show_entity_picture) && n ? x`<img class="entity-picture" alt="" src=${n} />` : x`<ha-icon .icon=${e.icon || t.icon}></ha-icon>`;
	}
	subtitleText(e, t) {
		switch (e.secondary_info) {
			case "entity-id": return t.entityId;
			case "last-changed": return Ge(this.hass, t.lastChanged);
			case "area": return rn(this.registryIndex, t.entityId) ?? N(t, this.hass);
			case "none": return "";
			default: return N(t, this.hass);
		}
	}
	stateText(e, t) {
		return (e.state_content?.length ? e.state_content : ["state"]).map((e) => Bn(e, t, this.hass)).filter(Boolean).join(" · ") || N(t, this.hass);
	}
	renderChips(e, t) {
		let n = [x`<span class="chip">${k(this.hass, this.definition.labelKey)}</span>`, x`<span class="chip">${e.available ? We(this.hass, e.domain) : k(this.hass, "state.unavailable")}</span>`];
		if (t && n.push(x`<span class="chip brand">${k(this.hass, "chip.pro")}</span>`), e.readOnly && n.push(x`<span class="chip">${k(this.hass, "chip.read_only")}</span>`), this.definition.kind === "device") {
			let t = nn(this.registryIndex, e.entityId);
			t && n.push(x`<span class="chip model">${t}</span>`);
			let r = rn(this.registryIndex, e.entityId);
			r && n.push(x`<span class="chip area"><ha-icon .icon=${"mdi:map-marker-outline"}></ha-icon>${r}</span>`);
		}
		return x`<div class="chips">${n}</div>`;
	}
	renderExperienceSummary(e, t) {
		if (this.definition.kind === "health") {
			let n = [t, ...this.relatedEntities(e, t)].filter((e) => !e.available).length;
			return x`<div class="subtitle">${n ? k(this.hass, "summary.health.issue", { count: n }) : k(this.hass, "summary.health.ok")}</div>`;
		}
		if (this.definition.kind === "room") {
			let n = [t, ...this.relatedEntities(e, t)].filter((e) => e.domain === "light"), r = n.filter((e) => e.state === "on").length;
			return x`<div class="subtitle">${k(this.hass, "summary.room.layers", {
				active: r,
				total: n.length || 1
			})}</div>`;
		}
		return this.definition.kind === "channel" ? x`<div class="subtitle">${k(this.hass, "summary.channel")}</div>` : this.definition.kind === "strip" ? x`<div class="subtitle">${k(this.hass, "summary.strip")}</div>` : this.definition.kind === "scene" ? x`<div class="subtitle">${k(this.hass, "summary.scene")}</div>` : this.definition.kind === "panel" ? x`<div class="subtitle">${k(this.hass, "summary.panel")}</div>` : x``;
	}
	renderControls(e) {
		if (!e.available || e.readOnly) return x``;
		let t = e.entityId;
		switch (e.domain) {
			case "light": return x`<div class="controls">${this.renderToggleControl(e)}${this.renderLightControls(e)}</div>`;
			case "switch": return x`<div class="controls">${this.renderToggleControl(e)}</div>`;
			case "fan": return x`<div class="controls">
          ${this.renderToggleControl(e)}
          ${On({
				min: 0,
				max: 100,
				step: 1,
				value: Number(e.attributes.percentage ?? 0),
				label: k(this.hass, "a11y.percentage_of", { entity: e.name }),
				onChange: (e, n) => void this.run(n, t, "percentage", e)
			})}
        </div>`;
			case "button": return x`<div class="controls">${An({
				label: k(this.hass, "action.press"),
				onClick: (e) => void this.run(e, t, "press")
			})}</div>`;
			case "scene": return x`<div class="controls">${An({
				label: k(this.hass, "action.activate"),
				onClick: (e) => void this.run(e, t, "scene")
			})}</div>`;
			case "select": return x`<div class="controls">${this.renderOptionSelect(k(this.hass, "control.option"), e, "option", F(e.attributes, "options"), e.state)}</div>`;
			case "number": return this.renderNumber(e);
			default: return x``;
		}
	}
	renderToggleControl(e) {
		return Dn({
			checked: e.state === "on",
			label: k(this.hass, "a11y.toggle_entity", { entity: e.name }),
			onLabel: k(this.hass, "action.turn_on"),
			offLabel: k(this.hass, "action.turn_off"),
			onChange: (t, n) => void this.run(n, e.entityId, t ? "turn_on" : "turn_off")
		});
	}
	renderLightControls(e) {
		let t = P(e.attributes, "brightness"), n = e.state === "on" && t !== void 0 ? Math.round(t / 255 * 100) : 0, r = F(e.attributes, "effect_list");
		return x`
      ${Ln(e) ? On({
			min: 0,
			max: 100,
			step: 1,
			value: n,
			label: k(this.hass, "a11y.brightness_of", { entity: e.name }),
			onChange: (t, n) => void this.run(n, e.entityId, t <= 0 ? "turn_off" : "brightness", t)
		}) : C}
      ${this.renderOptionSelect(k(this.hass, "control.effect"), e, "effect", r, typeof e.attributes.effect == "string" ? e.attributes.effect : "")}
    `;
	}
	renderOptionSelect(e, t, n, r, i) {
		return kn({
			hass: this.hass,
			label: e,
			options: r,
			value: r.includes(i) ? i : r[0],
			onChange: (e, r) => void this.run(r, t.entityId, n, e)
		});
	}
	renderNumber(e) {
		let t = P(e.attributes, "min") ?? 0, n = P(e.attributes, "max") ?? 100, r = P(e.attributes, "step") ?? 1, i = Number(e.state);
		return x`<div class="controls">
      ${On({
			min: t,
			max: n,
			step: r,
			value: Number.isFinite(i) ? i : t,
			label: k(this.hass, "a11y.value_of", { entity: e.name }),
			onChange: (t, n) => void this.run(n, e.entityId, "number", t)
		})}
      <span class="value">${N(e, this.hass)}</span>
    </div>`;
	}
	renderExperienceTiles(e, t) {
		let n = this.relatedEntities(e, t);
		return n.length ? x`<div class="tiles">${n.map((t) => this.renderTile(e, t))}</div>` : this.renderEmptyExperience(e, t);
	}
	renderTile(e, t) {
		let n = this.definition.kind === "health", r = $t(this.registryIndex, t.entityId), i = At(t, this.hass), a = e.show_history ? this.history.get(t.entityId) : void 0;
		return x`
      <div
        class=${`tile ${t.available ? "" : "unavailable"} ${t.readOnly ? "readonly" : ""}`}
        role="button"
        tabindex="0"
        aria-label=${k(this.hass, "a11y.open_entity", { entity: `${t.name} ${i}` })}
        @click=${(e) => this.onTileActivate(e, t)}
        @keydown=${(e) => this.onTileKey(e, t)}
      >
        <div class="tile-head">
          ${n ? x`<span class=${`dot ${zn(t)}`} aria-hidden="true"></span>` : C}
          <strong>${n ? Et(this.hass, t) : Dt(this.hass, t)}</strong>
          ${r ? x`<span class="tag">${k(this.hass, `category.${r}`)}</span>` : C}
        </div>
        <span class="tile-state">${i}</span>
        ${a ? this.renderHistory(a, t.unit) : C}
        ${!n && !t.readOnly && t.available ? this.renderControls(t) : C}
      </div>
    `;
	}
	renderHistoryBlock(e, t) {
		if (!e.show_history) return x``;
		let n = this.history.get(t.entityId);
		return n ? x`<div class="history">${this.renderHistory(n, t.unit)}</div>` : x``;
	}
	renderHistory(e, t) {
		let n = k(this.hass, "history.range", { range: wn(e, t) });
		return x`${Sn(e, n)}<span class="range">${n}</span>`;
	}
	renderEmptyExperience(e, t) {
		return this.definition.kind === "light" ? x`` : x`<div class="empty-line">${this.definition.kind === "health" ? k(this.hass, "summary.health.empty") : this.definition.kind === "scene" || this.definition.kind === "panel" ? k(this.hass, "summary.scene.empty") : this.definition.kind === "strip" ? k(this.hass, "summary.strip.empty") : k(this.hass, "summary.device.empty")}${Zt(this.registryIndex, t.entityId) ? "" : ` · ${k(this.hass, "summary.yeelight_pro_hint")}`}</div>`;
	}
	relatedEntities(e, t) {
		let n = this.definition.kind, r = e.entities ?? [], i = this.autoRelatedEntityIds(t);
		return [...r, ...i].map((e) => M(this.hass, typeof e == "string" ? e : e.entity)).filter((e) => !!(e && e.entityId !== t?.entityId)).filter((e) => Ot(n, e)).filter(Fn).filter((t) => n !== "device" || e.show_diagnostics || this.entityCategory(t) !== "diagnostic").sort((e, t) => J(this.entityCategory(e)) - J(this.entityCategory(t)) || kt(n, e) - kt(n, t) || e.name.localeCompare(t.name)).slice(0, In(n));
	}
	entityCategory(e) {
		return $t(this.registryIndex, e.entityId);
	}
	autoRelatedEntityIds(e) {
		if (this.definition.kind === "light") return [];
		let t = Qt(this.registryIndex, e?.entityId);
		return an(this.registryIndex, t, { proOnly: this.definition.kind !== "device" }).filter((t) => t !== e?.entityId && !en(this.registryIndex, t));
	}
	loadRegistry() {
		let e = this._hass;
		if (!this.isConnected || !e) return;
		let t = ++this.registryRequest;
		Xt(e).then((e) => {
			t === this.registryRequest && this.isConnected && (this.registryIndex = e, this.requestUpdate());
		});
	}
	scheduleHistory() {
		let e = this.historyEntityIds(), t = e.length && this._hass?.callWS ? e.join("|") : "";
		t !== this.historyKey && (this.historyKey = t, this.clearHistoryTimer(), t && (this.refreshHistory(e), this.historyTimer = window.setTimeout(() => void this.refreshHistory(e), jn)));
	}
	async refreshHistory(e) {
		let t = e.join("|"), n = await vn(this._hass, e);
		!this.isConnected || t !== this.historyKey || (this.history = n, this.requestUpdate());
	}
	historyEntityIds() {
		let e = this.config;
		if (!e?.show_history || !e.entity) return [];
		let t = M(this.hass, e.entity);
		return [t, ...this.relatedEntities(e, t)].filter((e) => !!(e && Rn(e))).map((e) => e.entityId);
	}
	async run(e, t, n, r) {
		e.stopPropagation(), this.error = "";
		try {
			await st(this.hass, t, n, r);
		} catch (e) {
			this.error = e instanceof Error ? e.message : String(e);
		}
	}
	onTileActivate(e, t) {
		Y(e, e.currentTarget) || (e.stopPropagation(), at(this, t.entityId));
	}
	onTileKey(e, t) {
		e.key !== "Enter" && e.key !== " " || (e.preventDefault(), e.stopPropagation(), at(this, t.entityId));
	}
	async onIconClick(e, t) {
		e.stopPropagation(), this.clearTapTimer(), this.error = "";
		try {
			await ot(this, this.hass, this.config, t, "icon_tap");
		} catch (e) {
			this.error = e instanceof Error ? e.message : String(e);
		}
	}
	onIconDoubleClick(e, t) {
		e.stopPropagation(), e.preventDefault(), this.clearTapTimer(), this.runIconAction(t, "icon_double_tap");
	}
	onIconHold(e, t) {
		e.stopPropagation(), e.preventDefault(), this.clearTapTimer(), this.runIconAction(t, "icon_hold");
	}
	async onSurfaceClick(e, t) {
		Y(e) || (this.clearTapTimer(), this.tapTimer = window.setTimeout(() => {
			this.runAction(t, "tap");
		}, 220));
	}
	onSurfaceDoubleClick(e, t) {
		Y(e) || (e.preventDefault(), this.clearTapTimer(), this.runAction(t, "double_tap"));
	}
	onSurfaceHold(e, t) {
		Y(e) || (e.preventDefault(), this.clearTapTimer(), this.runAction(t, "hold"));
	}
	async runAction(e, t) {
		try {
			await ot(this, this.hass, this.config, e, t);
		} catch (e) {
			this.error = e instanceof Error ? e.message : String(e);
		}
	}
	async runIconAction(e, t) {
		this.error = "";
		try {
			await ot(this, this.hass, this.config, e, t);
		} catch (e) {
			this.error = e instanceof Error ? e.message : String(e);
		}
	}
	clearTapTimer() {
		this.tapTimer !== void 0 && (window.clearTimeout(this.tapTimer), this.tapTimer = void 0);
	}
	clearHistoryTimer() {
		this.historyTimer !== void 0 && (window.clearTimeout(this.historyTimer), this.historyTimer = void 0);
	}
};
function Fn(e, t, n) {
	return n.findIndex((t) => t.entityId === e.entityId) === t;
}
function In(e) {
	return e === "device" ? 8 : e === "health" ? 4 : 5;
}
function Ln(e) {
	if (P(e.attributes, "brightness") !== void 0) return !0;
	let t = F(e.attributes, "supported_color_modes");
	return t.length > 0 && t.some((e) => Mn.has(e));
}
function Rn(e) {
	return e.domain === "sensor" && e.available && (e.stateClass !== void 0 || Number.isFinite(Number(e.state)));
}
function zn(e) {
	return e.available ? e.domain === "binary_sensor" ? e.state === "on" ? "good" : "warn" : e.domain === "update" ? e.state === "on" ? "warn" : "good" : e.state === "unknown" ? "warn" : "" : "danger";
}
function Bn(e, t, n) {
	switch (e) {
		case "state": return N(t, n);
		case "last-changed": return Ge(n, t.lastChanged);
		case "last-updated": return Ge(n, t.lastUpdated);
		case "brightness": {
			let e = P(t.attributes, "brightness");
			return e === void 0 ? "" : `${Math.round(e / 255 * 100)}%`;
		}
		case "color-temp": {
			let e = P(t.attributes, "color_temp_kelvin"), n = P(t.attributes, "color_temp");
			return e ? `${Math.round(e)} K` : n ? `${Math.round(n)} mired` : "";
		}
		case "effect": {
			let e = t.attributes.effect;
			return typeof e == "string" && e && e.toLowerCase() !== "none" ? e : "";
		}
		default: return "";
	}
}
//#endregion
//#region src/editor.ts
var Vn = class extends D {
	static {
		this.styles = o`
    :host{display:block}.editor{display:grid;gap:12px;color:var(--primary-text-color)}.title{display:flex;align-items:center;gap:10px;min-width:0;font-size:16px;font-weight:500;line-height:1.3}.title ha-icon{color:var(--primary-color);--mdc-icon-size:22px}.hint,.native-loading{color:var(--secondary-text-color);font-size:13px;line-height:1.5}ha-form{display:block}
  `;
	}
	connectedCallback() {
		super.connectedCallback(), Gn();
	}
	set hass(e) {
		this._hass = e, this.requestUpdate();
	}
	setConfig(e) {
		this.config = H(e, this.cardType);
	}
	render() {
		let e = this.config, t = gt(e?.type ?? this.cardType);
		if (!t) return x`<div class="editor"><div class="native-loading">${k(this._hass, "editor.loading_native")}</div></div>`;
		let n = e ?? H({ type: t.type }, t.type);
		return x`
      <div class="editor">
        <div class="title">
          <ha-icon .icon=${t.icon}></ha-icon>
          <span>${k(this._hass, t.nameKey)}</span>
        </div>
        <div class="hint">${k(this._hass, "editor.primary_helper")}</div>
        ${this.renderNativeForm(n, t)}
      </div>
    `;
	}
	renderNativeForm(e, t) {
		let n = [
			{
				name: "entity",
				selector: { entity: { domain: t.domains } }
			},
			{
				name: "name",
				selector: { entity_name: {} },
				context: { entity: "entity" }
			},
			{
				type: "grid",
				name: "",
				schema: [
					{
						name: "title",
						selector: { text: {} }
					},
					{
						name: "theme",
						selector: { theme: {} }
					},
					{
						name: "columns",
						selector: { number: {
							min: 1,
							mode: "box"
						} }
					}
				]
			},
			{
				name: "entities",
				selector: { entity: {
					domain: t.domains,
					multiple: !0
				} }
			},
			{
				type: "grid",
				name: "",
				schema: [
					{
						name: "icon",
						selector: { icon: {} },
						context: { icon_entity: "entity" }
					},
					{
						name: "icon_height",
						selector: { text: { suffix: "px" } }
					},
					{
						name: "color",
						selector: { ui_color: {} }
					},
					$(this._hass, "icon_shape", [
						"circle",
						"square",
						"rounded"
					])
				]
			},
			{
				type: "grid",
				name: "",
				schema: [
					$(this._hass, "layout", [
						"default",
						"compact",
						"horizontal"
					]),
					$(this._hass, "content_layout", ["horizontal", "vertical"]),
					Z("vertical"),
					Z("fill_container")
				]
			},
			{
				type: "grid",
				name: "",
				schema: [
					$(this._hass, "primary_info", ["name", "state"]),
					$(this._hass, "secondary_info", [
						"state",
						"entity-id",
						"last-changed",
						"area",
						"none"
					]),
					Un(this._hass, "state_content", [
						"state",
						"last-changed",
						"last-updated",
						"brightness",
						"color-temp",
						"effect"
					])
				]
			},
			{
				type: "grid",
				name: "",
				schema: [
					$(this._hass, "icon_type", [
						"icon",
						"entity-picture",
						"none"
					]),
					Z("show_entity_picture"),
					Z("show_name"),
					Z("show_icon"),
					Z("show_state"),
					Z("hide_state")
				]
			},
			{
				type: "grid",
				name: "",
				schema: [
					Z("show_controls"),
					Z("state_color"),
					$(this._hass, "appearance", [
						"default",
						"filled",
						"tonal",
						"plain"
					]),
					Z("show_history"),
					Z("show_diagnostics")
				]
			},
			Q("tap_action", "more-info"),
			Q("icon_tap_action", "more-info"),
			Q("hold_action", "none"),
			Q("icon_hold_action", "none"),
			Q("double_tap_action", "none"),
			Q("icon_double_tap_action", "none")
		];
		return this.renderHaForm(Hn(e, /* @__PURE__ */ "entity.entities.title.name.icon.icon_height.color.theme.columns.icon_shape.layout.content_layout.vertical.fill_container.primary_info.secondary_info.state_content.icon_type.show_entity_picture.show_name.show_icon.show_state.hide_state.show_controls.show_history.show_diagnostics.state_color.appearance.tap_action.icon_tap_action.hold_action.icon_hold_action.double_tap_action.icon_double_tap_action".split(".")), n, (e) => this.patchConfig(Wn(e.detail.value)), (e) => k(this._hass, `editor.${e.name}`), (e) => e.name === "entity" ? k(this._hass, "editor.entity_helper") : e.name === "entities" ? k(this._hass, "editor.entities_helper") : e.name === "name" ? k(this._hass, "editor.name_helper") : e.name === "show_history" ? k(this._hass, "editor.show_history_helper") : e.name === "show_diagnostics" ? k(this._hass, "editor.show_diagnostics_helper") : "");
	}
	renderHaForm(e, t, n, r, i = () => "") {
		return customElements.get("ha-form") ? x`<ha-form .hass=${this._hass} .data=${e} .schema=${t} .computeLabel=${r} .computeHelper=${i} @value-changed=${n}></ha-form>` : x`<div class="native-loading">${k(this._hass, "editor.loading_native")}</div>`;
	}
	patchConfig(e) {
		let t = {
			...this.config,
			type: this.config?.type ?? this.cardType,
			...e
		};
		this.config = H(t, this.cardType), this.dispatchEvent(new CustomEvent("config-changed", {
			detail: { config: this.config },
			bubbles: !0,
			composed: !0
		}));
	}
};
function Hn(e, t) {
	return Object.fromEntries(t.map((t) => [t, e[t]]).filter(([, e]) => e !== void 0));
}
function Z(e) {
	return {
		name: e,
		selector: { boolean: {} }
	};
}
function Q(e, t) {
	return {
		name: e,
		selector: { ui_action: {
			actions: [
				"more-info",
				"toggle",
				"call-service",
				"perform-action",
				"navigate",
				"url",
				"none"
			],
			default_action: t
		} }
	};
}
function $(e, t, n) {
	return {
		name: t,
		selector: { select: {
			mode: "dropdown",
			options: n.map((t) => ({
				value: t,
				label: k(e, `option.${t}`)
			}))
		} }
	};
}
function Un(e, t, n) {
	return {
		name: t,
		selector: { select: {
			multiple: !0,
			mode: "dropdown",
			options: n.map((t) => ({
				value: t,
				label: k(e, `option.${t}`)
			}))
		} }
	};
}
function Wn(e) {
	return Object.fromEntries(Object.entries(e).map(([e, t]) => [e, t === "" ? void 0 : t]));
}
function Gn() {
	customElements.get("ha-form") || customElements.get("hui-tile-card")?.getConfigElement?.();
}
//#endregion
//#region src/index.ts
var Kn = "https://github.com/Yeelight/ha_yeelight_cards";
qn();
function qn() {
	customElements.get("ha-yeelight-card-editor") || customElements.define(Bt, Vn), customElements.get("yeelight-card-editor") || customElements.define(Vt, class extends Vn {});
	for (let e of B) customElements.get(e.tag) || customElements.define(e.tag, Nn(e.kind)), Jn(e);
	Yn(), console.info("%c YEELIGHT CARDS %c Card Pack ", "color:white;background:#111;padding:2px 4px;border-radius:4px 0 0 4px", "color:white;background:#1976d2;padding:2px 4px;border-radius:0 4px 4px 0");
}
function Jn(e) {
	let t = customElements.get(e.tag);
	t && Object.defineProperties(t, {
		getConfigElement: {
			configurable: !0,
			value: () => Ht(e)
		},
		getStubConfig: {
			configurable: !0,
			value: (t) => bt(e.type, Qe(t, e.domains))
		}
	});
}
function Yn() {
	let e = window.customCards ?? (window.customCards = []), t = new Set(B.map((e) => e.tag));
	for (let n = e.length - 1; n >= 0; --n) {
		let r = e[n];
		typeof r?.type == "string" && t.has(r.type) && e.splice(n, 1);
	}
	for (let t of B) e.push({
		type: t.tag,
		name: t.name,
		description: t.description,
		preview: !0,
		documentationURL: Kn,
		getStubConfig: (e) => bt(t.type, Qe(e, t.domains)),
		getConfigElement: () => Ht(t),
		getEntitySuggestion: (e, n) => Xn(e, n, t)
	});
}
function Xn(e, t, n) {
	return !e?.states?.[t] || !n.domains.includes(j(t)) || !Zn(e, t, n) ? null : {
		label: n.label,
		config: {
			type: n.type,
			entity: t
		}
	};
}
function Zn(e, t, n) {
	let r = j(t);
	return $e(e.states[t]) ? !0 : n.semantic === "light" ? r === "light" : n.semantic === "scene" ? [
		"scene",
		"button",
		"select"
	].includes(r) : n.semantic === "strip" ? r === "light" && /strip|led|rgb|color|gradient|灯带|彩光/i.test(t + " " + String(e.states[t].attributes?.friendly_name ?? "")) : n.semantic === "health" ? /lan|firmware|gateway|cloud|online|update|固件|网关|在线|局域网/i.test(t + " " + String(e.states[t].attributes?.friendly_name ?? "")) : !1;
}
//#endregion
export { B as CARD_DEFINITIONS };
