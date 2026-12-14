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
})(e) : e, { is: l, defineProperty: u, getOwnPropertyDescriptor: ee, getOwnPropertyNames: te, getOwnPropertySymbols: ne, getPrototypeOf: re } = Object, ie = globalThis, ae = ie.trustedTypes, oe = ae ? ae.emptyScript : "", se = ie.reactiveElementPolyfillSupport, d = (e, t) => e, ce = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? oe : null;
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
}, le = (e, t) => !l(e, t), ue = {
	attribute: !0,
	type: String,
	converter: ce,
	reflect: !1,
	useDefault: !1,
	hasChanged: le
};
Symbol.metadata ??= Symbol("metadata"), ie.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var f = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = ue) {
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
		return this.elementProperties.get(e) ?? ue;
	}
	static _$Ei() {
		if (this.hasOwnProperty(d("elementProperties"))) return;
		let e = re(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(d("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(d("properties"))) {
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
			let i = (n.converter?.toAttribute === void 0 ? ce : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? ce : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? le)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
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
f.elementStyles = [], f.shadowRootOptions = { mode: "open" }, f[d("elementProperties")] = /* @__PURE__ */ new Map(), f[d("finalized")] = /* @__PURE__ */ new Map(), se?.({ ReactiveElement: f }), (ie.reactiveElementVersions ??= []).push("2.1.2");
//#endregion
//#region node_modules/lit-html/lit-html.js
var de = globalThis, fe = (e) => e, pe = de.trustedTypes, me = pe ? pe.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, he = "$lit$", p = `lit$${Math.random().toFixed(9).slice(2)}$`, ge = "?" + p, _e = `<${ge}>`, m = document, h = () => m.createComment(""), g = (e) => e === null || typeof e != "object" && typeof e != "function", ve = Array.isArray, ye = (e) => ve(e) || typeof e?.[Symbol.iterator] == "function", be = "[ 	\n\f\r]", _ = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, xe = /-->/g, Se = />/g, v = RegExp(`>|${be}(?:([^\\s"'>=/]+)(${be}*=${be}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), Ce = /'/g, we = /"/g, Te = /^(?:script|style|textarea|title)$/i, Ee = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), y = Ee(1), De = Ee(2), b = Symbol.for("lit-noChange"), x = Symbol.for("lit-nothing"), Oe = /* @__PURE__ */ new WeakMap(), S = m.createTreeWalker(m, 129);
function ke(e, t) {
	if (!ve(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return me === void 0 ? t : me.createHTML(t);
}
var Ae = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = _;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === _ ? c[1] === "!--" ? o = xe : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = v) : (Te.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = v) : o = Se : o === v ? c[0] === ">" ? (o = i ?? _, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? v : c[3] === "\"" ? we : Ce) : o === we || o === Ce ? o = v : o === xe || o === Se ? o = _ : (o = v, i = void 0);
		let ee = o === v && e[t + 1].startsWith("/>") ? " " : "";
		a += o === _ ? n + _e : l >= 0 ? (r.push(s), n.slice(0, l) + he + n.slice(l) + p + ee) : n + p + (l === -2 ? t : ee);
	}
	return [ke(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, je = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = Ae(t, n);
		if (this.el = e.createElement(l, r), S.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = S.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(he)) {
					let t = u[o++], n = i.getAttribute(e).split(p), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? Fe : r[1] === "?" ? Ie : r[1] === "@" ? Le : Pe
					}), i.removeAttribute(e);
				} else e.startsWith(p) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (Te.test(i.tagName)) {
					let e = i.textContent.split(p), t = e.length - 1;
					if (t > 0) {
						i.textContent = pe ? pe.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], h()), S.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], h());
					}
				}
			} else if (i.nodeType === 8) if (i.data === ge) c.push({
				type: 2,
				index: a
			});
			else {
				let e = -1;
				for (; (e = i.data.indexOf(p, e + 1)) !== -1;) c.push({
					type: 7,
					index: a
				}), e += p.length - 1;
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = m.createElement("template");
		return n.innerHTML = e, n;
	}
};
function C(e, t, n = e, r) {
	if (t === b) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = g(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = C(e, i._$AS(e, t.values), i, r)), t;
}
var Me = class {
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
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? m).importNode(t, !0);
		S.currentNode = r;
		let i = S.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new Ne(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new Re(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = S.nextNode(), a++);
		}
		return S.currentNode = m, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, Ne = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = x, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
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
		e = C(this, e, t), g(e) ? e === x || e == null || e === "" ? (this._$AH !== x && this._$AR(), this._$AH = x) : e !== this._$AH && e !== b && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? ye(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== x && g(this._$AH) ? this._$AA.nextSibling.data = e : this.T(m.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = je.createElement(ke(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new Me(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = Oe.get(e.strings);
		return t === void 0 && Oe.set(e.strings, t = new je(e)), t;
	}
	k(t) {
		ve(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(h()), this.O(h()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = fe(e).nextSibling;
			fe(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, Pe = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = x, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = x;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = C(this, e, t, 0), a = !g(e) || e !== this._$AH && e !== b, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = C(this, r[n + o], t, o), s === b && (s = this._$AH[o]), a ||= !g(s) || s !== this._$AH[o], s === x ? e = x : e !== x && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === x ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, Fe = class extends Pe {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === x ? void 0 : e;
	}
}, Ie = class extends Pe {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== x);
	}
}, Le = class extends Pe {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = C(this, e, t, 0) ?? x) === b) return;
		let n = this._$AH, r = e === x && n !== x || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== x && (n === x || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, Re = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		C(this, e);
	}
}, ze = de.litHtmlPolyfillSupport;
ze?.(je, Ne), (de.litHtmlVersions ??= []).push("3.3.3");
var Be = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new Ne(t.insertBefore(h(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, Ve = globalThis, w = class extends f {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Be(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return b;
	}
};
w._$litElement$ = !0, w.finalized = !0, Ve.litElementHydrateSupport?.({ LitElement: w });
var He = Ve.litElementPolyfillSupport;
He?.({ LitElement: w }), (Ve.litElementVersions ??= []).push("4.2.2");
//#endregion
//#region src/styles.ts
var Ue = o`
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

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
    --yc-radius: var(--ha-card-border-radius, 12px);
    --yc-shadow: var(--yl-card-shadow, none);
    --yc-control-active: var(--yl-control-active-color, var(--yc-accent));
    --yc-control-idle: var(--yl-control-idle-color, color-mix(in srgb, var(--yc-muted) 55%, transparent));
    --yc-ink: var(--primary-color, #c87e00);
    --yc-focus-ring: 0 0 0 2px var(--yc-surface), 0 0 0 4px var(--yc-accent);

    /* 映射到 HA 原生控件 token */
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

    display: block;
    border-radius: var(--yc-radius);
    background: var(--yc-surface);
    box-shadow: var(--yc-shadow);
    color: var(--yc-text);
    transition: box-shadow 180ms ease, border-color 180ms ease;
  }

  ha-card.fill {
    height: 100%;
  }

  .card {
    position: relative;
    z-index: 0;
    display: grid;
    gap: 12px;
    min-width: 0;
    padding: 16px;
    border-radius: inherit;
  }

  .card:focus-visible {
    outline: 2px solid var(--yc-ink);
    outline-offset: -2px;
  }

  .card.compact {
    gap: 10px;
    padding: 12px;
  }

  .card.fill {
    min-height: 100%;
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

  /* Yeelight Pro 品牌光晕放到独立伪元素，不覆写 filled 渐变，也不污染 plain 外观 */
  .card.pro:not(.plain)::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    pointer-events: none;
    z-index: -1;
    background: radial-gradient(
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
    max-width: 180px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .body {
    display: grid;
    gap: 10px;
    min-width: 0;
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    min-width: 0;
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

  .controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .tiles {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 168px), 1fr));
    gap: 8px;
    min-width: 0;
  }

  .tiles.fixed-columns {
    grid-template-columns: repeat(var(--yc-columns, 2), minmax(0, 1fr));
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
    min-width: 0;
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
    min-width: 0;
    max-width: 100%;
  }

  input[type="color"].control-color {
    width: 44px;
    height: 44px;
    min-width: 44px;
    padding: 4px;
    border: 1px solid var(--yc-border);
    border-radius: 12px;
    background: var(--yc-surface-soft);
    cursor: pointer;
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
  select:hover,
  input[type="color"].control-color:hover {
    border-color: var(--yc-ink);
  }

  .icon:focus-visible,
  .tile:focus-visible,
  button.text:focus-visible,
  select:focus-visible,
  input[type="range"]:focus-visible,
  input[type="color"]:focus-visible {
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
    min-width: 0;
    max-width: 100%;
  }

  input[type="range"] {
    flex: 1 1 150px;
    min-width: 0;
    max-width: 100%;
    accent-color: var(--yc-ink);
  }

  .tile {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-content: start;
    gap: 6px;
    min-width: 0;
    max-width: 100%;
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
    opacity: 0.68;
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

  .tile-role,
  .tag {
    flex: 0 0 auto;
    padding: 0 6px;
    border-radius: 999px;
    font-size: 11px;
    line-height: 16px;
  }

  .tile-role {
    border: 1px solid var(--yc-border);
    color: var(--yc-muted);
    max-width: 45%;
  }

  .tag {
    background: color-mix(in srgb, var(--yc-muted) 16%, transparent);
    color: var(--yc-muted);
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
    .tiles,
    .tiles.fixed-columns {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
    }

    .control-select-fallback,
    input[type="range"],
    ha-control-slider.control-slider,
    ha-selector.control-select,
    .tile,
    select {
      min-width: 0;
      width: 100%;
      max-width: 100%;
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
`, We = {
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
	"a11y.color_temp_of": "{entity} 色温",
	"a11y.color_of": "{entity} 颜色",
	"action.confirm_default": "确定要执行此操作吗？",
	"control.color_temp": "色温",
	"control.color": "颜色",
	"control.select_placeholder": "请选择",
	"error.not_connected": "Home Assistant 未连接。",
	"error.entity_unavailable": "实体当前不可用或为只读，无法执行写操作。",
	"error.unsupported_action": "不支持的操作：{action}",
	"error.action_not_allowed": "{entity} 不支持此操作。",
	"error.toggle_unsupported": "{domain} 域不支持切换操作。",
	"error.call_service_config": "call-service 动作缺少有效配置。",
	"error.call_service_format": "call-service 动作需要 service: domain.service。",
	"error.perform_action_format": "perform-action 动作需要 perform_action: domain.service。",
	"error.invalid_url": "无效或不受支持的 URL 协议。",
	"error.invalid_value": "无效的数值。",
	"editor.appearance_group": "外观与布局",
	"option.none": "不显示"
}, T = {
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
	"a11y.color_temp_of": "{entity} color temperature",
	"a11y.color_of": "{entity} color",
	"action.confirm_default": "Are you sure?",
	"control.color_temp": "Color temperature",
	"control.color": "Color",
	"control.select_placeholder": "Select...",
	"error.not_connected": "Home Assistant is not connected.",
	"error.entity_unavailable": "Entity is not available for write actions.",
	"error.unsupported_action": "Unsupported action: {action}",
	"error.action_not_allowed": "{entity} cannot run this action.",
	"error.toggle_unsupported": "Toggle is not supported for {domain}.",
	"error.call_service_config": "call-service action requires configuration.",
	"error.call_service_format": "call-service action requires service: domain.service.",
	"error.perform_action_format": "perform-action requires perform_action: domain.service.",
	"error.invalid_url": "Invalid or unsupported URL protocol.",
	"error.invalid_value": "Invalid numeric value.",
	"editor.appearance_group": "Appearance & layout",
	"option.none": "None"
};
//#endregion
//#region src/i18n.ts
function E(e, t, n = {}) {
	return $e((Ye(e) === "zh" ? We : T)[t] ?? T[t] ?? t, n);
}
function Ge(e, t = Xe()) {
	return $e((Qe(t) ? We : T)[e] ?? T[e] ?? e);
}
function Ke(e, t) {
	let n = `state.${t}`;
	return Ze(n) ? E(e, n) : t;
}
function qe(e, t) {
	let n = `domain.${t}`;
	return Ze(n) ? E(e, n) : t;
}
function Je(e, t, n = Date.now()) {
	let r = t ? Date.parse(t) : NaN;
	if (!Number.isFinite(r)) return "";
	let i = Math.max(0, Math.floor((n - r) / 6e4));
	if (i < 1) return E(e, "time.just_now");
	if (i < 60) return E(e, "time.minutes_ago", { count: i });
	let a = Math.floor(i / 60);
	return a < 24 ? E(e, "time.hours_ago", { count: a }) : E(e, "time.days_ago", { count: Math.floor(a / 24) });
}
function D(e, t) {
	return `card.${e}.${t}`;
}
function Ye(e) {
	return Qe(e?.locale?.language ?? Xe()) ? "zh" : "en";
}
function Xe() {
	return typeof navigator < "u" && typeof navigator.language == "string" && navigator.language.trim() ? navigator.language : typeof document < "u" && typeof document.documentElement?.lang == "string" && document.documentElement.lang.trim() ? document.documentElement.lang : "en";
}
function Ze(e) {
	return e in T;
}
function Qe(e) {
	return !!(e && /^zh\b|^zh-/i.test(e));
}
function $e(e, t = {}) {
	return Object.entries(t).reduce((e, [t, n]) => e.replaceAll(`{${t}}`, String(n)), e);
}
//#endregion
//#region src/registry.ts
var et = new Set(["yeelight_pro", "lucore_gateway"]), tt = /* @__PURE__ */ new WeakMap(), nt = 600 * 1e3, rt = 15 * 1e3;
function it(e) {
	return e ? ft(e) || tt.get(yt(e))?.resolved : void 0;
}
function at(e) {
	if (!e) return Promise.resolve(j());
	let t = ft(e);
	if (t) return Promise.resolve(t);
	if (!e.callWS) return Promise.resolve(j());
	let n = yt(e), r = tt.get(n);
	if (r && r.expires > Date.now()) return r.promise;
	let i = {
		promise: Promise.resolve(j()),
		expires: Infinity
	};
	return i.promise = pt(e).then((e) => (i.resolved = e, i.expires = Date.now() + (e.status === "ready" ? nt : rt), e)).catch(() => {
		let e = j();
		return i.resolved = e, i.expires = Date.now() + rt, e;
	}), tt.set(n, i), i.promise;
}
function O(e, t) {
	return e?.status === "ready" && e.entitySources.get(t) === "yeelight_pro";
}
function ot(e, t) {
	return t && e?.status === "ready" ? e.entityDeviceIds.get(t) : void 0;
}
function st(e, t) {
	return t && e?.status === "ready" ? e.entityCategories.get(t) : void 0;
}
function ct(e, t) {
	return !!(t && e?.status === "ready" && e.hiddenEntities.has(t));
}
function k(e, t) {
	let n = ot(e, t);
	return n && e?.status === "ready" ? e.devices.get(n) : void 0;
}
function lt(e, t) {
	let n = k(e, t);
	return [n?.manufacturer, n?.model].filter((e) => typeof e == "string" && !!e.trim()).map((e) => e.trim()).join(" ") || void 0;
}
function ut(e, t) {
	if (!t || e?.status !== "ready") return;
	let n = e.entityAreaIds.get(t) ?? k(e, t)?.area_id;
	return (typeof n == "string" ? e.areas.get(n) : void 0) || void 0;
}
function dt(e, t, n = {}) {
	if (!t || e?.status !== "ready") return [];
	let r = n.proOnly !== !1;
	return Array.from(e.entityDeviceIds.entries()).filter(([n, i]) => i === t && (!r || O(e, n))).map(([e]) => e).sort((t, n) => A(e.entityCategories.get(t)) - A(e.entityCategories.get(n)) || t.localeCompare(n));
}
function A(e) {
	return e === "diagnostic" ? 2 : +(e === "config");
}
function ft(e) {
	if (!e.entities || typeof e.entities != "object") return;
	let t = Object.entries(e.entities);
	if (t.length) return mt(t.map(([e, t]) => ({
		entity_id: typeof t?.entity_id == "string" ? t.entity_id : e,
		platform: typeof t?.platform == "string" ? t.platform : null,
		device_id: typeof t?.device_id == "string" ? t.device_id : null,
		entity_category: typeof t?.entity_category == "string" ? t.entity_category : null,
		area_id: typeof t?.area_id == "string" ? t.area_id : null,
		hidden_by: typeof t?.hidden_by == "string" ? t.hidden_by : null,
		hidden: t?.hidden === !0
	})), e.devices && typeof e.devices == "object" ? Object.entries(e.devices).map(([e, t]) => ({
		...t,
		id: typeof t?.id == "string" ? t.id : e
	})) : [], e.areas && typeof e.areas == "object" ? Object.entries(e.areas).map(([e, t]) => ({
		area_id: typeof t?.area_id == "string" ? t.area_id : e,
		name: typeof t?.name == "string" ? t.name : ""
	})) : []);
}
async function pt(e) {
	let [t, n, r] = await Promise.all([
		ht(e),
		gt(e, "config/device_registry/list").catch(() => []),
		gt(e, "config/area_registry/list").catch(() => [])
	]);
	return mt(t, n, r);
}
function mt(e, t, n) {
	let r = new Set(t.filter(bt).map((e) => e.id).filter((e) => !!e)), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Set();
	for (let t of e) {
		let e = typeof t.entity_id == "string" ? t.entity_id : "";
		e && (typeof t.device_id == "string" && t.device_id && a.set(e, t.device_id), (t.entity_category === "config" || t.entity_category === "diagnostic") && o.set(e, t.entity_category), typeof t.area_id == "string" && t.area_id && s.set(e, t.area_id), (typeof t.hidden_by == "string" && t.hidden_by || t.hidden === !0) && c.add(e), i.set(e, St(t.platform) || typeof t.device_id == "string" && r.has(t.device_id) ? "yeelight_pro" : "other"));
	}
	return {
		status: "ready",
		entitySources: i,
		entityDeviceIds: a,
		entityCategories: o,
		entityAreaIds: s,
		hiddenEntities: c,
		devices: new Map(t.map((e) => [e.id ?? "", e])),
		areas: new Map(n.map((e) => [e.area_id ?? "", e.name ?? ""]))
	};
}
async function ht(e) {
	try {
		return vt(await e.callWS?.({ type: "config/entity_registry/list" }));
	} catch {
		return _t(await e.callWS?.({ type: "config/entity_registry/list_for_display" }));
	}
}
async function gt(e, t) {
	return vt(await e.callWS?.({ type: t }));
}
function _t(e) {
	if (Array.isArray(e)) return e;
	if (!e || typeof e != "object") return [];
	let t = e;
	if (!Array.isArray(t.entities)) return [];
	let n = t.entity_categories ?? {};
	return t.entities.filter((e) => !!(e && typeof e == "object")).map((e) => {
		let t = e.entity_category ?? (e.ec === void 0 ? void 0 : n[String(e.ec)] ?? (e.ec === 0 ? "config" : e.ec === 1 ? "diagnostic" : void 0));
		return {
			entity_id: typeof e.entity_id == "string" ? e.entity_id : typeof e.ei == "string" ? e.ei : void 0,
			platform: typeof e.platform == "string" ? e.platform : typeof e.pl == "string" ? e.pl : null,
			device_id: typeof e.device_id == "string" ? e.device_id : typeof e.di == "string" ? e.di : null,
			area_id: typeof e.area_id == "string" ? e.area_id : typeof e.ai == "string" ? e.ai : null,
			entity_category: typeof t == "string" ? t : null,
			hidden_by: typeof e.hidden_by == "string" ? e.hidden_by : null,
			hidden: e.hidden === !0 || e.hb === !0
		};
	});
}
function vt(e) {
	return Array.isArray(e) ? e : [];
}
function yt(e) {
	return e.connection ?? e;
}
function bt(e) {
	return xt(e.identifiers).some(([e]) => St(e));
}
function xt(e) {
	return Array.isArray(e) ? e.map((e) => {
		if (Array.isArray(e) && typeof e[0] == "string" && typeof e[1] == "string") return [e[0], e[1]];
		if (e && typeof e == "object" && !Array.isArray(e)) {
			let t = Object.entries(e);
			if (t.length && typeof t[0][1] == "string") return [t[0][0], t[0][1]];
		}
	}).filter((e) => !!e) : [];
}
function St(e) {
	return typeof e == "string" && et.has(e);
}
function j() {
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
//#region src/entity.ts
var Ct = new Set([
	"sensor",
	"binary_sensor",
	"event"
]), wt = new Set(["button", "scene"]), Tt = /yeelight|易来|yeelink|lucore/i, Et = new Set([
	"yeelight_pro",
	"lucore_gateway",
	"yeelight"
]);
function M(e) {
	return e.split(".", 1)[0] ?? "";
}
function Dt(e, t) {
	if (!e || !t) return;
	let n = e.states?.[t];
	if (!n) return;
	let r = M(t), i = typeof n.attributes?.friendly_name == "string" ? n.attributes.friendly_name.trim() : "", a = !!(i && i !== t);
	return {
		entityId: t,
		domain: r,
		state: n.state,
		name: i || t,
		hasFriendlyName: a,
		icon: Pt(n, r),
		available: e.connected !== !1 && n.state !== "unavailable" && (n.state !== "unknown" || wt.has(r)),
		readOnly: Ct.has(r),
		attributes: n.attributes ?? {},
		lastChanged: n.last_changed,
		lastUpdated: n.last_updated,
		unit: I(n.attributes, "unit_of_measurement"),
		deviceClass: I(n.attributes, "device_class"),
		stateClass: I(n.attributes, "state_class")
	};
}
function Ot(e, t) {
	if (e?.states) return Object.keys(e.states).filter((e) => t.includes(M(e))).sort((t, n) => Mt(e.states[n], e) - Mt(e.states[t], e) || t.localeCompare(n)).at(0);
}
function kt(e, t) {
	if (!e) return !1;
	if (t && At(t, e.entity_id)) return !0;
	let n = e.attributes ?? {}, r = `${e.entity_id} ${String(n.friendly_name ?? "")} ${String(n.manufacturer ?? "")} ${String(n.model ?? "")} ${String(n.device_class ?? "")}`;
	return Tt.test(r);
}
function At(e, t) {
	let n = e.entities?.[t];
	if (n) {
		if (typeof n.platform == "string" && (Et.has(n.platform) || St(n.platform))) return !0;
		let t = typeof n.device_id == "string" ? n.device_id : "", r = t ? e.devices?.[t] : void 0;
		if (r && jt(r)) return !0;
	}
	let r = it(e);
	if (r?.status === "ready") {
		if (O(r, t)) return !0;
		let e = k(r, t);
		if (e && (bt(e) || jt(e))) return !0;
	}
	return !1;
}
function jt(e) {
	let t = `${String(e.manufacturer ?? "")} ${String(e.model ?? "")} ${String(e.name ?? "")}`;
	return Tt.test(t) ? !0 : xt(e.identifiers).some(([e]) => Et.has(e));
}
function N(e, t) {
	if (wt.has(e.domain) && e.state === "unknown") return E(t, "state.action");
	let n = t?.states?.[e.entityId];
	if (n && t.formatEntityState && e.state !== "unavailable" && e.state !== "unknown") return t.formatEntityState(n);
	let r = I(e.attributes, "unit_of_measurement");
	return r ? `${e.state} ${r}` : Ke(t, e.state);
}
function P(e, t) {
	let n = e[t];
	return typeof n == "number" && Number.isFinite(n) ? n : void 0;
}
function F(e, t) {
	let n = e[t];
	return Array.isArray(n) ? n.filter((e) => typeof e == "string") : [];
}
function Mt(e, t) {
	return (e.state !== "unavailable" && e.state !== "unknown" ? 10 : 0) + +!!kt(e, t);
}
var Nt = {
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
function Pt(e, t) {
	if (typeof e.attributes?.icon == "string" && e.attributes.icon) return e.attributes.icon;
	let n = I(e.attributes ?? {}, "device_class");
	return n && Nt[n] ? Nt[n] : {
		light: "mdi:lightbulb",
		group: "mdi:lightbulb-group",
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
var Ft = new Set([
	"light",
	"switch",
	"fan",
	"group"
]), It = new Set([
	"http:",
	"https:",
	"mailto:"
]);
function Lt(e, t) {
	e.dispatchEvent(new CustomEvent("hass-more-info", {
		detail: { entityId: t },
		bubbles: !0,
		composed: !0
	}));
}
function L(e, t) {
	return e ? Vt(e, t)?.action ?? (t === "tap" || t === "icon_tap" ? "more-info" : "none") : "none";
}
async function Rt(e, t, n, r, i) {
	let a = Vt(n, i), o = L(n, i);
	if (o !== "none" && !(a?.confirmation && !Ht(t, a))) {
		if (o === "more-info") {
			Lt(e, r.entityId);
			return;
		}
		if (o === "toggle") {
			await Bt(t, r.entityId);
			return;
		}
		if (o === "call-service") {
			if (!a) throw Error(E(t, "error.call_service_config"));
			await Wt(t, a);
			return;
		}
		if (o === "perform-action") {
			if (!a?.perform_action) throw Error(E(t, "error.perform_action_format"));
			await Wt(t, {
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
		if (o === "url" && a?.url_path) {
			let e = Ut(t, a.url_path);
			window.open(e, "_blank", "noopener,noreferrer");
		}
	}
}
async function zt(e, t, n, r) {
	let i = Gt(e, t);
	switch (n) {
		case "turn_on":
		case "turn_off": return R(e, i, [
			"light",
			"switch",
			"fan",
			"group"
		]), z(e, i.domain === "group" ? "homeassistant" : i.domain, n, i.entityId);
		case "brightness": {
			R(e, i, ["light"]);
			let t = B(e, r);
			return z(e, "light", "turn_on", i.entityId, { brightness_pct: Math.min(100, Math.max(0, Math.round(t))) });
		}
		case "color_temp": {
			R(e, i, ["light"]);
			let t = Math.round(B(e, r));
			if (t <= 0) throw Error(E(e, "error.invalid_value"));
			return z(e, "light", "turn_on", i.entityId, { color_temp_kelvin: t });
		}
		case "rgb_color": {
			R(e, i, ["light"]);
			let t = Kt(e, r);
			return z(e, "light", "turn_on", i.entityId, { rgb_color: t });
		}
		case "effect": {
			R(e, i, ["light"]);
			let t = String(r ?? "").trim();
			return t ? z(e, "light", "turn_on", i.entityId, { effect: t }) : void 0;
		}
		case "open": return R(e, i, ["cover"]), z(e, "cover", "open_cover", i.entityId);
		case "close": return R(e, i, ["cover"]), z(e, "cover", "close_cover", i.entityId);
		case "temperature": return R(e, i, ["climate"]), z(e, "climate", "set_temperature", i.entityId, { temperature: B(e, r) });
		case "hvac_mode": return R(e, i, ["climate"]), z(e, "climate", "set_hvac_mode", i.entityId, { hvac_mode: String(r) });
		case "fan_mode": return R(e, i, ["climate"]), z(e, "climate", "set_fan_mode", i.entityId, { fan_mode: String(r) });
		case "percentage": {
			R(e, i, ["fan"]);
			let t = B(e, r);
			return z(e, "fan", "set_percentage", i.entityId, { percentage: Math.min(100, Math.max(0, Math.round(t))) });
		}
		case "press": return R(e, i, ["button"]), z(e, "button", "press", i.entityId);
		case "option": {
			R(e, i, ["select"]);
			let t = String(r ?? "").trim();
			return t ? z(e, "select", "select_option", i.entityId, { option: t }) : void 0;
		}
		case "scene": return R(e, i, ["scene"]), z(e, "scene", "turn_on", i.entityId);
		case "number": return R(e, i, ["number"]), z(e, "number", "set_value", i.entityId, { value: Jt(e, i, B(e, r)) });
		default: throw Error(E(e, "error.unsupported_action", { action: n }));
	}
}
async function Bt(e, t) {
	let n = Gt(e, t);
	if (!Ft.has(n.domain)) throw Error(E(e, "error.toggle_unsupported", { domain: n.domain }));
	return n.domain === "group" ? z(e, "homeassistant", "toggle", n.entityId) : z(e, n.domain, n.state === "on" ? "turn_off" : "turn_on", n.entityId);
}
function Vt(e, t) {
	return t === "tap" ? e.tap_action : t === "icon_tap" ? e.icon_tap_action : t === "icon_hold" ? e.icon_hold_action : t === "icon_double_tap" ? e.icon_double_tap_action : t === "hold" ? e.hold_action : e.double_tap_action;
}
function Ht(e, t) {
	let n = E(e, "action.confirm_default"), r = typeof t.confirmation == "object" ? t.confirmation.text : n;
	return window.confirm(r || n);
}
function Ut(e, t) {
	let n = t.trim();
	if (!n) throw Error(E(e, "error.invalid_url"));
	if (n.startsWith("/") && !n.startsWith("//") || n.startsWith("./") || n.startsWith("../")) return n;
	try {
		let e = new URL(n);
		if (It.has(e.protocol)) return n;
	} catch {}
	throw Error(E(e, "error.invalid_url"));
}
async function Wt(e, t) {
	if (!e || e.connected === !1) throw Error(E(e, "error.not_connected"));
	let [n, r] = String(t.service ?? "").split(".");
	if (!n || !r) throw Error(E(e, "error.call_service_format"));
	let i = Xt(t.service_data), a = Xt(t.target);
	Object.keys(a).length > 0 ? await e.callService(n, r, i, a) : await e.callService(n, r, i);
}
function Gt(e, t) {
	if (!e || e.connected === !1) throw Error(E(e, "error.not_connected"));
	let n = Dt(e, t);
	if (!n || !n.available || n.readOnly) throw Error(E(e, "error.entity_unavailable"));
	return n;
}
function R(e, t, n) {
	if (!n.includes(t.domain)) throw Error(E(e, "error.action_not_allowed", { entity: t.entityId }));
}
async function z(e, t, n, r, i = {}) {
	await e?.callService(t, n, {
		entity_id: r,
		...i
	});
}
function B(e, t) {
	let n = Number(t);
	if (!Number.isFinite(n)) throw Error(E(e, "error.invalid_value"));
	return n;
}
function Kt(e, t) {
	if (Array.isArray(t) && t.length === 3 && t.every((e) => typeof e == "number" && Number.isFinite(e))) return [
		qt(t[0]),
		qt(t[1]),
		qt(t[2])
	];
	if (typeof t == "string") {
		let e = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(t.trim());
		if (e) return [
			parseInt(e[1], 16),
			parseInt(e[2], 16),
			parseInt(e[3], 16)
		];
	}
	throw Error(E(e, "error.invalid_value"));
}
function qt(e) {
	return Math.min(255, Math.max(0, Math.round(e)));
}
function Jt(e, t, n) {
	if (!Number.isFinite(n)) throw Error(E(e, "error.invalid_value"));
	let r = P(t.attributes, "min") ?? -Infinity, i = P(t.attributes, "max") ?? Infinity, a = P(t.attributes, "step"), o = a !== void 0 && a > 0 ? a : 1, s = Number.isFinite(r) ? r : 0, c = s + Math.round((n - s) / o) * o, l = Math.min(i, Math.max(r, c)), u = Yt(o);
	return Number(l.toFixed(u));
}
function Yt(e) {
	let t = String(e);
	if (t.includes("e-")) {
		let e = Number(t.split("e-")[1]);
		return Number.isFinite(e) ? Math.min(8, e) : 0;
	}
	let n = t.indexOf(".");
	return n >= 0 ? Math.min(8, t.length - n - 1) : 0;
}
function Xt(e) {
	return e && typeof e == "object" && !Array.isArray(e) ? e : {};
}
//#endregion
//#region src/cards/definitions.ts
function V(e, t, n, r, i = r) {
	return {
		kind: e,
		tag: t,
		type: `custom:${t}`,
		name: Ge(D(e, "name")),
		nameKey: D(e, "name"),
		description: Ge(D(e, "description")),
		descriptionKey: D(e, "description"),
		icon: n,
		domains: r,
		relatedDomains: i,
		semantic: e,
		label: Ge(D(e, "label")),
		labelKey: D(e, "label")
	};
}
var H = [
	V("light", "yeelight-light-card", "mdi:lightbulb", ["light"], [
		"light",
		"select",
		"switch",
		"number",
		"sensor"
	]),
	V("room", "yeelight-room-card", "mdi:home-lightbulb", [
		"light",
		"group",
		"switch"
	], [
		"light",
		"group",
		"switch",
		"sensor",
		"binary_sensor",
		"update"
	]),
	V("scene", "yeelight-scene-card", "mdi:movie-open-play", [
		"scene",
		"button",
		"select"
	], [
		"scene",
		"button",
		"select",
		"switch",
		"number"
	]),
	V("strip", "yeelight-strip-card", "mdi:led-strip-variant", [
		"light",
		"select",
		"number",
		"sensor"
	]),
	V("health", "yeelight-health-card", "mdi:heart-pulse", [
		"sensor",
		"binary_sensor",
		"switch",
		"update"
	]),
	V("channel", "yeelight-channel-card", "mdi:lightbulb-group", [
		"light",
		"switch",
		"number",
		"select",
		"sensor"
	], [
		"light",
		"group",
		"switch",
		"number",
		"select",
		"sensor",
		"binary_sensor",
		"update"
	]),
	V("panel", "yeelight-panel-card", "mdi:gesture-tap-button", [
		"light",
		"button",
		"select",
		"number",
		"sensor",
		"switch"
	], [
		"light",
		"scene",
		"button",
		"select",
		"number",
		"sensor",
		"switch"
	]),
	V("device", "yeelight-device-card", "mdi:devices", [
		"light",
		"switch",
		"group",
		"sensor",
		"binary_sensor",
		"event",
		"button",
		"select",
		"number",
		"scene",
		"update"
	])
], Zt = Object.fromEntries(H.map((e) => [e.kind, e]));
function Qt(e) {
	let t = $t(e);
	return H.find((e) => e.type === t || e.tag === t);
}
function $t(e) {
	let t = e?.trim();
	return t ? t.startsWith("custom:") ? t : t.endsWith("-card") ? `custom:${t}` : `custom:yeelight-${t}-card` : "";
}
//#endregion
//#region src/config.ts
var U = {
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
}, en = [
	"state",
	"entity-id",
	"last-changed",
	"area",
	"none"
], tn = [
	"state",
	"last-changed",
	"last-updated",
	"brightness",
	"color-temp",
	"effect"
];
function nn(e, t) {
	if (!e || typeof e != "object") throw Error("Card config must be an object.");
	let n = e, r = $t(typeof n.type == "string" ? n.type : t), i = Qt(r);
	if (!i) throw Error(`Unsupported Yeelight card type: ${r || "(missing)"}.`);
	return {
		...U,
		type: i.type,
		entity: W(n.entity),
		entities: dn(n.entities),
		title: W(n.title),
		name: on(n.name),
		icon: W(n.icon),
		icon_height: W(n.icon_height),
		color: W(n.color),
		theme: W(n.theme),
		columns: sn(n.columns),
		layout: K(n.layout, [
			"default",
			"compact",
			"horizontal"
		], U.layout),
		content_layout: K(n.content_layout, ["horizontal", "vertical"], U.content_layout),
		appearance: K(n.appearance, [
			"default",
			"filled",
			"tonal",
			"plain"
		], U.appearance),
		primary_info: K(n.primary_info, ["name", "state"], U.primary_info),
		secondary_info: K(n.secondary_info, en, U.secondary_info),
		state_content: un(n.state_content),
		icon_type: K(n.icon_type, [
			"icon",
			"entity-picture",
			"none"
		], U.icon_type),
		icon_shape: K(n.icon_shape, [
			"circle",
			"square",
			"rounded"
		], U.icon_shape),
		show_entity_picture: G(n.show_entity_picture, U.show_entity_picture),
		show_name: G(n.show_name, U.show_name),
		show_icon: G(n.show_icon, U.show_icon),
		show_state: G(n.show_state, U.show_state),
		hide_state: G(n.hide_state, U.hide_state),
		show_controls: G(n.show_controls, U.show_controls),
		show_history: G(n.show_history, U.show_history),
		show_diagnostics: G(n.show_diagnostics, U.show_diagnostics),
		state_color: G(n.state_color, U.state_color),
		fill_container: G(n.fill_container, U.fill_container),
		vertical: G(n.vertical, U.vertical),
		grid_options: cn(n.grid_options),
		tap_action: q(n.tap_action),
		icon_tap_action: q(n.icon_tap_action),
		hold_action: q(n.hold_action),
		icon_hold_action: q(n.icon_hold_action),
		double_tap_action: q(n.double_tap_action),
		icon_double_tap_action: q(n.icon_double_tap_action)
	};
}
function rn(e, t) {
	let n = $t(e);
	return t ? {
		type: n,
		entity: t
	} : { type: n };
}
function W(e) {
	return typeof e == "string" && e.trim() ? e.trim() : void 0;
}
function an(e) {
	if (!e || typeof e != "object" || Array.isArray(e)) return;
	let t = e, n = W(t.type);
	if (n) return typeof t.text == "string" ? {
		type: n,
		text: t.text
	} : { type: n };
}
function on(e) {
	if (typeof e == "string") return W(e);
	if (Array.isArray(e)) {
		let t = e.map((e) => typeof e == "string" ? W(e) : an(e)).filter((e) => !!e);
		return t.length ? t : void 0;
	}
	return an(e);
}
function G(e, t) {
	return typeof e == "boolean" ? e : t;
}
function sn(e) {
	return typeof e == "number" && Number.isFinite(e) && e > 0 ? e : void 0;
}
function K(e, t, n) {
	return typeof e == "string" && t.includes(e) ? e : n;
}
function q(e) {
	return e && typeof e == "object" ? e : void 0;
}
function cn(e) {
	return e && typeof e == "object" && !Array.isArray(e) ? { ...e } : void 0;
}
function ln(e) {
	if (typeof e == "string" && e.trim()) return [e.trim()];
	if (!Array.isArray(e)) return;
	let t = e.filter((e) => typeof e == "string" && !!e.trim()).map((e) => e.trim());
	return t.length ? t : void 0;
}
function un(e) {
	return ln(e)?.filter((e) => tn.includes(e));
}
function dn(e) {
	if (!Array.isArray(e)) return;
	let t = e.map((e) => {
		if (typeof e == "string" && e.trim()) return e.trim();
		if (e && typeof e == "object") {
			let t = W(e.entity);
			if (t) {
				let n = W(e.name);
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
function fn(e, t) {
	let n = J(t);
	if (/firmware|固件/.test(n)) return E(e, "health.firmware");
	if (/lan|局域网/.test(n)) return E(e, "health.lan");
	if (/gateway|网关/.test(n)) return E(e, "health.gateway");
	if (/cloud|云/.test(n)) return E(e, "health.cloud");
	if (/online|在线/.test(n)) return E(e, "health.online");
}
function pn(e, t) {
	let n = J(t);
	if (t.domain === "light" && /ambient|氛围|辅光|背光/.test(n)) return E(e, "experience.ambient");
	if (t.domain === "light" && /night|夜灯|起夜/.test(n)) return E(e, "experience.night");
	if (t.domain === "light" && /strip|led|灯带|彩光|gradient|flow/.test(n)) return E(e, "experience.strip");
	if (t.domain === "light") return E(e, "experience.main_light");
	if (t.domain === "switch" && /relay|继电器|开关/.test(n)) return E(e, "experience.relay");
	if (t.domain === "select" && /scene|mode|effect|场景|模式|效果|律动|节律/.test(n)) return E(e, "experience.mode");
	if (t.domain === "button" || t.domain === "scene") return E(e, "experience.scene");
	if (t.domain === "number" && /duration|time|delay|speed|时长|延时|速度|渐变/.test(n)) return E(e, "experience.effect_param");
	if (t.domain === "sensor" || t.domain === "binary_sensor") return fn(e, t);
}
function mn(e, t, n, r) {
	let i = n === "health" ? fn(e, t) : pn(e, t), a = r?.trim() || (t.hasFriendlyName ? t.name : i || t.name), o = a.trim().toLowerCase(), s = i?.trim().toLowerCase();
	return {
		title: a,
		role: i && s !== o ? i : void 0
	};
}
function hn(e, t) {
	return vn(t) ? !1 : e === "device" ? !0 : e === "health" ? [
		"sensor",
		"binary_sensor",
		"update"
	].includes(t.domain) || Sn(t) : e === "scene" || e === "panel" ? Cn(t) || wn(t) || Tn(t) : e === "strip" ? En(t) || wn(t) || Tn(t) : e === "channel" || e === "room" ? yn(t) || bn(t) || xn(t) : !0;
}
function gn(e, t) {
	let n = J(t);
	return e === "device" ? t.domain === "light" || t.domain === "group" ? 0 : [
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
	].includes(t.domain) ? 2 : t.domain === "number" ? 3 : t.domain === "sensor" || t.domain === "binary_sensor" ? 4 : 5 : e === "health" ? /online|在线|lan|局域网|gateway|网关|cloud|云/.test(n) ? 0 : /firmware|固件|update/.test(n) ? 1 : t.readOnly ? 2 : 3 : e === "scene" || e === "panel" ? ["scene", "button"].includes(t.domain) ? 0 : t.domain === "select" ? 1 : 2 : e === "strip" ? /strip|led|灯带|彩光|gradient|flow/.test(n) ? 0 : t.domain === "select" ? 1 : t.domain === "number" ? 2 : 3 : t.domain === "light" && /ambient|氛围|night|夜灯|strip|灯带/.test(n) || t.domain === "group" ? 0 : t.domain === "switch" ? 1 : t.domain === "select" || t.domain === "scene" || t.domain === "button" ? 2 : t.domain === "number" ? 3 : 4;
}
function _n(e, t) {
	return e.domain === "scene" || e.domain === "button" ? E(t, "state.action") : N(e, t);
}
function vn(e) {
	return e.state === "unknown" && !["button", "scene"].includes(e.domain) && !F(e.attributes, "options").length;
}
function yn(e) {
	return e.domain === "light" || e.domain === "group";
}
function bn(e) {
	return e.domain === "switch" && /relay|继电器|双路|开关/.test(J(e));
}
function xn(e) {
	return [
		"sensor",
		"binary_sensor",
		"update"
	].includes(e.domain) && /lux|照度|luminance|brightness|功率|power|energy|电量|online|在线|lan|局域网|firmware|固件|gateway|网关|cloud|云/.test(J(e));
}
function Sn(e) {
	return e.domain === "switch" && /lan|局域网|gateway|网关|cloud|云|online|在线/.test(J(e));
}
function Cn(e) {
	let t = J(e);
	return ["scene", "button"].includes(e.domain) || e.domain === "switch" && /scene|场景|movie|观影|sleep|睡眠|night|起夜|rhythm|律动|节律/.test(t);
}
function wn(e) {
	return e.domain === "select" && /scene|mode|effect|场景|模式|效果|律动|节律|music|音乐/.test(J(e));
}
function Tn(e) {
	return e.domain === "number" && /duration|time|delay|speed|brightness|时长|延时|速度|渐变|亮度/.test(J(e));
}
function En(e) {
	return e.domain === "light" && /strip|led|灯带|彩光|gradient|flow|渐变|流光/.test(J(e));
}
function J(e) {
	return `${e.entityId} ${e.name} ${String(e.attributes.device_class ?? "")}`.toLowerCase();
}
//#endregion
//#region src/editor-element.ts
var Dn = "ha-yeelight-card-editor", On = "yeelight-card-editor";
function kn(e) {
	let t = document.createElement(Dn);
	return t.cardType = e.type, t;
}
//#endregion
//#region src/layout.ts
var An = {
	primary: "var(--primary-color)",
	accent: "var(--accent-color, var(--primary-color))",
	disabled: "var(--disabled-color, #9e9e9e)",
	red: "var(--red-color, #f44336)",
	pink: "var(--pink-color, #e91e63)",
	purple: "var(--purple-color, #9c27b0)",
	"deep-purple": "var(--deep-purple-color, #673ab7)",
	indigo: "var(--indigo-color, #3f51b5)",
	blue: "var(--blue-color, #2196f3)",
	"light-blue": "var(--light-blue-color, #03a9f4)",
	cyan: "var(--cyan-color, #00bcd4)",
	teal: "var(--teal-color, #009688)",
	green: "var(--green-color, #4caf50)",
	"light-green": "var(--light-green-color, #8bc34a)",
	lime: "var(--lime-color, #cddc39)",
	yellow: "var(--yellow-color, #fbc02d)",
	amber: "var(--amber-color, #d98200)",
	orange: "var(--orange-color, #ff9800)",
	"deep-orange": "var(--deep-orange-color, #ff5722)",
	brown: "var(--brown-color, #795548)",
	"light-grey": "var(--light-grey-color, #bdbdbd)",
	grey: "var(--grey-color, #757575)",
	"dark-grey": "var(--dark-grey-color, #424242)",
	"blue-grey": "var(--blue-grey-color, #607d8b)",
	black: "var(--black-color, #000000)",
	white: "var(--white-color, #ffffff)"
};
function jn(e, t) {
	return {
		columns: 6,
		rows: "auto",
		min_columns: 3,
		min_rows: 2,
		...Pn(t?.grid_options)
	};
}
function Mn(e) {
	let t = Fn(e.icon_height);
	return t ? `width:${t};height:${t}` : "";
}
function Nn(e) {
	if (!e) return;
	let t = e.trim();
	if (!t || t === "state") return;
	let n = An[t.toLowerCase()];
	if (n) return n;
	if (/^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(t) || /^(?:rgb|rgba|hsl|hsla)\([\d\s.,%/+-]+\)$/i.test(t)) return t;
}
function Pn(e) {
	if (!e) return {};
	let t = {};
	for (let [n, r] of Object.entries(e)) typeof r == "number" && Number.isFinite(r) && r > 0 ? t[n] = r : n === "rows" && r === "auto" && (t[n] = "auto");
	return t;
}
function Fn(e) {
	return e ? /^\d+(\.\d+)?$/.test(e) ? `${e}px` : /^[\w\s.%(),#-]+$/.test(e) ? e : "" : "";
}
//#endregion
//#region src/history.ts
var In = 1440 * 60 * 1e3, Ln = 600 * 1e3, Rn = 15 * 1e3, zn = 120, Bn = /* @__PURE__ */ new WeakMap();
function Vn(e = Date.now()) {
	return {
		start: e - In,
		end: e
	};
}
async function Hn(e, t, n = Date.now()) {
	let r = /* @__PURE__ */ new Map();
	if (!e?.callWS || !t.length) return r;
	let i = e.connection ?? e, a = Bn.get(i);
	a || (a = /* @__PURE__ */ new Map(), Bn.set(i, a));
	let o = Vn(n);
	return await Promise.all(t.map(async (t) => {
		let i = a?.get(t), s = i && i.expires > n ? i.promise : void 0;
		if (!s) {
			let r = {
				expires: Infinity,
				promise: Promise.resolve(void 0)
			};
			r.promise = Un(e, t, o).then((e) => (r.expires = n + Ln, e)).catch(() => {
				r.expires = n + Rn;
			}), a?.set(t, r), s = r.promise;
		}
		let c = await s;
		c && r.set(t, c);
	})), r;
}
async function Un(e, t, n) {
	let r = await e.callWS?.({
		type: "history/history_during_period",
		start_time: new Date(n.start).toISOString(),
		end_time: new Date(n.end).toISOString(),
		entity_ids: [t],
		minimal_response: !0,
		significant_changes_only: !1
	}), i = Array.isArray(r) ? r[0] : r && typeof r == "object" ? r[t] : void 0;
	return Wn(t, Array.isArray(i) ? i : [], n);
}
function Wn(e, t, n) {
	let r = [], i = Infinity, a = -Infinity;
	for (let e of t) {
		if (!e || typeof e != "object") continue;
		let t = Gn(e.s === void 0 ? e.state : e.s);
		t !== void 0 && (r.push(t), t < i && (i = t), t > a && (a = t));
	}
	if (!(r.length < 2)) return {
		entityId: e,
		points: Kn(r, zn),
		min: i,
		max: a,
		start: n.start,
		end: n.end
	};
}
function Gn(e) {
	if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
	if (typeof e == "string") {
		let t = e.trim();
		if (!t || t === "unknown" || t === "unavailable") return;
		let n = Number(t);
		return Number.isFinite(n) ? n : void 0;
	}
}
function Kn(e, t) {
	if (e.length <= t) return e;
	let n = Math.max(1, Math.floor((t - 2) / 2)), r = e.length - 2, i = [e[0]];
	for (let t = 0; t < n; t += 1) {
		let a = 1 + Math.floor(t * r / n), o = Math.min(e.length - 1, 1 + Math.floor((t + 1) * r / n));
		if (a >= o) continue;
		let s = a, c = a;
		for (let t = a + 1; t < o; t += 1) e[t] < e[s] && (s = t), e[t] > e[c] && (c = t);
		s === c ? i.push(e[s]) : s < c ? i.push(e[s], e[c]) : i.push(e[c], e[s]);
	}
	return i.push(e[e.length - 1]), i;
}
function qn(e, t = 100, n = 28, r = 2) {
	if (!e.length) return "";
	let i = e[0], a = e[0];
	for (let t = 1; t < e.length; t += 1) {
		let n = e[t];
		n < i && (i = n), n > a && (a = n);
	}
	let o = a - i, s = e.length > 1 ? (t - r * 2) / (e.length - 1) : 0;
	return e.map((a, c) => {
		let l = r + (e.length > 1 ? c * s : (t - r * 2) / 2), u = o > 0 ? n - r - (a - i) / o * (n - r * 2) : n / 2;
		return `${c === 0 ? "M" : "L"}${l.toFixed(2)} ${u.toFixed(2)}`;
	}).join(" ");
}
function Jn(e, t) {
	let n = qn(e.points);
	return y`<svg class="sparkline" viewBox="0 0 100 28" preserveAspectRatio="none" role="img" aria-label=${t}>
    ${De`<path class="area" d=${`${n} L100 28 L0 28 Z`}></path><path class="line" d=${n}></path>`}
  </svg>`;
}
function Yn(e) {
	return Number.isFinite(e) ? String(Number.isInteger(e) || Math.abs(e) >= 100 ? Math.round(e) : Math.round(e * 10) / 10) : "";
}
function Xn(e, t) {
	return `${Yn(e.min)} – ${Yn(e.max)}${t ? ` ${t}` : ""}`;
}
//#endregion
//#region src/controls.ts
var Zn = new Set([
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
]), Qn = "button,input,select,textarea,a,[role='button'],[role='slider'],[role='switch'],[role='option'],[role='combobox']";
function Y(e, t) {
	let n = typeof e.composedPath == "function" ? e.composedPath() : [];
	for (let e of n) {
		if (t && e === t) return !1;
		if (e instanceof Element && (Zn.has(e.localName) || e.matches(Qn))) return !0;
	}
	return !1;
}
function $n(e) {
	return !!customElements.get(e);
}
function er(e) {
	return $n("ha-switch") ? y`<ha-switch
      class="control-toggle"
      .checked=${e.checked}
      .disabled=${e.disabled ?? !1}
      aria-label=${e.label}
      @change=${(t) => {
		let n = t.target, r = e.checked;
		e.onChange(!!n.checked, t, () => {
			n.checked = r;
		});
	}}
    ></ha-switch>` : y`<button class="text control-toggle" type="button" aria-pressed=${e.checked ? "true" : "false"} aria-label=${e.label} ?disabled=${e.disabled} @click=${(t) => e.onChange(!e.checked, t, () => void 0)}>
    ${e.checked ? e.offLabel : e.onLabel}
  </button>`;
}
function X(e) {
	if (e.max <= e.min) return y``;
	let t = Number.isFinite(e.step) && e.step > 0 ? e.step : 1;
	return $n("ha-control-slider") ? y`<ha-control-slider
      class="control-slider"
      mode="start"
      .min=${e.min}
      .max=${e.max}
      .step=${t}
      .value=${e.value}
      .disabled=${e.disabled ?? !1}
      aria-label=${e.label}
      @value-changed=${(t) => {
		let n = t.detail?.value, r = Number(n);
		if (n === "" || n == null || !Number.isFinite(r)) return;
		let i = t.target, a = e.value;
		e.onChange(r, t, () => {
			i.value = a;
		});
	}}
    ></ha-control-slider>` : y`<input
    class="control-slider"
    type="range"
    min=${e.min}
    max=${e.max}
    step=${t}
    .value=${String(e.value)}
    aria-label=${e.label}
    ?disabled=${e.disabled}
    @change=${(t) => {
		let n = t.target, r = n.value.trim(), i = Number(r);
		if (!r || !Number.isFinite(i)) {
			n.value = String(e.value);
			return;
		}
		let a = e.value;
		e.onChange(i, t, () => {
			n.value = String(a);
		});
	}}
  />`;
}
function tr(e) {
	if (!e.options.length) return y``;
	let t = !!(e.value && e.options.includes(e.value)), n = t ? e.value : "";
	return $n("ha-selector") ? y`<ha-selector
      class="control-select"
      .hass=${e.hass}
      .selector=${{ select: {
		options: e.options,
		mode: "dropdown"
	} }}
      .value=${n || void 0}
      .label=${e.label}
      .disabled=${e.disabled ?? !1}
      @value-changed=${(t) => {
		let r = String(t.detail?.value ?? "").trim();
		if (!r) return;
		let i = t.target, a = n || void 0;
		e.onChange(r, t, () => {
			i.value = a;
		});
	}}
    ></ha-selector>` : y`<label class="control-select-fallback">
    <span class="subtitle">${e.label}</span>
    <select
      aria-label=${e.label}
      .value=${n}
      ?disabled=${e.disabled}
      @change=${(t) => {
		let r = t.target, i = r.value.trim();
		if (!i) return;
		let a = n;
		e.onChange(i, t, () => {
			r.value = a;
		});
	}}
    >
      ${!t && e.placeholder ? y`<option value="" disabled ?selected=${!t}>${e.placeholder}</option>` : x}
      ${e.options.map((e) => y`<option value=${e} ?selected=${e === n}>${e}</option>`)}
    </select>
  </label>`;
}
function nr(e) {
	return y`<input
    class="control-color"
    type="color"
    .value=${e.value}
    aria-label=${e.label}
    title=${e.label}
    ?disabled=${e.disabled}
    @change=${(t) => {
		let n = t.target, r = n.value;
		if (!/^#[0-9a-f]{6}$/i.test(r)) return;
		let i = e.value;
		e.onChange(r, t, () => {
			n.value = i;
		});
	}}
  />`;
}
function rr(e) {
	return $n("ha-button") ? y`<ha-button class="control-action" size="small" variant="brand" appearance="filled" ?disabled=${e.disabled} @click=${e.onClick}>${e.label}</ha-button>` : y`<button class="text control-action" type="button" ?disabled=${e.disabled} @click=${e.onClick}>${e.label}</button>`;
}
//#endregion
//#region src/card.ts
var ir = 900 * 1e3, ar = new Set([
	"brightness",
	"color_temp",
	"ct",
	"hs",
	"xy",
	"rgb",
	"rgbw",
	"rgbww"
]), or = new Set(["color_temp", "ct"]), sr = new Set([
	"hs",
	"xy",
	"rgb",
	"rgbw",
	"rgbww"
]), cr = new Set([
	"problem",
	"tamper",
	"smoke",
	"gas",
	"carbon_monoxide",
	"moisture",
	"safety"
]), lr = new Set([
	"battery",
	"update",
	"heat",
	"cold",
	"vibration"
]);
function ur(e) {
	let t = Zt[e];
	return class extends dr {
		constructor(...e) {
			super(...e), this.definition = t;
		}
		static getConfigElement() {
			return kn(t);
		}
		static getStubConfig(e) {
			return rn(t.type, Ot(e, t.domains));
		}
	};
}
var dr = class extends w {
	constructor(...e) {
		super(...e), this.definition = Zt.device, this.error = "", this.registryRequest = 0, this.history = /* @__PURE__ */ new Map(), this.historyKey = "", this.inFlight = /* @__PURE__ */ new Set(), this.appliedCardProps = /* @__PURE__ */ new Set();
	}
	static {
		this.styles = Ue;
	}
	setConfig(e) {
		this.config = nn(e, this.definition.type), this.error = "", this.clearTapTimer(), this.clearIconTapTimer(), this.clearHistoryTimer(), this.historyKey = "", this.history = /* @__PURE__ */ new Map(), this.inFlight.clear(), this.requestUpdate();
	}
	set hass(e) {
		this._hass = e, this.loadRegistry(), this.requestUpdate();
	}
	get hass() {
		return this._hass;
	}
	connectedCallback() {
		super.connectedCallback(), this.loadRegistry(), this.config && this._hass && (this.scheduleHistory(), this.requestUpdate());
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.clearTapTimer(), this.clearIconTapTimer(), this.clearHistoryTimer(), this.historyKey = "";
	}
	getCardSize() {
		return this.definition.kind === "device" ? 3 : 2;
	}
	getGridOptions() {
		return jn(this.definition.kind, this.config);
	}
	updated(e) {
		super.updated(e), this.applyCardThemeAndColor(), this.scheduleHistory();
	}
	render() {
		let e = this.config;
		if (!e?.entity) return y`<ha-card><div class="card"><div class="empty">${E(this.hass, "empty.select_entity")}</div></div></ha-card>`;
		let t = Dt(this.hass, e.entity);
		if (!t) return y`<ha-card><div class="card"><div class="empty">${E(this.hass, "empty.entity_unavailable", { entity: e.entity })}</div></div></ha-card>`;
		let n = O(this.registryIndex, t.entityId), r = t.state === "on" || t.state === "open" || t.domain === "scene", i = e.fill_container || typeof e.grid_options?.rows == "number", a = L(e, "tap") !== "none", o = [
			"card",
			e.layout === "compact" ? "compact" : "",
			e.layout === "horizontal" ? "horizontal" : "",
			e.content_layout === "vertical" || e.vertical ? "vertical" : "",
			e.appearance,
			t.domain === "light" ? "light" : "",
			n ? "pro" : "",
			i ? "fill" : ""
		].filter(Boolean).join(" ");
		return y`
      <ha-card class=${i ? "fill" : ""} .header=${e.title || x} .theme=${e.theme || x}>
        <div
          class=${o}
          tabindex=${a ? "0" : x}
          @click=${(e) => this.onSurfaceClick(e, t)}
          @dblclick=${(e) => this.onSurfaceDoubleClick(e, t)}
          @contextmenu=${(e) => this.onSurfaceHold(e, t)}
          @keydown=${(e) => this.onSurfaceKey(e, t)}
        >
          ${this.renderHeader(e, t, r)}
          <div class="body">
            ${this.renderExperienceSummary(e, t)}
            ${this.renderChips(t, n)}
            ${e.show_controls ? this.renderControls(t) : x}
            ${this.renderHistoryBlock(e, t)}
            ${this.renderExperienceTiles(e, t)}
          </div>
          ${this.error ? y`<div class="error" role="status">${this.error}</div>` : x}
        </div>
      </ha-card>
    `;
	}
	applyCardThemeAndColor() {
		let e = this.shadowRoot?.querySelector("ha-card");
		if (!e) return;
		let t = /* @__PURE__ */ new Map(), n = this.config?.theme;
		if (n && n !== "default" && this.hass?.themes?.themes?.[n]) {
			let e = this.hass.themes.themes[n];
			for (let [n, r] of Object.entries(e)) n !== "modes" && typeof r == "string" && t.set(`--${n}`, r);
			let r = this.hass.themes.darkMode ? "dark" : "light", i = e.modes?.[r];
			if (i && typeof i == "object") for (let [e, n] of Object.entries(i)) typeof n == "string" && t.set(`--${e}`, n);
		}
		let r = Nn(this.config?.color);
		r && (t.set("--yc-accent", r), t.set("--yc-ink", r));
		for (let n of this.appliedCardProps) t.has(n) || e.style.removeProperty(n);
		for (let [n, r] of t) e.style.setProperty(n, r);
		this.appliedCardProps = new Set(t.keys());
	}
	renderHeader(e, t, n) {
		let r = pr(this.hass, this.registryIndex, t, e.name), i = e.show_state && !e.hide_state, a = i ? this.stateText(e, t) : "", o = r || (e.primary_info === "state" ? this.stateText(e, t) : t.name), s = this.subtitleText(e, t, a);
		return y`
      <div class="header">
        ${e.show_icon && e.icon_type !== "none" ? y`<button
              type="button"
              class=${`icon ${e.icon_shape} ${n && e.state_color ? "active" : ""}`}
              style=${Mn(e)}
              aria-label=${E(this.hass, "a11y.more_info")}
              @click=${(e) => this.onIconClick(e, t)}
              @dblclick=${(e) => this.onIconDoubleClick(e, t)}
              @contextmenu=${(e) => this.onIconHold(e, t)}
            >
              ${this.renderIcon(e, t)}
            </button>` : x}
        <div class="heading">
          ${e.show_name ? y`<div class="title">${o}</div>` : x}
          ${s ? y`<div class="subtitle">${s}</div>` : x}
        </div>
        ${i ? y`<div class="state">${a}</div>` : x}
      </div>
    `;
	}
	renderIcon(e, t) {
		let n = typeof t.attributes.entity_picture == "string" ? t.attributes.entity_picture : "";
		return (e.icon_type === "entity-picture" || e.show_entity_picture) && n ? y`<img class="entity-picture" alt="" src=${n} />` : y`<ha-icon .icon=${e.icon || t.icon}></ha-icon>`;
	}
	subtitleText(e, t, n) {
		let r = !e.name && e.show_name && e.primary_info === "state", i = () => {
			let i = N(t, this.hass);
			return r || n && (n === i || !e.state_content?.length) ? "" : i;
		};
		switch (e.secondary_info) {
			case "entity-id": return t.entityId;
			case "last-changed": return Je(this.hass, t.lastChanged);
			case "area": return ut(this.registryIndex, t.entityId) ?? i();
			case "none": return "";
			default: return i();
		}
	}
	stateText(e, t) {
		return (e.state_content?.length ? e.state_content : ["state"]).map((e) => wr(e, t, this.hass)).filter(Boolean).join(" · ") || N(t, this.hass);
	}
	renderChips(e, t) {
		let n = [y`<span class="chip">${E(this.hass, this.definition.labelKey)}</span>`, y`<span class="chip">${e.available ? qe(this.hass, e.domain) : E(this.hass, "state.unavailable")}</span>`];
		if (t && n.push(y`<span class="chip brand">${E(this.hass, "chip.pro")}</span>`), e.readOnly && n.push(y`<span class="chip">${E(this.hass, "chip.read_only")}</span>`), this.definition.kind === "device") {
			let t = lt(this.registryIndex, e.entityId);
			t && n.push(y`<span class="chip model">${t}</span>`);
			let r = ut(this.registryIndex, e.entityId);
			r && n.push(y`<span class="chip area"><ha-icon .icon=${"mdi:map-marker-outline"}></ha-icon>${r}</span>`);
		}
		return y`<div class="chips">${n}</div>`;
	}
	renderExperienceSummary(e, t) {
		if (this.definition.kind === "health") {
			let n = [t, ...this.relatedEntities(e, t)].filter((e) => !e.available).length;
			return y`<div class="subtitle">${n ? E(this.hass, "summary.health.issue", { count: n }) : E(this.hass, "summary.health.ok")}</div>`;
		}
		if (this.definition.kind === "room") {
			let n = [t, ...this.relatedEntities(e, t)].filter((e) => e.domain === "light" || e.domain === "group"), r = n.filter((e) => e.state === "on").length;
			return y`<div class="subtitle">${E(this.hass, "summary.room.layers", {
				active: r,
				total: n.length || 1
			})}</div>`;
		}
		return this.definition.kind === "channel" ? y`<div class="subtitle">${E(this.hass, "summary.channel")}</div>` : this.definition.kind === "strip" ? y`<div class="subtitle">${E(this.hass, "summary.strip")}</div>` : this.definition.kind === "scene" ? y`<div class="subtitle">${E(this.hass, "summary.scene")}</div>` : this.definition.kind === "panel" ? y`<div class="subtitle">${E(this.hass, "summary.panel")}</div>` : y``;
	}
	renderControls(e) {
		if (!e.available || e.readOnly) return y``;
		let t = e.entityId;
		switch (e.domain) {
			case "light": return y`<div class="controls">${this.renderToggleControl(e)}${this.renderLightControls(e)}</div>`;
			case "switch":
			case "group": return y`<div class="controls">${this.renderToggleControl(e)}</div>`;
			case "fan": return y`<div class="controls">
          ${this.renderToggleControl(e)}
          ${X({
				min: 0,
				max: 100,
				step: 1,
				value: Number(e.attributes.percentage ?? 0),
				label: E(this.hass, "a11y.percentage_of", { entity: e.name }),
				onChange: (e, n, r) => void this.run(n, t, "percentage", e, r)
			})}
        </div>`;
			case "button": return y`<div class="controls">${rr({
				label: E(this.hass, "action.press"),
				onClick: (e) => void this.run(e, t, "press")
			})}</div>`;
			case "scene": return y`<div class="controls">${rr({
				label: E(this.hass, "action.activate"),
				onClick: (e) => void this.run(e, t, "scene")
			})}</div>`;
			case "select": return y`<div class="controls">${this.renderOptionSelect(E(this.hass, "control.option"), e, "option", F(e.attributes, "options"), e.state)}</div>`;
			case "number": return this.renderNumber(e);
			default: return y``;
		}
	}
	renderToggleControl(e) {
		return er({
			checked: e.state === "on",
			label: E(this.hass, "a11y.toggle_entity", { entity: e.name }),
			onLabel: E(this.hass, "action.turn_on"),
			offLabel: E(this.hass, "action.turn_off"),
			onChange: (t, n, r) => void this.run(n, e.entityId, t ? "turn_on" : "turn_off", void 0, r)
		});
	}
	renderLightControls(e) {
		let t = P(e.attributes, "brightness"), n = e.state === "on" && t !== void 0 ? Math.round(t / 255 * 100) : 0, r = F(e.attributes, "effect_list"), i = typeof e.attributes.effect == "string" ? e.attributes.effect : "", a = vr(e) ? yr(e) : void 0, o = br(e) ? xr(e.attributes) : void 0;
		return y`
      ${_r(e) ? X({
			min: 0,
			max: 100,
			step: 1,
			value: n,
			label: E(this.hass, "a11y.brightness_of", { entity: e.name }),
			onChange: (t, n, r) => void this.run(n, e.entityId, t <= 0 ? "turn_off" : "brightness", t, r)
		}) : x}
      ${a ? X({
			min: a.min,
			max: a.max,
			step: 100,
			value: a.value,
			label: E(this.hass, "a11y.color_temp_of", { entity: e.name }),
			onChange: (t, n, r) => void this.run(n, e.entityId, "color_temp", t, r)
		}) : x}
      ${o ? nr({
			value: o,
			label: E(this.hass, "a11y.color_of", { entity: e.name }),
			onChange: (t, n, r) => void this.run(n, e.entityId, "rgb_color", t, r)
		}) : x}
      ${this.renderOptionSelect(E(this.hass, "control.effect"), e, "effect", r, i)}
    `;
	}
	renderOptionSelect(e, t, n, r, i) {
		return tr({
			hass: this.hass,
			label: e,
			options: r,
			value: r.includes(i) ? i : "",
			placeholder: E(this.hass, "control.select_placeholder"),
			onChange: (e, r, i) => void this.run(r, t.entityId, n, e, i)
		});
	}
	renderNumber(e) {
		let t = P(e.attributes, "min") ?? 0, n = P(e.attributes, "max") ?? 100, r = P(e.attributes, "step"), i = r !== void 0 && r > 0 ? r : 1, a = Number(e.state);
		return y`<div class="controls">
      ${X({
			min: t,
			max: n,
			step: i,
			value: Number.isFinite(a) ? a : t,
			label: E(this.hass, "a11y.value_of", { entity: e.name }),
			onChange: (t, n, r) => void this.run(n, e.entityId, "number", t, r)
		})}
      <span class="value">${N(e, this.hass)}</span>
    </div>`;
	}
	renderExperienceTiles(e, t) {
		let n = this.relatedEntities(e, t);
		if (!n.length) return this.renderEmptyExperience(e, t);
		let r = fr(e), i = e.columns ? Math.max(1, Math.min(6, Math.round(e.columns))) : void 0;
		return y`<div class=${i ? "tiles fixed-columns" : "tiles"} style=${i ? `--yc-columns:${i}` : ""}>
      ${n.map((t) => this.renderTile(e, t, r.get(t.entityId)))}
    </div>`;
	}
	renderTile(e, t, n) {
		let r = this.definition.kind === "health", i = st(this.registryIndex, t.entityId), a = _n(t, this.hass), o = e.show_history ? this.history.get(t.entityId) : void 0, s = mn(this.hass, t, this.definition.kind, n);
		return y`
      <div
        class=${`tile ${t.available ? "" : "unavailable"} ${t.readOnly ? "readonly" : ""}`}
        role="button"
        tabindex="0"
        aria-label=${E(this.hass, "a11y.open_entity", { entity: `${s.title} ${a}` })}
        @click=${(e) => this.onTileActivate(e, t)}
        @keydown=${(e) => this.onTileKey(e, t)}
      >
        <div class="tile-head">
          ${r ? y`<span class=${`dot ${Cr(t)}`} aria-hidden="true"></span>` : x}
          <strong>${s.title}</strong>
          ${s.role ? y`<span class="tile-role">${s.role}</span>` : x}
          ${i ? y`<span class="tag">${E(this.hass, `category.${i}`)}</span>` : x}
        </div>
        <span class="tile-state">${a}</span>
        ${o ? this.renderHistory(o, t.unit) : x}
        ${!r && !t.readOnly && t.available ? this.renderControls(t) : x}
      </div>
    `;
	}
	renderHistoryBlock(e, t) {
		if (!e.show_history) return y``;
		let n = this.history.get(t.entityId);
		return n ? y`<div class="history">${this.renderHistory(n, t.unit)}</div>` : y``;
	}
	renderHistory(e, t) {
		let n = E(this.hass, "history.range", { range: Xn(e, t) });
		return y`${Jn(e, n)}<span class="range">${n}</span>`;
	}
	renderEmptyExperience(e, t) {
		return this.definition.kind === "light" ? y`` : y`<div class="empty-line">${this.definition.kind === "health" ? E(this.hass, "summary.health.empty") : this.definition.kind === "scene" || this.definition.kind === "panel" ? E(this.hass, "summary.scene.empty") : this.definition.kind === "strip" ? E(this.hass, "summary.strip.empty") : E(this.hass, "summary.device.empty")}${this.registryIndex?.status === "unavailable" && !O(this.registryIndex, t.entityId) ? ` · ${E(this.hass, "summary.yeelight_pro_hint")}` : ""}</div>`;
	}
	relatedEntities(e, t) {
		let n = this.definition.kind, r = e.entities ?? [], i = this.autoRelatedEntityIds(t);
		return [...r, ...i].map((e) => Dt(this.hass, typeof e == "string" ? e : e.entity)).filter((e) => !!(e && e.entityId !== t?.entityId)).filter((e) => hn(n, e)).filter(hr).filter((t) => n !== "device" || e.show_diagnostics || this.entityCategory(t) !== "diagnostic").sort((e, t) => A(this.entityCategory(e)) - A(this.entityCategory(t)) || gn(n, e) - gn(n, t) || e.name.localeCompare(t.name)).slice(0, gr(n));
	}
	entityCategory(e) {
		return st(this.registryIndex, e.entityId);
	}
	autoRelatedEntityIds(e) {
		if (this.definition.kind === "light" || !e) return [];
		let t = ot(this.registryIndex, e.entityId), n = this.definition.kind !== "device" && O(this.registryIndex, e.entityId);
		return dt(this.registryIndex, t, { proOnly: n }).filter((t) => t !== e.entityId && !ct(this.registryIndex, t));
	}
	loadRegistry() {
		let e = this._hass;
		if (!this.isConnected || !e) return;
		let t = ++this.registryRequest;
		at(e).then((e) => {
			t === this.registryRequest && this.isConnected && (this.registryIndex = e, this.requestUpdate());
		});
	}
	scheduleHistory() {
		if (!this.isConnected) return;
		let e = this.historyEntityIds(), t = e.length && this._hass?.callWS ? e.join("|") : "";
		t !== this.historyKey && (this.historyKey = t, this.clearHistoryTimer(), t && this.refreshHistory(e, t));
	}
	async refreshHistory(e, t) {
		let n = await Hn(this._hass, e);
		!this.isConnected || t !== this.historyKey || (this.history = n, this.requestUpdate(), this.clearHistoryTimer(), this.historyTimer = window.setTimeout(() => void this.refreshHistory(e, t), ir));
	}
	historyEntityIds() {
		let e = this.config;
		if (!e?.show_history || !e.entity) return [];
		let t = Dt(this.hass, e.entity);
		return [t, ...this.relatedEntities(e, t)].filter((e) => !!(e && Sr(e))).map((e) => e.entityId);
	}
	setError(e) {
		this.error !== e && (this.error = e, this.requestUpdate());
	}
	async run(e, t, n, r, i) {
		e.stopPropagation();
		let a = `${t}:${n}`;
		if (!this.inFlight.has(a)) {
			this.inFlight.add(a), this.setError("");
			try {
				await zt(this.hass, t, n, r);
			} catch (e) {
				i?.(), this.setError(mr(e));
			} finally {
				this.inFlight.delete(a);
			}
		}
	}
	onTileActivate(e, t) {
		Y(e, e.currentTarget) || (e.stopPropagation(), Lt(this, t.entityId));
	}
	onTileKey(e, t) {
		Y(e, e.currentTarget) || e.target === e.currentTarget && (e.key !== "Enter" && e.key !== " " || (e.preventDefault(), e.stopPropagation(), Lt(this, t.entityId)));
	}
	onIconClick(e, t) {
		if (e.stopPropagation(), this.clearTapTimer(), this.clearIconTapTimer(), L(this.config, "icon_double_tap") === "none") {
			this.runIconAction(t, "icon_tap");
			return;
		}
		this.iconTapTimer = window.setTimeout(() => {
			this.iconTapTimer = void 0, this.runIconAction(t, "icon_tap");
		}, 220);
	}
	onIconDoubleClick(e, t) {
		e.stopPropagation(), this.clearTapTimer(), this.clearIconTapTimer(), L(this.config, "icon_double_tap") !== "none" && (e.preventDefault(), this.runIconAction(t, "icon_double_tap"));
	}
	onIconHold(e, t) {
		L(this.config, "icon_hold") !== "none" && (e.stopPropagation(), e.preventDefault(), this.clearTapTimer(), this.clearIconTapTimer(), this.runIconAction(t, "icon_hold"));
	}
	onSurfaceClick(e, t) {
		if (!Y(e)) {
			if (this.clearTapTimer(), L(this.config, "double_tap") === "none") {
				this.runAction(t, "tap");
				return;
			}
			this.tapTimer = window.setTimeout(() => {
				this.tapTimer = void 0, this.runAction(t, "tap");
			}, 220);
		}
	}
	onSurfaceDoubleClick(e, t) {
		Y(e) || (this.clearTapTimer(), L(this.config, "double_tap") !== "none" && (e.preventDefault(), this.runAction(t, "double_tap")));
	}
	onSurfaceHold(e, t) {
		Y(e) || L(this.config, "hold") !== "none" && (e.preventDefault(), this.clearTapTimer(), this.runAction(t, "hold"));
	}
	onSurfaceKey(e, t) {
		Y(e) || e.target === e.currentTarget && (e.key !== "Enter" && e.key !== " " || L(this.config, "tap") !== "none" && (e.preventDefault(), this.runAction(t, "tap")));
	}
	async runAction(e, t) {
		this.setError("");
		try {
			await Rt(this, this.hass, this.config, e, t);
		} catch (e) {
			this.setError(mr(e));
		}
	}
	async runIconAction(e, t) {
		this.setError("");
		try {
			await Rt(this, this.hass, this.config, e, t);
		} catch (e) {
			this.setError(mr(e));
		}
	}
	clearTapTimer() {
		this.tapTimer !== void 0 && (window.clearTimeout(this.tapTimer), this.tapTimer = void 0);
	}
	clearIconTapTimer() {
		this.iconTapTimer !== void 0 && (window.clearTimeout(this.iconTapTimer), this.iconTapTimer = void 0);
	}
	clearHistoryTimer() {
		this.historyTimer !== void 0 && (window.clearTimeout(this.historyTimer), this.historyTimer = void 0);
	}
};
function fr(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.entities ?? []) typeof n == "object" && n.entity && n.name && t.set(n.entity, n.name);
	return t;
}
function pr(e, t, n, r) {
	if (!r) return "";
	if (typeof r == "string") return r;
	let i = e?.states?.[n.entityId];
	if (i && typeof e?.formatEntityName == "function") try {
		let t = e.formatEntityName(i, r);
		if (typeof t == "string" && t.trim()) return t.trim();
	} catch {}
	let a = Array.isArray(r) ? r : [r], o = k(t, n.entityId), s = ut(t, n.entityId);
	return a.map((e) => typeof e == "string" ? e : e.type === "text" ? e.text ?? "" : e.type === "entity" ? n.name : e.type === "device" ? String(o?.name_by_user || o?.name || n.name) : e.type === "area" ? s ?? "" : "").map((e) => e.trim()).filter(Boolean).join(" ");
}
function mr(e) {
	return e instanceof Error || e && typeof e == "object" && "message" in e && typeof e.message == "string" ? e.message : String(e);
}
function hr(e, t, n) {
	return n.findIndex((t) => t.entityId === e.entityId) === t;
}
function gr(e) {
	return e === "device" ? 8 : e === "health" ? 4 : 5;
}
function _r(e) {
	if (P(e.attributes, "brightness") !== void 0) return !0;
	let t = F(e.attributes, "supported_color_modes");
	return t.length > 0 && t.some((e) => ar.has(e));
}
function vr(e) {
	return P(e.attributes, "color_temp_kelvin") === void 0 ? F(e.attributes, "supported_color_modes").some((e) => or.has(e)) : !0;
}
function yr(e) {
	let t = P(e.attributes, "min_color_temp_kelvin") ?? 2e3, n = P(e.attributes, "max_color_temp_kelvin") ?? 6500, r = n > t ? t : 2e3, i = n > t ? n : 6500, a = P(e.attributes, "color_temp_kelvin");
	return {
		min: r,
		max: i,
		value: a === void 0 ? Math.round((r + i) / 2) : Math.min(i, Math.max(r, Math.round(a)))
	};
}
function br(e) {
	return Array.isArray(e.attributes.rgb_color) && e.attributes.rgb_color.length === 3 ? !0 : F(e.attributes, "supported_color_modes").some((e) => sr.has(e));
}
function xr(e) {
	let t = e.rgb_color;
	if (Array.isArray(t) && t.length === 3 && t.every((e) => typeof e == "number" && Number.isFinite(e))) {
		let [e, n, r] = t.map((e) => Math.min(255, Math.max(0, Math.round(e))).toString(16).padStart(2, "0"));
		return `#${e}${n}${r}`;
	}
	return "#ffb84d";
}
function Sr(e) {
	let t = e.state.trim();
	return e.domain === "sensor" && e.available && (e.stateClass !== void 0 || !!t && Number.isFinite(Number(t)));
}
function Cr(e) {
	return e.available ? e.domain === "binary_sensor" ? e.state === "unknown" ? "warn" : e.deviceClass && cr.has(e.deviceClass) ? e.state === "on" ? "danger" : "good" : e.deviceClass && lr.has(e.deviceClass) ? e.state === "on" ? "warn" : "good" : e.state === "on" ? "good" : "warn" : e.domain === "update" ? e.state === "on" ? "warn" : "good" : e.state === "unknown" ? "warn" : "" : "danger";
}
function wr(e, t, n) {
	switch (e) {
		case "state": return N(t, n);
		case "last-changed": return Je(n, t.lastChanged);
		case "last-updated": return Je(n, t.lastUpdated);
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
var Tr = class extends w {
	constructor(...e) {
		super(...e), this.waitingForHaForm = !1;
	}
	static {
		this.styles = o`
    :host{display:block}.editor{display:grid;gap:12px;color:var(--primary-text-color)}.title{display:flex;align-items:center;gap:10px;min-width:0;font-size:16px;font-weight:500;line-height:1.3}.title ha-icon{color:var(--primary-color);--mdc-icon-size:22px}.hint,.native-loading{color:var(--secondary-text-color);font-size:13px;line-height:1.5}ha-form{display:block}
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.ensureHaForm();
	}
	set hass(e) {
		this._hass = e, this.requestUpdate();
	}
	setConfig(e) {
		this.config = nn(e, this.cardType), this.requestUpdate();
	}
	render() {
		let e = this.config, t = Qt(e?.type ?? this.cardType);
		if (!t) return y`<div class="editor"><div class="native-loading">${E(this._hass, "editor.loading_native")}</div></div>`;
		let n = e ?? nn({ type: t.type }, t.type);
		return y`
      <div class="editor">
        <div class="title">
          <ha-icon .icon=${t.icon}></ha-icon>
          <span>${E(this._hass, t.nameKey)}</span>
        </div>
        <div class="hint">${E(this._hass, "editor.primary_helper")}</div>
        ${this.renderNativeForm(n, t)}
      </div>
    `;
	}
	ensureHaForm() {
		Ar(), !(customElements.get("ha-form") || this.waitingForHaForm) && (this.waitingForHaForm = !0, customElements.whenDefined("ha-form").then(() => {
			this.waitingForHaForm = !1, this.isConnected && this.requestUpdate();
		}));
	}
	renderNativeForm(e, t) {
		let n = t.kind === "device", r = [
			$(this._hass, "icon_type", [
				"icon",
				"entity-picture",
				"none"
			]),
			Z("show_name"),
			Z("show_state"),
			Z("show_controls"),
			Z("state_color"),
			Z("show_history")
		];
		n && r.push(Z("show_diagnostics"));
		let i = [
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
							max: 6,
							mode: "box"
						} }
					}
				]
			},
			{
				name: "entities",
				selector: { entity: {
					domain: t.relatedDomains,
					multiple: !0
				} }
			},
			{
				type: "expandable",
				title: E(this._hass, "editor.appearance_group"),
				schema: [{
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
				}, {
					type: "grid",
					name: "",
					schema: [
						$(this._hass, "layout", [
							"default",
							"compact",
							"horizontal"
						]),
						$(this._hass, "content_layout", ["horizontal", "vertical"]),
						$(this._hass, "appearance", [
							"default",
							"filled",
							"tonal",
							"plain"
						]),
						Z("fill_container")
					]
				}]
			},
			{
				type: "expandable",
				title: E(this._hass, "editor.display"),
				schema: [{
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
						Or(this._hass, "state_content", [
							"state",
							"last-changed",
							"last-updated",
							"brightness",
							"color-temp",
							"effect"
						])
					]
				}, {
					type: "grid",
					name: "",
					schema: r
				}]
			},
			{
				type: "expandable",
				title: E(this._hass, "editor.actions"),
				schema: [
					Q("tap_action", "more-info"),
					Q("icon_tap_action", "more-info"),
					Q("hold_action", "none"),
					Q("icon_hold_action", "none"),
					Q("double_tap_action", "none"),
					Q("icon_double_tap_action", "none")
				]
			}
		], a = [
			"entity",
			"entities",
			"title",
			"name",
			"icon",
			"icon_height",
			"color",
			"theme",
			"columns",
			"icon_shape",
			"layout",
			"content_layout",
			"fill_container",
			"primary_info",
			"secondary_info",
			"state_content",
			"icon_type",
			"show_name",
			"show_state",
			"show_controls",
			"show_history",
			...n ? ["show_diagnostics"] : [],
			"state_color",
			"appearance",
			"tap_action",
			"icon_tap_action",
			"hold_action",
			"icon_hold_action",
			"double_tap_action",
			"icon_double_tap_action"
		];
		return this.renderHaForm(Er(e, a), i, (e) => this.patchConfig(e.detail.value ?? {}, a), (e) => E(this._hass, `editor.${e.name}`), (e) => e.name === "entity" ? E(this._hass, "editor.entity_helper") : e.name === "entities" ? E(this._hass, "editor.entities_helper") : e.name === "name" ? E(this._hass, "editor.name_helper") : e.name === "show_history" ? E(this._hass, "editor.show_history_helper") : e.name === "show_diagnostics" ? E(this._hass, "editor.show_diagnostics_helper") : "");
	}
	renderHaForm(e, t, n, r, i = () => "") {
		return customElements.get("ha-form") ? y`<ha-form .hass=${this._hass} .data=${e} .schema=${t} .computeLabel=${r} .computeHelper=${i} @value-changed=${n}></ha-form>` : y`<div class="native-loading">${E(this._hass, "editor.loading_native")}</div>`;
	}
	patchConfig(e, t) {
		let n = kr(e), r = {
			...this.config,
			type: this.config?.type ?? this.cardType
		}, i = new Set(t);
		for (let e of i) e in n && n[e] !== void 0 ? r[e] = n[e] : delete r[e];
		for (let [e, t] of Object.entries(n)) !i.has(e) && t !== void 0 && (r[e] = t);
		Array.isArray(r.entities) && (r.entities = Dr(r.entities, this.config?.entities)), "show_state" in n && !("hide_state" in n) && delete r.hide_state, "content_layout" in n && !("vertical" in n) && delete r.vertical, "icon_type" in n && !("show_icon" in n) && !("show_entity_picture" in n) && (delete r.show_icon, delete r.show_entity_picture), this.config = nn(r, this.cardType), this.requestUpdate(), this.dispatchEvent(new CustomEvent("config-changed", {
			detail: { config: this.config },
			bubbles: !0,
			composed: !0
		}));
	}
};
function Er(e, t) {
	let n = {};
	for (let r of t) {
		let t = e[r];
		r === "entities" && Array.isArray(e.entities) ? t = e.entities.map((e) => typeof e == "string" ? e : e.entity) : r === "show_state" ? t = e.show_state && !e.hide_state : r === "content_layout" ? t = e.vertical ? "vertical" : e.content_layout : r === "icon_type" && (t = e.show_icon ? e.show_entity_picture ? "entity-picture" : e.icon_type : "none"), t !== void 0 && (n[r] = t);
	}
	return n;
}
function Dr(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let e of t ?? []) typeof e == "object" && e?.entity && n.set(e.entity, e);
	return e.map((e) => typeof e == "string" ? n.get(e) ?? e : e);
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
				label: E(e, `option.${t}`)
			}))
		} }
	};
}
function Or(e, t, n) {
	return {
		name: t,
		selector: { select: {
			multiple: !0,
			mode: "dropdown",
			options: n.map((t) => ({
				value: t,
				label: E(e, `option.${t}`)
			}))
		} }
	};
}
function kr(e) {
	let t = {};
	for (let [n, r] of Object.entries(e)) r === "" || r == null || Array.isArray(r) && r.length === 0 ? t[n] = void 0 : t[n] = r;
	return t;
}
function Ar() {
	customElements.get("ha-form") || (window.loadCardHelpers?.().catch(() => void 0), customElements.get("hui-tile-card")?.getConfigElement?.());
}
//#endregion
//#region src/index.ts
var jr = "https://github.com/Yeelight/ha_yeelight_cards";
Mr();
function Mr() {
	customElements.get("ha-yeelight-card-editor") || customElements.define(Dn, Tr), customElements.get("yeelight-card-editor") || customElements.define(On, class extends Tr {});
	for (let e of H) customElements.get(e.tag) || customElements.define(e.tag, ur(e.kind)), Nr(e);
	Pr(), console.info("%c YEELIGHT CARDS %c Card Pack ", "color:white;background:#111;padding:2px 4px;border-radius:4px 0 0 4px", "color:white;background:#1976d2;padding:2px 4px;border-radius:0 4px 4px 0");
}
function Nr(e) {
	let t = customElements.get(e.tag);
	t && Object.defineProperties(t, {
		getConfigElement: {
			configurable: !0,
			value: () => kn(e)
		},
		getStubConfig: {
			configurable: !0,
			value: (t) => rn(e.type, Ot(t, e.domains))
		}
	});
}
function Pr() {
	let e = window.customCards ?? (window.customCards = []), t = new Set(H.map((e) => e.tag));
	for (let n = e.length - 1; n >= 0; --n) {
		let r = e[n];
		typeof r?.type == "string" && t.has(r.type) && e.splice(n, 1);
	}
	for (let t of H) e.push({
		type: t.tag,
		name: t.name,
		description: t.description,
		preview: !0,
		documentationURL: jr,
		getStubConfig: (e) => rn(t.type, Ot(e, t.domains)),
		getConfigElement: () => kn(t),
		getEntitySuggestion: (e, n) => Fr(e, n, t)
	});
}
function Fr(e, t, n) {
	return !e?.states?.[t] || !n.domains.includes(M(t)) || !Ir(e, t, n) ? null : {
		label: E(e, n.labelKey),
		config: {
			type: n.type,
			entity: t
		}
	};
}
function Ir(e, t, n) {
	let r = M(t);
	return kt(e.states[t], e) ? !0 : n.semantic === "light" ? r === "light" : n.semantic === "scene" ? [
		"scene",
		"button",
		"select"
	].includes(r) : n.semantic === "strip" ? r === "light" && /strip|led|rgb|color|gradient|灯带|彩光/i.test(t + " " + String(e.states[t].attributes?.friendly_name ?? "")) : n.semantic === "health" ? /lan|firmware|gateway|cloud|online|update|固件|网关|在线|局域网/i.test(t + " " + String(e.states[t].attributes?.friendly_name ?? "")) : !1;
}
//#endregion
export { H as CARD_DEFINITIONS };
