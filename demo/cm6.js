(function() {
	// node_modules/@marijn/find-cluster-break/src/index.js
	let rangeFrom = [];
	let rangeTo = [];
	(() => {
		let numbers = "lc,34,7n,7,7b,19,,,,2,,2,,,20,b,1c,l,g,,2t,7,2,6,2,2,,4,z,,u,r,2j,b,1m,9,9,,o,4,,9,,3,,5,17,3,1n,9,16,o,,x,1i,3,,i,,7,a,2,t,3,1k,,,7,2,2,2,3,9,,a,2,q,,2,3,1k,,,5,4,2,2,3,3,,u,2,3,,b,3,1k,,,8,,3,,3,k,2,m,6,,3,1k,,,7,2,2,2,3,7,3,a,2,u,,1n,5,3,3,,4,9,,14,5,1j,,,7,,3,,4,7,2,b,2,t,3,1k,,,7,,3,,4,7,2,b,2,f,,c,4,1j,2,,7,,3,,4,9,,a,2,t,3,1y,,4,6,,,,8,i,2,1p,,,8,c,8,2q,,,a,b,7,21,2,r,,,,,,4,2,1d,k,,2,5,b,,10,9,,2u,b,,6,n,4,4,3,g,4,d,,,3,6,,f,,jj,3,qa,4,s,3,t,2,u,2,1s,w,9,,19,3,,,39,2,y,,3a,c,4,c,63,5,1l,a,,,,,2,o,2,,1c,1a,2,c,k,5,1b,h,12,9,c,3,u,d,1k,e,1c,k,48,3,,l,4,,6,,2,3,5i,1s,ek,,5f,x,2da,3,3x,,2o,w,fe,6,2x,2,n9w,4,,a,w,2,28,2,7k,,3,,4,,n,5,4,,2b,2,1e,i,q,i,d,,12,8,p,d,18,4,1b,e,10,,1v,e,c,,8,2,1a,,1f,,,3,2,2,5,2,,,15,5,5,2,6k,8,,2,fn4,,kh,g,g,g,a6,2,gt,,6a,,45,5,1ae,3,,2,5,4,14,3,4,,4l,2,fx,4,1t,5,8t,2,25,6,1y,b,1d,4,3e,3,1h,f,15,,2,2,a,4,19,b,7,,1p,3,10,e,g,2,18,,c,3,1c,e,8,4,,2,2k,c,6,,2,,4d,c,l,4,1j,2,,7,2,2,2,3,9,,a,2,2,7,3,5,1v,9,,,2,,,4,,5,,,e,2,2a,i,n,,29,k,6j,7,2,9,r,2,2a,h,2y,d,2t,3,2,a,74,f,6t,6,,2,2,4,,,,2,3x,7,2,7,3,,s,a,14,7,,4,8,,9,b,1a,g,5i,8,5j,8,,8,2a,m,,e,3e,6,3,,,2,,7,,,1u,5,,2,,5,9n,4,9,2,,,1c,7,3,5,n,,44l,,6,f,8ug,i,1xc,5,1n,7,t4,,,1j,7,4,29,,b,2,f57,2,3mp,1a,2,n,f2,5,3,6,8,8,2,7,u,4,44,3,1iz,1j,4,1e,8,,e,,m,5,,f,11s,7,,h,2,7,,2,,5,2s,,4g,7,af,,1p,4,e4,4,72,2,6r,,2,,7,2,5,,d6,7,31,7,240,5".split(",").map((s) => s ? parseInt(s, 36) : 1);
		for (let i = 0, n = 0; i < numbers.length; i++) (i % 2 ? rangeTo : rangeFrom).push(n = n + numbers[i]);
	})();
	function isExtendingChar(code) {
		if (code < 768) return false;
		for (let from = 0, to = rangeFrom.length;;) {
			let mid = from + to >> 1;
			if (code < rangeFrom[mid]) to = mid;
			else if (code >= rangeTo[mid]) from = mid + 1;
			else return true;
			if (from == to) return false;
		}
	}
	function isRegionalIndicator(code) {
		return code >= 127462 && code <= 127487;
	}
	const ZWJ = 8205;
	function findClusterBreak$1(str, pos, forward = true, includeExtending = true) {
		return (forward ? nextClusterBreak : prevClusterBreak)(str, pos, includeExtending);
	}
	function nextClusterBreak(str, pos, includeExtending) {
		if (pos == str.length) return pos;
		if (pos && surrogateLow$1(str.charCodeAt(pos)) && surrogateHigh$1(str.charCodeAt(pos - 1))) pos--;
		let prev = codePointAt$1(str, pos);
		pos += codePointSize$1(prev);
		while (pos < str.length) {
			let next = codePointAt$1(str, pos);
			if (prev == ZWJ || next == ZWJ || includeExtending && isExtendingChar(next)) {
				pos += codePointSize$1(next);
				prev = next;
			} else if (isRegionalIndicator(next)) {
				let countBefore = 0, i = pos - 2;
				while (i >= 0 && isRegionalIndicator(codePointAt$1(str, i))) {
					countBefore++;
					i -= 2;
				}
				if (countBefore % 2 == 0) break;
				else pos += 2;
			} else break;
		}
		return pos;
	}
	function prevClusterBreak(str, pos, includeExtending) {
		while (pos > 1) {
			let found = nextClusterBreak(str, pos - 2, includeExtending);
			if (found < pos) return found;
			pos--;
		}
		return 0;
	}
	function codePointAt$1(str, pos) {
		let code0 = str.charCodeAt(pos);
		if (!surrogateHigh$1(code0) || pos + 1 == str.length) return code0;
		let code1 = str.charCodeAt(pos + 1);
		if (!surrogateLow$1(code1)) return code0;
		return (code0 - 55296 << 10) + (code1 - 56320) + 65536;
	}
	function surrogateLow$1(ch) {
		return ch >= 56320 && ch < 57344;
	}
	function surrogateHigh$1(ch) {
		return ch >= 55296 && ch < 56320;
	}
	function codePointSize$1(code) {
		return code < 65536 ? 1 : 2;
	}
	// node_modules/@codemirror/state/dist/index.js
	/**
	The data structure for documents. @nonabstract
	*/
	var Text = class Text {
		/**
		Get the line description around the given position.
		*/
		lineAt(pos) {
			if (pos < 0 || pos > this.length) throw new RangeError(`Invalid position ${pos} in document of length ${this.length}`);
			return this.lineInner(pos, false, 1, 0);
		}
		/**
		Get the description for the given (1-based) line number.
		*/
		line(n) {
			if (n < 1 || n > this.lines) throw new RangeError(`Invalid line number ${n} in ${this.lines}-line document`);
			return this.lineInner(n, true, 1, 0);
		}
		/**
		Replace a range of the text with the given content.
		*/
		replace(from, to, text) {
			[from, to] = clip(this, from, to);
			let parts = [];
			this.decompose(0, from, parts, 2);
			if (text.length) text.decompose(0, text.length, parts, 3);
			this.decompose(to, this.length, parts, 1);
			return TextNode.from(parts, this.length - (to - from) + text.length);
		}
		/**
		Append another document to this one.
		*/
		append(other) {
			return this.replace(this.length, this.length, other);
		}
		/**
		Retrieve the text between the given points.
		*/
		slice(from, to = this.length) {
			[from, to] = clip(this, from, to);
			let parts = [];
			this.decompose(from, to, parts, 0);
			return TextNode.from(parts, to - from);
		}
		/**
		Test whether this text is equal to another instance.
		*/
		eq(other) {
			if (other == this) return true;
			if (other.length != this.length || other.lines != this.lines) return false;
			let start = this.scanIdentical(other, 1), end = this.length - this.scanIdentical(other, -1);
			let a = new RawTextCursor(this), b = new RawTextCursor(other);
			for (let skip = start, pos = start;;) {
				a.next(skip);
				b.next(skip);
				skip = 0;
				if (a.lineBreak != b.lineBreak || a.done != b.done || a.value != b.value) return false;
				pos += a.value.length;
				if (a.done || pos >= end) return true;
			}
		}
		/**
		Iterate over the text. When `dir` is `-1`, iteration happens
		from end to start. This will return lines and the breaks between
		them as separate strings.
		*/
		iter(dir = 1) {
			return new RawTextCursor(this, dir);
		}
		/**
		Iterate over a range of the text. When `from` > `to`, the
		iterator will run in reverse.
		*/
		iterRange(from, to = this.length) {
			return new PartialTextCursor(this, from, to);
		}
		/**
		Return a cursor that iterates over the given range of lines,
		_without_ returning the line breaks between, and yielding empty
		strings for empty lines.
		
		When `from` and `to` are given, they should be 1-based line numbers.
		*/
		iterLines(from, to) {
			let inner;
			if (from == null) inner = this.iter();
			else {
				if (to == null) to = this.lines + 1;
				let start = this.line(from).from;
				inner = this.iterRange(start, Math.max(start, to == this.lines + 1 ? this.length : to <= 1 ? 0 : this.line(to - 1).to));
			}
			return new LineCursor(inner);
		}
		/**
		Return the document as a string, using newline characters to
		separate lines.
		*/
		toString() {
			return this.sliceString(0);
		}
		/**
		Convert the document to an array of lines (which can be
		deserialized again via [`Text.of`](https://codemirror.net/6/docs/ref/#state.Text^of)).
		*/
		toJSON() {
			let lines = [];
			this.flatten(lines);
			return lines;
		}
		/**
		@internal
		*/
		constructor() {}
		/**
		Create a `Text` instance for the given array of lines.
		*/
		static of(text) {
			if (text.length == 0) throw new RangeError("A document must have at least one line");
			if (text.length == 1 && !text[0]) return Text.empty;
			return text.length <= 32 ? new TextLeaf(text) : TextNode.from(TextLeaf.split(text, []));
		}
	};
	var TextLeaf = class TextLeaf extends Text {
		constructor(text, length = textLength(text)) {
			super();
			this.text = text;
			this.length = length;
		}
		get lines() {
			return this.text.length;
		}
		get children() {
			return null;
		}
		lineInner(target, isLine, line, offset) {
			for (let i = 0;; i++) {
				let string = this.text[i], end = offset + string.length;
				if ((isLine ? line : end) >= target) return new Line(offset, end, line, string);
				offset = end + 1;
				line++;
			}
		}
		decompose(from, to, target, open) {
			let text = from <= 0 && to >= this.length ? this : new TextLeaf(sliceText(this.text, from, to), Math.min(to, this.length) - Math.max(0, from));
			if (open & 1) {
				let prev = target.pop();
				let joined = appendText(text.text, prev.text.slice(), 0, text.length);
				if (joined.length <= 32) target.push(new TextLeaf(joined, prev.length + text.length));
				else {
					let mid = joined.length >> 1;
					target.push(new TextLeaf(joined.slice(0, mid)), new TextLeaf(joined.slice(mid)));
				}
			} else target.push(text);
		}
		replace(from, to, text) {
			if (!(text instanceof TextLeaf)) return super.replace(from, to, text);
			[from, to] = clip(this, from, to);
			let lines = appendText(this.text, appendText(text.text, sliceText(this.text, 0, from)), to);
			let newLen = this.length + text.length - (to - from);
			if (lines.length <= 32) return new TextLeaf(lines, newLen);
			return TextNode.from(TextLeaf.split(lines, []), newLen);
		}
		sliceString(from, to = this.length, lineSep = "\n") {
			[from, to] = clip(this, from, to);
			let result = "";
			for (let pos = 0, i = 0; pos <= to && i < this.text.length; i++) {
				let line = this.text[i], end = pos + line.length;
				if (pos > from && i) result += lineSep;
				if (from < end && to > pos) result += line.slice(Math.max(0, from - pos), to - pos);
				pos = end + 1;
			}
			return result;
		}
		flatten(target) {
			for (let line of this.text) target.push(line);
		}
		scanIdentical() {
			return 0;
		}
		static split(text, target) {
			let part = [], len = -1;
			for (let line of text) {
				part.push(line);
				len += line.length + 1;
				if (part.length == 32) {
					target.push(new TextLeaf(part, len));
					part = [];
					len = -1;
				}
			}
			if (len > -1) target.push(new TextLeaf(part, len));
			return target;
		}
	};
	var TextNode = class TextNode extends Text {
		constructor(children, length) {
			super();
			this.children = children;
			this.length = length;
			this.lines = 0;
			for (let child of children) this.lines += child.lines;
		}
		lineInner(target, isLine, line, offset) {
			for (let i = 0;; i++) {
				let child = this.children[i], end = offset + child.length, endLine = line + child.lines - 1;
				if ((isLine ? endLine : end) >= target) return child.lineInner(target, isLine, line, offset);
				offset = end + 1;
				line = endLine + 1;
			}
		}
		decompose(from, to, target, open) {
			for (let i = 0, pos = 0; pos <= to && i < this.children.length; i++) {
				let child = this.children[i], end = pos + child.length;
				if (from <= end && to >= pos) {
					let childOpen = open & ((pos <= from ? 1 : 0) | (end >= to ? 2 : 0));
					if (pos >= from && end <= to && !childOpen) target.push(child);
					else child.decompose(from - pos, to - pos, target, childOpen);
				}
				pos = end + 1;
			}
		}
		replace(from, to, text) {
			[from, to] = clip(this, from, to);
			if (text.lines < this.lines) for (let i = 0, pos = 0; i < this.children.length; i++) {
				let child = this.children[i], end = pos + child.length;
				if (from >= pos && to <= end) {
					let updated = child.replace(from - pos, to - pos, text);
					let totalLines = this.lines - child.lines + updated.lines;
					if (updated.lines < totalLines >> 4 && updated.lines > totalLines >> 6) {
						let copy = this.children.slice();
						copy[i] = updated;
						return new TextNode(copy, this.length - (to - from) + text.length);
					}
					return super.replace(pos, end, updated);
				}
				pos = end + 1;
			}
			return super.replace(from, to, text);
		}
		sliceString(from, to = this.length, lineSep = "\n") {
			[from, to] = clip(this, from, to);
			let result = "";
			for (let i = 0, pos = 0; i < this.children.length && pos <= to; i++) {
				let child = this.children[i], end = pos + child.length;
				if (pos > from && i) result += lineSep;
				if (from < end && to > pos) result += child.sliceString(from - pos, to - pos, lineSep);
				pos = end + 1;
			}
			return result;
		}
		flatten(target) {
			for (let child of this.children) child.flatten(target);
		}
		scanIdentical(other, dir) {
			if (!(other instanceof TextNode)) return 0;
			let length = 0;
			let [iA, iB, eA, eB] = dir > 0 ? [
				0,
				0,
				this.children.length,
				other.children.length
			] : [
				this.children.length - 1,
				other.children.length - 1,
				-1,
				-1
			];
			for (;; iA += dir, iB += dir) {
				if (iA == eA || iB == eB) return length;
				let chA = this.children[iA], chB = other.children[iB];
				if (chA != chB) return length + chA.scanIdentical(chB, dir);
				length += chA.length + 1;
			}
		}
		static from(children, length = children.reduce((l, ch) => l + ch.length + 1, -1)) {
			let lines = 0;
			for (let ch of children) lines += ch.lines;
			if (lines < 32) {
				let flat = [];
				for (let ch of children) ch.flatten(flat);
				return new TextLeaf(flat, length);
			}
			let chunk = Math.max(32, lines >> 5), maxChunk = chunk << 1, minChunk = chunk >> 1;
			let chunked = [], currentLines = 0, currentLen = -1, currentChunk = [];
			function add(child) {
				let last;
				if (child.lines > maxChunk && child instanceof TextNode) for (let node of child.children) add(node);
				else if (child.lines > minChunk && (currentLines > minChunk || !currentLines)) {
					flush();
					chunked.push(child);
				} else if (child instanceof TextLeaf && currentLines && (last = currentChunk[currentChunk.length - 1]) instanceof TextLeaf && child.lines + last.lines <= 32) {
					currentLines += child.lines;
					currentLen += child.length + 1;
					currentChunk[currentChunk.length - 1] = new TextLeaf(last.text.concat(child.text), last.length + 1 + child.length);
				} else {
					if (currentLines + child.lines > chunk) flush();
					currentLines += child.lines;
					currentLen += child.length + 1;
					currentChunk.push(child);
				}
			}
			function flush() {
				if (currentLines == 0) return;
				chunked.push(currentChunk.length == 1 ? currentChunk[0] : TextNode.from(currentChunk, currentLen));
				currentLen = -1;
				currentLines = currentChunk.length = 0;
			}
			for (let child of children) add(child);
			flush();
			return chunked.length == 1 ? chunked[0] : new TextNode(chunked, length);
		}
	};
	Text.empty = /*@__PURE__*/ new TextLeaf([""], 0);
	function textLength(text) {
		let length = -1;
		for (let line of text) length += line.length + 1;
		return length;
	}
	function appendText(text, target, from = 0, to = 1e9) {
		for (let pos = 0, i = 0, first = true; i < text.length && pos <= to; i++) {
			let line = text[i], end = pos + line.length;
			if (end >= from) {
				if (end > to) line = line.slice(0, to - pos);
				if (pos < from) line = line.slice(from - pos);
				if (first) {
					target[target.length - 1] += line;
					first = false;
				} else target.push(line);
			}
			pos = end + 1;
		}
		return target;
	}
	function sliceText(text, from, to) {
		return appendText(text, [""], from, to);
	}
	var RawTextCursor = class {
		constructor(text, dir = 1) {
			this.dir = dir;
			this.done = false;
			this.lineBreak = false;
			this.value = "";
			this.nodes = [text];
			this.offsets = [dir > 0 ? 1 : (text instanceof TextLeaf ? text.text.length : text.children.length) << 1];
		}
		nextInner(skip, dir) {
			this.done = this.lineBreak = false;
			for (;;) {
				let last = this.nodes.length - 1;
				let top = this.nodes[last], offsetValue = this.offsets[last], offset = offsetValue >> 1;
				let size = top instanceof TextLeaf ? top.text.length : top.children.length;
				if (offset == (dir > 0 ? size : 0)) {
					if (last == 0) {
						this.done = true;
						this.value = "";
						return this;
					}
					if (dir > 0) this.offsets[last - 1]++;
					this.nodes.pop();
					this.offsets.pop();
				} else if ((offsetValue & 1) == (dir > 0 ? 0 : 1)) {
					this.offsets[last] += dir;
					if (skip == 0) {
						this.lineBreak = true;
						this.value = "\n";
						return this;
					}
					skip--;
				} else if (top instanceof TextLeaf) {
					let next = top.text[offset + (dir < 0 ? -1 : 0)];
					this.offsets[last] += dir;
					if (next.length > Math.max(0, skip)) {
						this.value = skip == 0 ? next : dir > 0 ? next.slice(skip) : next.slice(0, next.length - skip);
						return this;
					}
					skip -= next.length;
				} else {
					let next = top.children[offset + (dir < 0 ? -1 : 0)];
					if (skip > next.length) {
						skip -= next.length;
						this.offsets[last] += dir;
					} else {
						if (dir < 0) this.offsets[last]--;
						this.nodes.push(next);
						this.offsets.push(dir > 0 ? 1 : (next instanceof TextLeaf ? next.text.length : next.children.length) << 1);
					}
				}
			}
		}
		next(skip = 0) {
			if (skip < 0) {
				this.nextInner(-skip, -this.dir);
				skip = this.value.length;
			}
			return this.nextInner(skip, this.dir);
		}
	};
	var PartialTextCursor = class {
		constructor(text, start, end) {
			this.value = "";
			this.done = false;
			this.cursor = new RawTextCursor(text, start > end ? -1 : 1);
			this.pos = start > end ? text.length : 0;
			this.from = Math.min(start, end);
			this.to = Math.max(start, end);
		}
		nextInner(skip, dir) {
			if (dir < 0 ? this.pos <= this.from : this.pos >= this.to) {
				this.value = "";
				this.done = true;
				return this;
			}
			skip += Math.max(0, dir < 0 ? this.pos - this.to : this.from - this.pos);
			let limit = dir < 0 ? this.pos - this.from : this.to - this.pos;
			if (skip > limit) skip = limit;
			limit -= skip;
			let { value } = this.cursor.next(skip);
			this.pos += (value.length + skip) * dir;
			this.value = value.length <= limit ? value : dir < 0 ? value.slice(value.length - limit) : value.slice(0, limit);
			this.done = !this.value;
			return this;
		}
		next(skip = 0) {
			if (skip < 0) skip = Math.max(skip, this.from - this.pos);
			else if (skip > 0) skip = Math.min(skip, this.to - this.pos);
			return this.nextInner(skip, this.cursor.dir);
		}
		get lineBreak() {
			return this.cursor.lineBreak && this.value != "";
		}
	};
	var LineCursor = class {
		constructor(inner) {
			this.inner = inner;
			this.afterBreak = true;
			this.value = "";
			this.done = false;
		}
		next(skip = 0) {
			let { done, lineBreak, value } = this.inner.next(skip);
			if (done && this.afterBreak) {
				this.value = "";
				this.afterBreak = false;
			} else if (done) {
				this.done = true;
				this.value = "";
			} else if (lineBreak) {
				if (this.afterBreak) this.value = "";
				else {
					this.afterBreak = true;
					this.next();
				}
			} else {
				this.value = value;
				this.afterBreak = false;
			}
			return this;
		}
		get lineBreak() {
			return false;
		}
	};
	if (typeof Symbol != "undefined") {
		Text.prototype[Symbol.iterator] = function() {
			return this.iter();
		};
		RawTextCursor.prototype[Symbol.iterator] = PartialTextCursor.prototype[Symbol.iterator] = LineCursor.prototype[Symbol.iterator] = function() {
			return this;
		};
	}
	/**
	This type describes a line in the document. It is created
	on-demand when lines are [queried](https://codemirror.net/6/docs/ref/#state.Text.lineAt).
	*/
	var Line = class {
		/**
		@internal
		*/
		constructor(from, to, number, text) {
			this.from = from;
			this.to = to;
			this.number = number;
			this.text = text;
		}
		/**
		The length of the line (not including any line break after it).
		*/
		get length() {
			return this.to - this.from;
		}
	};
	function clip(text, from, to) {
		from = Math.max(0, Math.min(text.length, from));
		return [from, Math.max(from, Math.min(text.length, to))];
	}
	/**
	Returns a next grapheme cluster break _after_ (not equal to)
	`pos`, if `forward` is true, or before otherwise. Returns `pos`
	itself if no further cluster break is available in the string.
	Moves across surrogate pairs, extending characters (when
	`includeExtending` is true), characters joined with zero-width
	joiners, and flag emoji.
	*/
	function findClusterBreak(str, pos, forward = true, includeExtending = true) {
		return findClusterBreak$1(str, pos, forward, includeExtending);
	}
	function surrogateLow(ch) {
		return ch >= 56320 && ch < 57344;
	}
	function surrogateHigh(ch) {
		return ch >= 55296 && ch < 56320;
	}
	/**
	Find the code point at the given position in a string (like the
	[`codePointAt`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/codePointAt)
	string method).
	*/
	function codePointAt(str, pos) {
		let code0 = str.charCodeAt(pos);
		if (!surrogateHigh(code0) || pos + 1 == str.length) return code0;
		let code1 = str.charCodeAt(pos + 1);
		if (!surrogateLow(code1)) return code0;
		return (code0 - 55296 << 10) + (code1 - 56320) + 65536;
	}
	/**
	The amount of positions a character takes up in a JavaScript string.
	*/
	function codePointSize(code) {
		return code < 65536 ? 1 : 2;
	}
	const DefaultSplit = /\r\n?|\n/;
	/**
	Distinguishes different ways in which positions can be mapped.
	*/
	var MapMode = /*@__PURE__*/ (function(MapMode) {
		/**
		Map a position to a valid new position, even when its context
		was deleted.
		*/
		MapMode[MapMode["Simple"] = 0] = "Simple";
		/**
		Return null if deletion happens across the position.
		*/
		MapMode[MapMode["TrackDel"] = 1] = "TrackDel";
		/**
		Return null if the character _before_ the position is deleted.
		*/
		MapMode[MapMode["TrackBefore"] = 2] = "TrackBefore";
		/**
		Return null if the character _after_ the position is deleted.
		*/
		MapMode[MapMode["TrackAfter"] = 3] = "TrackAfter";
		return MapMode;
	})(MapMode || (MapMode = {}));
	/**
	A change description is a variant of [change set](https://codemirror.net/6/docs/ref/#state.ChangeSet)
	that doesn't store the inserted text. As such, it can't be
	applied, but is cheaper to store and manipulate.
	*/
	var ChangeDesc = class ChangeDesc {
		/**
		@internal
		*/
		constructor(sections) {
			this.sections = sections;
		}
		/**
		The length of the document before the change.
		*/
		get length() {
			let result = 0;
			for (let i = 0; i < this.sections.length; i += 2) result += this.sections[i];
			return result;
		}
		/**
		The length of the document after the change.
		*/
		get newLength() {
			let result = 0;
			for (let i = 0; i < this.sections.length; i += 2) {
				let ins = this.sections[i + 1];
				result += ins < 0 ? this.sections[i] : ins;
			}
			return result;
		}
		/**
		False when there are actual changes in this set.
		*/
		get empty() {
			return this.sections.length == 0 || this.sections.length == 2 && this.sections[1] < 0;
		}
		/**
		Iterate over the unchanged parts left by these changes. `posA`
		provides the position of the range in the old document, `posB`
		the new position in the changed document.
		*/
		iterGaps(f) {
			for (let i = 0, posA = 0, posB = 0; i < this.sections.length;) {
				let len = this.sections[i++], ins = this.sections[i++];
				if (ins < 0) {
					f(posA, posB, len);
					posB += len;
				} else posB += ins;
				posA += len;
			}
		}
		/**
		Iterate over the ranges changed by these changes. (See
		[`ChangeSet.iterChanges`](https://codemirror.net/6/docs/ref/#state.ChangeSet.iterChanges) for a
		variant that also provides you with the inserted text.)
		`fromA`/`toA` provides the extent of the change in the starting
		document, `fromB`/`toB` the extent of the replacement in the
		changed document.
		
		When `individual` is true, adjacent changes (which are kept
		separate for [position mapping](https://codemirror.net/6/docs/ref/#state.ChangeDesc.mapPos)) are
		reported separately.
		*/
		iterChangedRanges(f, individual = false) {
			iterChanges(this, f, individual);
		}
		/**
		Get a description of the inverted form of these changes.
		*/
		get invertedDesc() {
			let sections = [];
			for (let i = 0; i < this.sections.length;) {
				let len = this.sections[i++], ins = this.sections[i++];
				if (ins < 0) sections.push(len, ins);
				else sections.push(ins, len);
			}
			return new ChangeDesc(sections);
		}
		/**
		Compute the combined effect of applying another set of changes
		after this one. The length of the document after this set should
		match the length before `other`.
		*/
		composeDesc(other) {
			return this.empty ? other : other.empty ? this : composeSets(this, other);
		}
		/**
		Map this description, which should start with the same document
		as `other`, over another set of changes, so that it can be
		applied after it. When `before` is true, map as if the changes
		in `this` happened before the ones in `other`.
		*/
		mapDesc(other, before = false) {
			return other.empty ? this : mapSet(this, other, before);
		}
		mapPos(pos, assoc = -1, mode = MapMode.Simple) {
			let posA = 0, posB = 0;
			for (let i = 0; i < this.sections.length;) {
				let len = this.sections[i++], ins = this.sections[i++], endA = posA + len;
				if (ins < 0) {
					if (endA > pos) return posB + (pos - posA);
					posB += len;
				} else {
					if (mode != MapMode.Simple && endA >= pos && (mode == MapMode.TrackDel && posA < pos && endA > pos || mode == MapMode.TrackBefore && posA < pos || mode == MapMode.TrackAfter && endA > pos)) return null;
					if (endA > pos || endA == pos && assoc < 0 && !len) return pos == posA || assoc < 0 ? posB : posB + ins;
					posB += ins;
				}
				posA = endA;
			}
			if (pos > posA) throw new RangeError(`Position ${pos} is out of range for changeset of length ${posA}`);
			return posB;
		}
		/**
		Check whether these changes touch a given range. When one of the
		changes entirely covers the range, the string `"cover"` is
		returned.
		*/
		touchesRange(from, to = from) {
			for (let i = 0, pos = 0; i < this.sections.length && pos <= to;) {
				let len = this.sections[i++], ins = this.sections[i++], end = pos + len;
				if (ins >= 0 && pos <= to && end >= from) return pos < from && end > to ? "cover" : true;
				pos = end;
			}
			return false;
		}
		/**
		@internal
		*/
		toString() {
			let result = "";
			for (let i = 0; i < this.sections.length;) {
				let len = this.sections[i++], ins = this.sections[i++];
				result += (result ? " " : "") + len + (ins >= 0 ? ":" + ins : "");
			}
			return result;
		}
		/**
		Serialize this change desc to a JSON-representable value.
		*/
		toJSON() {
			return this.sections;
		}
		/**
		Create a change desc from its JSON representation (as produced
		by [`toJSON`](https://codemirror.net/6/docs/ref/#state.ChangeDesc.toJSON).
		*/
		static fromJSON(json) {
			if (!Array.isArray(json) || json.length % 2 || json.some((a) => typeof a != "number")) throw new RangeError("Invalid JSON representation of ChangeDesc");
			return new ChangeDesc(json);
		}
		/**
		@internal
		*/
		static create(sections) {
			return new ChangeDesc(sections);
		}
	};
	/**
	A change set represents a group of modifications to a document. It
	stores the document length, and can only be applied to documents
	with exactly that length.
	*/
	var ChangeSet = class ChangeSet extends ChangeDesc {
		constructor(sections, inserted) {
			super(sections);
			this.inserted = inserted;
		}
		/**
		Apply the changes to a document, returning the modified
		document.
		*/
		apply(doc) {
			if (this.length != doc.length) throw new RangeError("Applying change set to a document with the wrong length");
			iterChanges(this, (fromA, toA, fromB, _toB, text) => doc = doc.replace(fromB, fromB + (toA - fromA), text), false);
			return doc;
		}
		mapDesc(other, before = false) {
			return mapSet(this, other, before, true);
		}
		/**
		Given the document as it existed _before_ the changes, return a
		change set that represents the inverse of this set, which could
		be used to go from the document created by the changes back to
		the document as it existed before the changes.
		*/
		invert(doc) {
			let sections = this.sections.slice(), inserted = [];
			for (let i = 0, pos = 0; i < sections.length; i += 2) {
				let len = sections[i], ins = sections[i + 1];
				if (ins >= 0) {
					sections[i] = ins;
					sections[i + 1] = len;
					let index = i >> 1;
					while (inserted.length < index) inserted.push(Text.empty);
					inserted.push(len ? doc.slice(pos, pos + len) : Text.empty);
				}
				pos += len;
			}
			return new ChangeSet(sections, inserted);
		}
		/**
		Combine two subsequent change sets into a single set. `other`
		must start in the document produced by `this`. If `this` goes
		`docA` → `docB` and `other` represents `docB` → `docC`, the
		returned value will represent the change `docA` → `docC`.
		*/
		compose(other) {
			return this.empty ? other : other.empty ? this : composeSets(this, other, true);
		}
		/**
		Given another change set starting in the same document, maps this
		change set over the other, producing a new change set that can be
		applied to the document produced by applying `other`. When
		`before` is `true`, order changes as if `this` comes before
		`other`, otherwise (the default) treat `other` as coming first.
		
		Given two changes `A` and `B`, `A.compose(B.map(A))` and
		`B.compose(A.map(B, true))` will produce the same document. This
		provides a basic form of [operational
		transformation](https://en.wikipedia.org/wiki/Operational_transformation),
		and can be used for collaborative editing.
		*/
		map(other, before = false) {
			return other.empty ? this : mapSet(this, other, before, true);
		}
		/**
		Iterate over the changed ranges in the document, calling `f` for
		each, with the range in the original document (`fromA`-`toA`)
		and the range that replaces it in the new document
		(`fromB`-`toB`).
		
		When `individual` is true, adjacent changes are reported
		separately.
		*/
		iterChanges(f, individual = false) {
			iterChanges(this, f, individual);
		}
		/**
		Get a [change description](https://codemirror.net/6/docs/ref/#state.ChangeDesc) for this change
		set.
		*/
		get desc() {
			return ChangeDesc.create(this.sections);
		}
		/**
		@internal
		*/
		filter(ranges) {
			let resultSections = [], resultInserted = [], filteredSections = [];
			let iter = new SectionIter(this);
			done: for (let i = 0, pos = 0;;) {
				let next = i == ranges.length ? 1e9 : ranges[i++];
				while (pos < next || pos == next && iter.len == 0) {
					if (iter.done) break done;
					let len = Math.min(iter.len, next - pos);
					addSection(filteredSections, len, -1);
					let ins = iter.ins == -1 ? -1 : iter.off == 0 ? iter.ins : 0;
					addSection(resultSections, len, ins);
					if (ins > 0) addInsert(resultInserted, resultSections, iter.text);
					iter.forward(len);
					pos += len;
				}
				let end = ranges[i++];
				while (pos < end) {
					if (iter.done) break done;
					let len = Math.min(iter.len, end - pos);
					addSection(resultSections, len, -1);
					addSection(filteredSections, len, iter.ins == -1 ? -1 : iter.off == 0 ? iter.ins : 0);
					iter.forward(len);
					pos += len;
				}
			}
			return {
				changes: new ChangeSet(resultSections, resultInserted),
				filtered: ChangeDesc.create(filteredSections)
			};
		}
		/**
		Serialize this change set to a JSON-representable value.
		*/
		toJSON() {
			let parts = [];
			for (let i = 0; i < this.sections.length; i += 2) {
				let len = this.sections[i], ins = this.sections[i + 1];
				if (ins < 0) parts.push(len);
				else if (ins == 0) parts.push([len]);
				else parts.push([len].concat(this.inserted[i >> 1].toJSON()));
			}
			return parts;
		}
		/**
		Create a change set for the given changes, for a document of the
		given length, using `lineSep` as line separator.
		*/
		static of(changes, length, lineSep) {
			let sections = [], inserted = [], pos = 0;
			let total = null;
			function flush(force = false) {
				if (!force && !sections.length) return;
				if (pos < length) addSection(sections, length - pos, -1);
				let set = new ChangeSet(sections, inserted);
				total = total ? total.compose(set.map(total)) : set;
				sections = [];
				inserted = [];
				pos = 0;
			}
			function process(spec) {
				if (Array.isArray(spec)) for (let sub of spec) process(sub);
				else if (spec instanceof ChangeSet) {
					if (spec.length != length) throw new RangeError(`Mismatched change set length (got ${spec.length}, expected ${length})`);
					flush();
					total = total ? total.compose(spec.map(total)) : spec;
				} else {
					let { from, to = from, insert } = spec;
					if (from > to || from < 0 || to > length) throw new RangeError(`Invalid change range ${from} to ${to} (in doc of length ${length})`);
					let insText = !insert ? Text.empty : typeof insert == "string" ? Text.of(insert.split(lineSep || DefaultSplit)) : insert;
					let insLen = insText.length;
					if (from == to && insLen == 0) return;
					if (from < pos) flush();
					if (from > pos) addSection(sections, from - pos, -1);
					addSection(sections, to - from, insLen);
					addInsert(inserted, sections, insText);
					pos = to;
				}
			}
			process(changes);
			flush(!total);
			return total;
		}
		/**
		Create an empty changeset of the given length.
		*/
		static empty(length) {
			return new ChangeSet(length ? [length, -1] : [], []);
		}
		/**
		Create a changeset from its JSON representation (as produced by
		[`toJSON`](https://codemirror.net/6/docs/ref/#state.ChangeSet.toJSON).
		*/
		static fromJSON(json) {
			if (!Array.isArray(json)) throw new RangeError("Invalid JSON representation of ChangeSet");
			let sections = [], inserted = [];
			for (let i = 0; i < json.length; i++) {
				let part = json[i];
				if (typeof part == "number") sections.push(part, -1);
				else if (!Array.isArray(part) || typeof part[0] != "number" || part.some((e, i) => i && typeof e != "string")) throw new RangeError("Invalid JSON representation of ChangeSet");
				else if (part.length == 1) sections.push(part[0], 0);
				else {
					while (inserted.length < i) inserted.push(Text.empty);
					inserted[i] = Text.of(part.slice(1));
					sections.push(part[0], inserted[i].length);
				}
			}
			return new ChangeSet(sections, inserted);
		}
		/**
		@internal
		*/
		static createSet(sections, inserted) {
			return new ChangeSet(sections, inserted);
		}
	};
	function addSection(sections, len, ins, forceJoin = false) {
		if (len == 0 && ins <= 0) return;
		let last = sections.length - 2;
		if (last >= 0 && ins <= 0 && ins == sections[last + 1]) sections[last] += len;
		else if (last >= 0 && len == 0 && sections[last] == 0) sections[last + 1] += ins;
		else if (forceJoin) {
			sections[last] += len;
			sections[last + 1] += ins;
		} else sections.push(len, ins);
	}
	function addInsert(values, sections, value) {
		if (value.length == 0) return;
		let index = sections.length - 2 >> 1;
		if (index < values.length) values[values.length - 1] = values[values.length - 1].append(value);
		else {
			while (values.length < index) values.push(Text.empty);
			values.push(value);
		}
	}
	function iterChanges(desc, f, individual) {
		let inserted = desc.inserted;
		for (let posA = 0, posB = 0, i = 0; i < desc.sections.length;) {
			let len = desc.sections[i++], ins = desc.sections[i++];
			if (ins < 0) {
				posA += len;
				posB += len;
			} else {
				let endA = posA, endB = posB, text = Text.empty;
				for (;;) {
					endA += len;
					endB += ins;
					if (ins && inserted) text = text.append(inserted[i - 2 >> 1]);
					if (individual || i == desc.sections.length || desc.sections[i + 1] < 0) break;
					len = desc.sections[i++];
					ins = desc.sections[i++];
				}
				f(posA, endA, posB, endB, text);
				posA = endA;
				posB = endB;
			}
		}
	}
	function mapSet(setA, setB, before, mkSet = false) {
		let sections = [], insert = mkSet ? [] : null;
		let a = new SectionIter(setA), b = new SectionIter(setB);
		for (let inserted = -1;;) if (a.done && b.len || b.done && a.len) throw new Error("Mismatched change set lengths");
		else if (a.ins == -1 && b.ins == -1) {
			let len = Math.min(a.len, b.len);
			addSection(sections, len, -1);
			a.forward(len);
			b.forward(len);
		} else if (b.ins >= 0 && (a.ins < 0 || inserted == a.i || a.off == 0 && (b.len < a.len || b.len == a.len && !before))) {
			let len = b.len;
			addSection(sections, b.ins, -1);
			while (len) {
				let piece = Math.min(a.len, len);
				if (a.ins >= 0 && inserted < a.i && a.len <= piece) {
					addSection(sections, 0, a.ins);
					if (insert) addInsert(insert, sections, a.text);
					inserted = a.i;
				}
				a.forward(piece);
				len -= piece;
			}
			b.next();
		} else if (a.ins >= 0) {
			let len = 0, left = a.len;
			while (left) if (b.ins == -1) {
				let piece = Math.min(left, b.len);
				len += piece;
				left -= piece;
				b.forward(piece);
			} else if (b.ins == 0 && b.len < left) {
				left -= b.len;
				b.next();
			} else break;
			addSection(sections, len, inserted < a.i ? a.ins : 0);
			if (insert && inserted < a.i) addInsert(insert, sections, a.text);
			inserted = a.i;
			a.forward(a.len - left);
		} else if (a.done && b.done) return insert ? ChangeSet.createSet(sections, insert) : ChangeDesc.create(sections);
		else throw new Error("Mismatched change set lengths");
	}
	function composeSets(setA, setB, mkSet = false) {
		let sections = [];
		let insert = mkSet ? [] : null;
		let a = new SectionIter(setA), b = new SectionIter(setB);
		for (let open = false;;) if (a.done && b.done) return insert ? ChangeSet.createSet(sections, insert) : ChangeDesc.create(sections);
		else if (a.ins == 0) {
			addSection(sections, a.len, 0, open);
			a.next();
		} else if (b.len == 0 && !b.done) {
			addSection(sections, 0, b.ins, open);
			if (insert) addInsert(insert, sections, b.text);
			b.next();
		} else if (a.done || b.done) throw new Error("Mismatched change set lengths");
		else {
			let len = Math.min(a.len2, b.len), sectionLen = sections.length;
			if (a.ins == -1) {
				let insB = b.ins == -1 ? -1 : b.off ? 0 : b.ins;
				addSection(sections, len, insB, open);
				if (insert && insB) addInsert(insert, sections, b.text);
			} else if (b.ins == -1) {
				addSection(sections, a.off ? 0 : a.len, len, open);
				if (insert) addInsert(insert, sections, a.textBit(len));
			} else {
				addSection(sections, a.off ? 0 : a.len, b.off ? 0 : b.ins, open);
				if (insert && !b.off) addInsert(insert, sections, b.text);
			}
			open = (a.ins > len || b.ins >= 0 && b.len > len) && (open || sections.length > sectionLen);
			a.forward2(len);
			b.forward(len);
		}
	}
	var SectionIter = class {
		constructor(set) {
			this.set = set;
			this.i = 0;
			this.next();
		}
		next() {
			let { sections } = this.set;
			if (this.i < sections.length) {
				this.len = sections[this.i++];
				this.ins = sections[this.i++];
			} else {
				this.len = 0;
				this.ins = -2;
			}
			this.off = 0;
		}
		get done() {
			return this.ins == -2;
		}
		get len2() {
			return this.ins < 0 ? this.len : this.ins;
		}
		get text() {
			let { inserted } = this.set, index = this.i - 2 >> 1;
			return index >= inserted.length ? Text.empty : inserted[index];
		}
		textBit(len) {
			let { inserted } = this.set, index = this.i - 2 >> 1;
			return index >= inserted.length && !len ? Text.empty : inserted[index].slice(this.off, len == null ? void 0 : this.off + len);
		}
		forward(len) {
			if (len == this.len) this.next();
			else {
				this.len -= len;
				this.off += len;
			}
		}
		forward2(len) {
			if (this.ins == -1) this.forward(len);
			else if (len == this.ins) this.next();
			else {
				this.ins -= len;
				this.off += len;
			}
		}
	};
	/**
	A single selection range. When
	[`allowMultipleSelections`](https://codemirror.net/6/docs/ref/#state.EditorState^allowMultipleSelections)
	is enabled, a [selection](https://codemirror.net/6/docs/ref/#state.EditorSelection) may hold
	multiple ranges. By default, selections hold exactly one range.
	*/
	var SelectionRange = class SelectionRange {
		constructor(from, to, flags, goalColumn) {
			this.from = from;
			this.to = to;
			this.flags = flags;
			this.goalColumn = goalColumn;
		}
		/**
		The anchor of the range—the side that doesn't move when you
		extend it.
		*/
		get anchor() {
			return this.flags & 32 ? this.to : this.from;
		}
		/**
		The head of the range, which is moved when the range is
		[extended](https://codemirror.net/6/docs/ref/#state.SelectionRange.extend).
		*/
		get head() {
			return this.flags & 32 ? this.from : this.to;
		}
		/**
		True when `anchor` and `head` are at the same position.
		*/
		get empty() {
			return this.from == this.to;
		}
		/**
		If this is a cursor that is explicitly associated with the
		character on one of its sides, this returns the side. -1 means
		the character before its position, 1 the character after, and 0
		means no association.
		*/
		get assoc() {
			return this.flags & 8 ? -1 : this.flags & 16 ? 1 : 0;
		}
		/**
		A flag that, when set, makes some selection-extending commands
		treat the range's head and anchor as exchangeable, so that for
		example Shift-ArrowUp will make the lower side of the selection
		the anchor, even if that was the head before. Used to implement
		MacOS-style undirectional selections.
		*/
		get undirectional() {
			return (this.flags & 64) > 0;
		}
		/**
		The bidirectional text level associated with this cursor, if
		any.
		*/
		get bidiLevel() {
			let level = this.flags & 7;
			return level == 7 ? null : level;
		}
		/**
		Map this range through a change, producing a valid range in the
		updated document.
		*/
		map(change, assoc = -1) {
			let from, to;
			if (this.empty) from = to = change.mapPos(this.from, assoc);
			else {
				from = change.mapPos(this.from, 1);
				to = change.mapPos(this.to, -1);
			}
			return from == this.from && to == this.to ? this : new SelectionRange(from, to, this.flags, this.goalColumn);
		}
		/**
		Extend this range to cover at least `from` to `to`.
		*/
		extend(from, to = from, assoc = 0) {
			if (from <= this.anchor && to >= this.anchor) return EditorSelection.range(from, to, void 0, void 0, assoc);
			let head = Math.abs(from - this.anchor) > Math.abs(to - this.anchor) ? from : to;
			return EditorSelection.range(this.anchor, head, void 0, void 0, assoc);
		}
		/**
		Compare this range to another range.
		*/
		eq(other, includeAssoc = false) {
			return this.anchor == other.anchor && this.head == other.head && this.goalColumn == other.goalColumn && (!includeAssoc || !this.empty || this.assoc == other.assoc);
		}
		/**
		Return a JSON-serializable object representing the range.
		*/
		toJSON() {
			return {
				anchor: this.anchor,
				head: this.head
			};
		}
		/**
		Convert a JSON representation of a range to a `SelectionRange`
		instance.
		*/
		static fromJSON(json) {
			if (!json || typeof json.anchor != "number" || typeof json.head != "number") throw new RangeError("Invalid JSON representation for SelectionRange");
			return EditorSelection.range(json.anchor, json.head);
		}
		/**
		@internal
		*/
		static create(from, to, flags, goalColumn) {
			return new SelectionRange(from, to, flags, goalColumn);
		}
	};
	/**
	An editor selection holds one or more selection ranges.
	*/
	var EditorSelection = class EditorSelection {
		constructor(ranges, mainIndex) {
			this.ranges = ranges;
			this.mainIndex = mainIndex;
		}
		/**
		Map a selection through a change. Used to adjust the selection
		position for changes.
		*/
		map(change, assoc = -1) {
			if (change.empty) return this;
			return EditorSelection.create(this.ranges.map((r) => r.map(change, assoc)), this.mainIndex);
		}
		/**
		Compare this selection to another selection. By default, ranges
		are compared only by position. When `includeAssoc` is true,
		cursor ranges must also have the same
		[`assoc`](https://codemirror.net/6/docs/ref/#state.SelectionRange.assoc) value.
		*/
		eq(other, includeAssoc = false) {
			if (this.ranges.length != other.ranges.length || this.mainIndex != other.mainIndex) return false;
			for (let i = 0; i < this.ranges.length; i++) if (!this.ranges[i].eq(other.ranges[i], includeAssoc)) return false;
			return true;
		}
		/**
		Get the primary selection range. Usually, you should make sure
		your code applies to _all_ ranges, by using methods like
		[`changeByRange`](https://codemirror.net/6/docs/ref/#state.EditorState.changeByRange).
		*/
		get main() {
			return this.ranges[this.mainIndex];
		}
		/**
		Make sure the selection only has one range. Returns a selection
		holding only the main range from this selection.
		*/
		asSingle() {
			return this.ranges.length == 1 ? this : new EditorSelection([this.main], 0);
		}
		/**
		Extend this selection with an extra range.
		*/
		addRange(range, main = true) {
			return EditorSelection.create([range].concat(this.ranges), main ? 0 : this.mainIndex + 1);
		}
		/**
		Replace a given range with another range, and then normalize the
		selection to merge and sort ranges if necessary.
		*/
		replaceRange(range, which = this.mainIndex) {
			let ranges = this.ranges.slice();
			ranges[which] = range;
			return EditorSelection.create(ranges, this.mainIndex);
		}
		/**
		Convert this selection to an object that can be serialized to
		JSON.
		*/
		toJSON() {
			return {
				ranges: this.ranges.map((r) => r.toJSON()),
				main: this.mainIndex
			};
		}
		/**
		Create a selection from a JSON representation.
		*/
		static fromJSON(json) {
			if (!json || !Array.isArray(json.ranges) || typeof json.main != "number" || json.main >= json.ranges.length) throw new RangeError("Invalid JSON representation for EditorSelection");
			return new EditorSelection(json.ranges.map((r) => SelectionRange.fromJSON(r)), json.main);
		}
		/**
		Create a selection holding a single range.
		*/
		static single(anchor, head = anchor) {
			return new EditorSelection([EditorSelection.range(anchor, head)], 0);
		}
		/**
		Sort and merge the given set of ranges, creating a valid
		selection.
		*/
		static create(ranges, mainIndex = 0) {
			if (ranges.length == 0) throw new RangeError("A selection needs at least one range");
			for (let pos = 0, i = 0; i < ranges.length; i++) {
				let range = ranges[i];
				if (range.empty ? range.from <= pos : range.from < pos) return EditorSelection.normalized(ranges.slice(), mainIndex);
				pos = range.to;
			}
			return new EditorSelection(ranges, mainIndex);
		}
		/**
		Create a cursor selection range at the given position. You can
		safely ignore the optional arguments in most situations.
		*/
		static cursor(pos, assoc = 0, bidiLevel, goalColumn) {
			return SelectionRange.create(pos, pos, (assoc == 0 ? 0 : assoc < 0 ? 8 : 16) | (bidiLevel == null ? 7 : Math.min(6, bidiLevel)), goalColumn);
		}
		/**
		Create a selection range.
		*/
		static range(anchor, head, goalColumn, bidiLevel, assoc) {
			let flags = bidiLevel == null ? 7 : Math.min(6, bidiLevel);
			if (!assoc && anchor != head) assoc = head < anchor ? 1 : -1;
			if (assoc) flags |= assoc < 0 ? 8 : 16;
			return head < anchor ? SelectionRange.create(head, anchor, flags | 32, goalColumn) : SelectionRange.create(anchor, head, flags, goalColumn);
		}
		/**
		Create an [undirectional](https://codemirror.net/6/docs/ref/#state.SelectionRange.undirectional)
		selection range.
		*/
		static undirectionalRange(from, to) {
			return SelectionRange.create(from, to, 64, void 0);
		}
		/**
		@internal
		*/
		static normalized(ranges, mainIndex = 0) {
			let main = ranges[mainIndex];
			ranges.sort((a, b) => a.from - b.from);
			mainIndex = ranges.indexOf(main);
			for (let i = 1; i < ranges.length; i++) {
				let range = ranges[i], prev = ranges[i - 1];
				if (range.empty ? range.from <= prev.to : range.from < prev.to) {
					let from = prev.from, to = Math.max(range.to, prev.to);
					if (i <= mainIndex) mainIndex--;
					ranges.splice(--i, 2, range.anchor > range.head ? EditorSelection.range(to, from) : EditorSelection.range(from, to));
				}
			}
			return new EditorSelection(ranges, mainIndex);
		}
	};
	function checkSelection(selection, docLength) {
		for (let range of selection.ranges) if (range.to > docLength) throw new RangeError("Selection points outside of document");
	}
	let nextID = 0;
	/**
	A facet is a labeled value that is associated with an editor
	state. It takes inputs from any number of extensions, and combines
	those into a single output value.
	
	Examples of uses of facets are the [tab
	size](https://codemirror.net/6/docs/ref/#state.EditorState^tabSize), [editor
	attributes](https://codemirror.net/6/docs/ref/#view.EditorView^editorAttributes), and [update
	listeners](https://codemirror.net/6/docs/ref/#view.EditorView^updateListener).
	
	Note that `Facet` instances can be used anywhere where
	[`FacetReader`](https://codemirror.net/6/docs/ref/#state.FacetReader) is expected.
	*/
	var Facet = class Facet {
		constructor(combine, compareInput, compare, isStatic, enables) {
			this.combine = combine;
			this.compareInput = compareInput;
			this.compare = compare;
			this.isStatic = isStatic;
			/**
			@internal
			*/
			this.id = nextID++;
			this.default = combine([]);
			this.extensions = typeof enables == "function" ? enables(this) : enables;
		}
		/**
		Returns a facet reader for this facet, which can be used to
		[read](https://codemirror.net/6/docs/ref/#state.EditorState.facet) it but not to define values for it.
		*/
		get reader() {
			return this;
		}
		/**
		Define a new facet.
		*/
		static define(config = {}) {
			return new Facet(config.combine || ((a) => a), config.compareInput || ((a, b) => a === b), config.compare || (!config.combine ? sameArray$1 : (a, b) => a === b), !!config.static, config.enables);
		}
		/**
		Returns an extension that adds the given value to this facet.
		*/
		of(value) {
			return new FacetProvider([], this, 0, value);
		}
		/**
		Create an extension that computes a value for the facet from a
		state. You must take care to declare the parts of the state that
		this value depends on, since your function is only called again
		for a new state when one of those parts changed.
		
		In cases where your value depends only on a single field, you'll
		want to use the [`from`](https://codemirror.net/6/docs/ref/#state.Facet.from) method instead.
		*/
		compute(deps, get) {
			if (this.isStatic) throw new Error("Can't compute a static facet");
			return new FacetProvider(deps, this, 1, get);
		}
		/**
		Create an extension that computes zero or more values for this
		facet from a state.
		*/
		computeN(deps, get) {
			if (this.isStatic) throw new Error("Can't compute a static facet");
			return new FacetProvider(deps, this, 2, get);
		}
		from(field, get) {
			if (!get) get = (x) => x;
			return this.compute([field], (state) => get(state.field(field)));
		}
	};
	function sameArray$1(a, b) {
		return a == b || a.length == b.length && a.every((e, i) => e === b[i]);
	}
	var FacetProvider = class {
		constructor(dependencies, facet, type, value) {
			this.dependencies = dependencies;
			this.facet = facet;
			this.type = type;
			this.value = value;
			this.id = nextID++;
		}
		dynamicSlot(addresses) {
			var _a;
			let getter = this.value;
			let compare = this.facet.compareInput;
			let id = this.id, idx = addresses[id] >> 1, multi = this.type == 2;
			let depDoc = false, depSel = false, depAddrs = [];
			for (let dep of this.dependencies) if (dep == "doc") depDoc = true;
			else if (dep == "selection") depSel = true;
			else if ((((_a = addresses[dep.id]) !== null && _a !== void 0 ? _a : 1) & 1) == 0) depAddrs.push(addresses[dep.id]);
			return {
				create(state) {
					state.values[idx] = getter(state);
					return 1;
				},
				update(state, tr) {
					if (depDoc && tr.docChanged || depSel && (tr.docChanged || tr.selection) || ensureAll(state, depAddrs)) {
						let newVal = getter(state);
						if (multi ? !compareArray(newVal, state.values[idx], compare) : !compare(newVal, state.values[idx])) {
							state.values[idx] = newVal;
							return 1;
						}
					}
					return 0;
				},
				reconfigure: (state, oldState) => {
					let newVal, oldAddr = oldState.config.address[id];
					if (oldAddr != null) {
						let oldVal = getAddr(oldState, oldAddr);
						if (this.dependencies.every((dep) => {
							return dep instanceof Facet ? oldState.facet(dep) === state.facet(dep) : dep instanceof StateField ? oldState.field(dep, false) == state.field(dep, false) : true;
						}) || (multi ? compareArray(newVal = getter(state), oldVal, compare) : compare(newVal = getter(state), oldVal))) {
							state.values[idx] = oldVal;
							return 0;
						}
					} else newVal = getter(state);
					state.values[idx] = newVal;
					return 1;
				}
			};
		}
		get extension() {
			return this;
		}
	};
	function compareArray(a, b, compare) {
		if (a.length != b.length) return false;
		for (let i = 0; i < a.length; i++) if (!compare(a[i], b[i])) return false;
		return true;
	}
	function ensureAll(state, addrs) {
		let changed = false;
		for (let addr of addrs) if (ensureAddr(state, addr) & 1) changed = true;
		return changed;
	}
	function dynamicFacetSlot(addresses, facet, providers) {
		let providerAddrs = providers.map((p) => addresses[p.id]);
		let providerTypes = providers.map((p) => p.type);
		let dynamic = providerAddrs.filter((p) => !(p & 1));
		let idx = addresses[facet.id] >> 1;
		function get(state) {
			let values = [];
			for (let i = 0; i < providerAddrs.length; i++) {
				let value = getAddr(state, providerAddrs[i]);
				if (providerTypes[i] == 2) for (let val of value) values.push(val);
				else values.push(value);
			}
			return facet.combine(values);
		}
		return {
			create(state) {
				for (let addr of providerAddrs) ensureAddr(state, addr);
				state.values[idx] = get(state);
				return 1;
			},
			update(state, tr) {
				if (!ensureAll(state, dynamic)) return 0;
				let value = get(state);
				if (facet.compare(value, state.values[idx])) return 0;
				state.values[idx] = value;
				return 1;
			},
			reconfigure(state, oldState) {
				let depChanged = ensureAll(state, providerAddrs);
				let oldProviders = oldState.config.facets[facet.id], oldValue = oldState.facet(facet);
				if (oldProviders && !depChanged && sameArray$1(providers, oldProviders)) {
					state.values[idx] = oldValue;
					return 0;
				}
				let value = get(state);
				if (facet.compare(value, oldValue)) {
					state.values[idx] = oldValue;
					return 0;
				}
				state.values[idx] = value;
				return 1;
			}
		};
	}
	const initField = /*@__PURE__*/ Facet.define({ static: true });
	/**
	Fields can store additional information in an editor state, and
	keep it in sync with the rest of the state.
	*/
	var StateField = class StateField {
		constructor(id, createF, updateF, compareF, spec) {
			this.id = id;
			this.createF = createF;
			this.updateF = updateF;
			this.compareF = compareF;
			this.spec = spec;
			/**
			@internal
			*/
			this.provides = void 0;
		}
		/**
		Define a state field.
		*/
		static define(config) {
			let field = new StateField(nextID++, config.create, config.update, config.compare || ((a, b) => a === b), config);
			if (config.provide) field.provides = config.provide(field);
			return field;
		}
		create(state) {
			let init = state.facet(initField).find((i) => i.field == this);
			return ((init === null || init === void 0 ? void 0 : init.create) || this.createF)(state);
		}
		/**
		@internal
		*/
		slot(addresses) {
			let idx = addresses[this.id] >> 1;
			return {
				create: (state) => {
					state.values[idx] = this.create(state);
					return 1;
				},
				update: (state, tr) => {
					let oldVal = state.values[idx];
					let value = this.updateF(oldVal, tr);
					if (this.compareF(oldVal, value)) return 0;
					state.values[idx] = value;
					return 1;
				},
				reconfigure: (state, oldState) => {
					let init = state.facet(initField), oldInit = oldState.facet(initField), reInit;
					if ((reInit = init.find((i) => i.field == this)) && reInit != oldInit.find((i) => i.field == this)) {
						state.values[idx] = reInit.create(state);
						return 1;
					}
					if (oldState.config.address[this.id] != null) {
						state.values[idx] = oldState.field(this);
						return 0;
					}
					state.values[idx] = this.create(state);
					return 1;
				}
			};
		}
		/**
		Returns an extension that enables this field and overrides the
		way it is initialized. Can be useful when you need to provide a
		non-default starting value for the field.
		*/
		init(create) {
			return [this, initField.of({
				field: this,
				create
			})];
		}
		/**
		State field instances can be used as
		[`Extension`](https://codemirror.net/6/docs/ref/#state.Extension) values to enable the field in a
		given state.
		*/
		get extension() {
			return this;
		}
	};
	const Prec_ = {
		lowest: 4,
		low: 3,
		default: 2,
		high: 1,
		highest: 0
	};
	function prec(value) {
		return (ext) => new PrecExtension(ext, value);
	}
	/**
	By default extensions are registered in the order they are found
	in the flattened form of nested array that was provided.
	Individual extension values can be assigned a precedence to
	override this. Extensions that do not have a precedence set get
	the precedence of the nearest parent with a precedence, or
	[`default`](https://codemirror.net/6/docs/ref/#state.Prec.default) if there is no such parent. The
	final ordering of extensions is determined by first sorting by
	precedence and then by order within each precedence.
	*/
	const Prec = {
		/**
		The highest precedence level, for extensions that should end up
		near the start of the precedence ordering.
		*/
		highest: /*@__PURE__*/ prec(Prec_.highest),
		/**
		A higher-than-default precedence, for extensions that should
		come before those with default precedence.
		*/
		high: /*@__PURE__*/ prec(Prec_.high),
		/**
		The default precedence, which is also used for extensions
		without an explicit precedence.
		*/
		default: /*@__PURE__*/ prec(Prec_.default),
		/**
		A lower-than-default precedence.
		*/
		low: /*@__PURE__*/ prec(Prec_.low),
		/**
		The lowest precedence level. Meant for things that should end up
		near the end of the extension order.
		*/
		lowest: /*@__PURE__*/ prec(Prec_.lowest)
	};
	var PrecExtension = class {
		constructor(inner, prec) {
			this.inner = inner;
			this.prec = prec;
		}
		get extension() {
			return this;
		}
	};
	/**
	Extension compartments can be used to make a configuration
	dynamic. By [wrapping](https://codemirror.net/6/docs/ref/#state.Compartment.of) part of your
	configuration in a compartment, you can later
	[replace](https://codemirror.net/6/docs/ref/#state.Compartment.reconfigure) that part through a
	transaction.
	*/
	var Compartment = class Compartment {
		/**
		Create an instance of this compartment to add to your [state
		configuration](https://codemirror.net/6/docs/ref/#state.EditorStateConfig.extensions).
		*/
		of(ext) {
			return new CompartmentInstance(this, ext);
		}
		/**
		Create an [effect](https://codemirror.net/6/docs/ref/#state.TransactionSpec.effects) that
		reconfigures this compartment.
		*/
		reconfigure(content) {
			return Compartment.reconfigure.of({
				compartment: this,
				extension: content
			});
		}
		/**
		Get the current content of the compartment in the state, or
		`undefined` if it isn't present.
		*/
		get(state) {
			return state.config.compartments.get(this);
		}
	};
	var CompartmentInstance = class {
		constructor(compartment, inner) {
			this.compartment = compartment;
			this.inner = inner;
		}
		get extension() {
			return this;
		}
	};
	var Configuration = class Configuration {
		constructor(base, compartments, dynamicSlots, address, staticValues, facets) {
			this.base = base;
			this.compartments = compartments;
			this.dynamicSlots = dynamicSlots;
			this.address = address;
			this.staticValues = staticValues;
			this.facets = facets;
			this.statusTemplate = [];
			while (this.statusTemplate.length < dynamicSlots.length) this.statusTemplate.push(0);
		}
		staticFacet(facet) {
			let addr = this.address[facet.id];
			return addr == null ? facet.default : this.staticValues[addr >> 1];
		}
		static resolve(base, compartments, oldState) {
			let fields = [];
			let facets = Object.create(null);
			let newCompartments = /* @__PURE__ */ new Map();
			for (let ext of flatten(base, compartments, newCompartments)) if (ext instanceof StateField) fields.push(ext);
			else (facets[ext.facet.id] || (facets[ext.facet.id] = [])).push(ext);
			let address = Object.create(null);
			let staticValues = [];
			let dynamicSlots = [];
			for (let field of fields) {
				address[field.id] = dynamicSlots.length << 1;
				dynamicSlots.push((a) => field.slot(a));
			}
			let oldFacets = oldState === null || oldState === void 0 ? void 0 : oldState.config.facets;
			for (let id in facets) {
				let providers = facets[id], facet = providers[0].facet;
				let oldProviders = oldFacets && oldFacets[id] || [];
				if (providers.every((p) => p.type == 0)) {
					address[facet.id] = staticValues.length << 1 | 1;
					if (sameArray$1(oldProviders, providers)) staticValues.push(oldState.facet(facet));
					else {
						let value = facet.combine(providers.map((p) => p.value));
						staticValues.push(oldState && facet.compare(value, oldState.facet(facet)) ? oldState.facet(facet) : value);
					}
				} else {
					for (let p of providers) if (p.type == 0) {
						address[p.id] = staticValues.length << 1 | 1;
						staticValues.push(p.value);
					} else {
						address[p.id] = dynamicSlots.length << 1;
						dynamicSlots.push((a) => p.dynamicSlot(a));
					}
					address[facet.id] = dynamicSlots.length << 1;
					dynamicSlots.push((a) => dynamicFacetSlot(a, facet, providers));
				}
			}
			let dynamic = dynamicSlots.map((f) => f(address));
			return new Configuration(base, newCompartments, dynamic, address, staticValues, facets);
		}
	};
	function flatten(extension, compartments, newCompartments) {
		let result = [
			[],
			[],
			[],
			[],
			[]
		];
		let seen = /* @__PURE__ */ new Map();
		function inner(ext, prec) {
			let known = seen.get(ext);
			if (known != null) {
				if (known <= prec) return;
				let found = result[known].indexOf(ext);
				if (found > -1) result[known].splice(found, 1);
				if (ext instanceof CompartmentInstance) newCompartments.delete(ext.compartment);
			}
			seen.set(ext, prec);
			if (Array.isArray(ext)) for (let e of ext) inner(e, prec);
			else if (ext instanceof CompartmentInstance) {
				if (newCompartments.has(ext.compartment)) throw new RangeError(`Duplicate use of compartment in extensions`);
				let content = compartments.get(ext.compartment) || ext.inner;
				newCompartments.set(ext.compartment, content);
				inner(content, prec);
			} else if (ext instanceof PrecExtension) inner(ext.inner, ext.prec);
			else if (ext instanceof StateField) {
				result[prec].push(ext);
				if (ext.provides) inner(ext.provides, prec);
			} else if (ext instanceof FacetProvider) {
				result[prec].push(ext);
				if (ext.facet.extensions) inner(ext.facet.extensions, Prec_.default);
			} else {
				let content = ext.extension;
				if (!content) throw new Error(`Unrecognized extension value in extension set (${ext}).`);
				if (content == ext) throw new Error(`Unrecognized extension value in extension set (${ext}). This sometimes happens because multiple instances of @codemirror/state are loaded, breaking instanceof checks.`);
				inner(content, prec);
			}
		}
		inner(extension, Prec_.default);
		return result.reduce((a, b) => a.concat(b));
	}
	function ensureAddr(state, addr) {
		if (addr & 1) return 2;
		let idx = addr >> 1;
		let status = state.status[idx];
		if (status == 4) throw new Error("Cyclic dependency between fields and/or facets");
		if (status & 2) return status;
		state.status[idx] = 4;
		let changed = state.computeSlot(state, state.config.dynamicSlots[idx]);
		return state.status[idx] = 2 | changed;
	}
	function getAddr(state, addr) {
		return addr & 1 ? state.config.staticValues[addr >> 1] : state.values[addr >> 1];
	}
	const languageData = /*@__PURE__*/ Facet.define();
	const allowMultipleSelections = /*@__PURE__*/ Facet.define({
		combine: (values) => values.some((v) => v),
		static: true
	});
	const lineSeparator = /*@__PURE__*/ Facet.define({
		combine: (values) => values.length ? values[0] : void 0,
		static: true
	});
	const changeFilter = /*@__PURE__*/ Facet.define();
	const transactionFilter = /*@__PURE__*/ Facet.define();
	const transactionExtender = /*@__PURE__*/ Facet.define();
	const readOnly = /*@__PURE__*/ Facet.define({ combine: (values) => values.length ? values[0] : false });
	/**
	Annotations are tagged values that are used to add metadata to
	transactions in an extensible way. They should be used to model
	things that effect the entire transaction (such as its [time
	stamp](https://codemirror.net/6/docs/ref/#state.Transaction^time) or information about its
	[origin](https://codemirror.net/6/docs/ref/#state.Transaction^userEvent)). For effects that happen
	_alongside_ the other changes made by the transaction, [state
	effects](https://codemirror.net/6/docs/ref/#state.StateEffect) are more appropriate.
	*/
	var Annotation = class {
		/**
		@internal
		*/
		constructor(type, value) {
			this.type = type;
			this.value = value;
		}
		/**
		Define a new type of annotation.
		*/
		static define() {
			return new AnnotationType();
		}
	};
	/**
	Marker that identifies a type of [annotation](https://codemirror.net/6/docs/ref/#state.Annotation).
	*/
	var AnnotationType = class {
		/**
		Create an instance of this annotation.
		*/
		of(value) {
			return new Annotation(this, value);
		}
	};
	/**
	Representation of a type of state effect. Defined with
	[`StateEffect.define`](https://codemirror.net/6/docs/ref/#state.StateEffect^define).
	*/
	var StateEffectType = class {
		/**
		@internal
		*/
		constructor(map) {
			this.map = map;
		}
		/**
		Create a [state effect](https://codemirror.net/6/docs/ref/#state.StateEffect) instance of this
		type.
		*/
		of(value) {
			return new StateEffect(this, value);
		}
	};
	/**
	State effects can be used to represent additional effects
	associated with a [transaction](https://codemirror.net/6/docs/ref/#state.Transaction.effects). They
	are often useful to model changes to custom [state
	fields](https://codemirror.net/6/docs/ref/#state.StateField), when those changes aren't implicit in
	document or selection changes.
	*/
	var StateEffect = class StateEffect {
		/**
		@internal
		*/
		constructor(type, value) {
			this.type = type;
			this.value = value;
		}
		/**
		Map this effect through a position mapping. Will return
		`undefined` when that ends up deleting the effect.
		*/
		map(mapping) {
			let mapped = this.type.map(this.value, mapping);
			return mapped === void 0 ? void 0 : mapped == this.value ? this : new StateEffect(this.type, mapped);
		}
		/**
		Tells you whether this effect object is of a given
		[type](https://codemirror.net/6/docs/ref/#state.StateEffectType).
		*/
		is(type) {
			return this.type == type;
		}
		/**
		Define a new effect type. The type parameter indicates the type
		of values that his effect holds. It should be a type that
		doesn't include `undefined`, since that is used in
		[mapping](https://codemirror.net/6/docs/ref/#state.StateEffect.map) to indicate that an effect is
		removed.
		*/
		static define(spec = {}) {
			return new StateEffectType(spec.map || ((v) => v));
		}
		/**
		Map an array of effects through a change set.
		*/
		static mapEffects(effects, mapping) {
			if (!effects.length) return effects;
			let result = [];
			for (let effect of effects) {
				let mapped = effect.map(mapping);
				if (mapped) result.push(mapped);
			}
			return result;
		}
	};
	/**
	This effect can be used to reconfigure the root extensions of
	the editor. Doing this will discard any extensions
	[appended](https://codemirror.net/6/docs/ref/#state.StateEffect^appendConfig), but does not reset
	the content of [reconfigured](https://codemirror.net/6/docs/ref/#state.Compartment.reconfigure)
	compartments.
	*/
	StateEffect.reconfigure = /*@__PURE__*/ StateEffect.define();
	/**
	Append extensions to the top-level configuration of the editor.
	*/
	StateEffect.appendConfig = /*@__PURE__*/ StateEffect.define();
	/**
	Changes to the editor state are grouped into transactions.
	Typically, a user action creates a single transaction, which may
	contain any number of document changes, may change the selection,
	or have other effects. Create a transaction by calling
	[`EditorState.update`](https://codemirror.net/6/docs/ref/#state.EditorState.update), or immediately
	dispatch one by calling
	[`EditorView.dispatch`](https://codemirror.net/6/docs/ref/#view.EditorView.dispatch).
	*/
	var Transaction = class Transaction {
		constructor(startState, changes, selection, effects, annotations, scrollIntoView) {
			this.startState = startState;
			this.changes = changes;
			this.selection = selection;
			this.effects = effects;
			this.annotations = annotations;
			this.scrollIntoView = scrollIntoView;
			/**
			@internal
			*/
			this._doc = null;
			/**
			@internal
			*/
			this._state = null;
			if (selection) checkSelection(selection, changes.newLength);
			if (!annotations.some((a) => a.type == Transaction.time)) this.annotations = annotations.concat(Transaction.time.of(Date.now()));
		}
		/**
		@internal
		*/
		static create(startState, changes, selection, effects, annotations, scrollIntoView) {
			return new Transaction(startState, changes, selection, effects, annotations, scrollIntoView);
		}
		/**
		The new document produced by the transaction. Contrary to
		[`.state`](https://codemirror.net/6/docs/ref/#state.Transaction.state)`.doc`, accessing this won't
		force the entire new state to be computed right away, so it is
		recommended that [transaction
		filters](https://codemirror.net/6/docs/ref/#state.EditorState^transactionFilter) use this getter
		when they need to look at the new document.
		*/
		get newDoc() {
			return this._doc || (this._doc = this.changes.apply(this.startState.doc));
		}
		/**
		The new selection produced by the transaction. If
		[`this.selection`](https://codemirror.net/6/docs/ref/#state.Transaction.selection) is undefined,
		this will [map](https://codemirror.net/6/docs/ref/#state.EditorSelection.map) the start state's
		current selection through the changes made by the transaction.
		*/
		get newSelection() {
			return this.selection || this.startState.selection.map(this.changes);
		}
		/**
		The new state created by the transaction. Computed on demand
		(but retained for subsequent access), so it is recommended not to
		access it in [transaction
		filters](https://codemirror.net/6/docs/ref/#state.EditorState^transactionFilter) when possible.
		*/
		get state() {
			if (!this._state) this.startState.applyTransaction(this);
			return this._state;
		}
		/**
		Get the value of the given annotation type, if any.
		*/
		annotation(type) {
			for (let ann of this.annotations) if (ann.type == type) return ann.value;
		}
		/**
		Indicates whether the transaction changed the document.
		*/
		get docChanged() {
			return !this.changes.empty;
		}
		/**
		Indicates whether this transaction reconfigures the state
		(through a [configuration compartment](https://codemirror.net/6/docs/ref/#state.Compartment) or
		with a top-level configuration
		[effect](https://codemirror.net/6/docs/ref/#state.StateEffect^reconfigure).
		*/
		get reconfigured() {
			return this.startState.config != this.state.config;
		}
		/**
		Returns true if the transaction has a [user
		event](https://codemirror.net/6/docs/ref/#state.Transaction^userEvent) annotation that is equal to
		or more specific than `event`. For example, if the transaction
		has `"select.pointer"` as user event, `"select"` and
		`"select.pointer"` will match it.
		*/
		isUserEvent(event) {
			let e = this.annotation(Transaction.userEvent);
			return !!(e && (e == event || e.length > event.length && e.slice(0, event.length) == event && e[event.length] == "."));
		}
	};
	/**
	Annotation used to store transaction timestamps. Automatically
	added to every transaction, holding `Date.now()`.
	*/
	Transaction.time = /*@__PURE__*/ Annotation.define();
	/**
	Annotation used to associate a transaction with a user interface
	event. Holds a string identifying the event, using a
	dot-separated format to support attaching more specific
	information. The events used by the core libraries are:
	
	- `"input"` when content is entered
	- `"input.type"` for typed input
	- `"input.type.compose"` for composition
	- `"input.paste"` for pasted input
	- `"input.drop"` when adding content with drag-and-drop
	- `"input.complete"` when autocompleting
	- `"delete"` when the user deletes content
	- `"delete.selection"` when deleting the selection
	- `"delete.forward"` when deleting forward from the selection
	- `"delete.backward"` when deleting backward from the selection
	- `"delete.cut"` when cutting to the clipboard
	- `"move"` when content is moved
	- `"move.drop"` when content is moved within the editor through drag-and-drop
	- `"select"` when explicitly changing the selection
	- `"select.pointer"` when selecting with a mouse or other pointing device
	- `"undo"` and `"redo"` for history actions
	
	Use [`isUserEvent`](https://codemirror.net/6/docs/ref/#state.Transaction.isUserEvent) to check
	whether the annotation matches a given event.
	*/
	Transaction.userEvent = /*@__PURE__*/ Annotation.define();
	/**
	Annotation indicating whether a transaction should be added to
	the undo history or not.
	*/
	Transaction.addToHistory = /*@__PURE__*/ Annotation.define();
	/**
	Annotation indicating (when present and true) that a transaction
	represents a change made by some other actor, not the user. This
	is used, for example, to tag other people's changes in
	collaborative editing.
	*/
	Transaction.remote = /*@__PURE__*/ Annotation.define();
	function joinRanges(a, b) {
		let result = [];
		for (let iA = 0, iB = 0;;) {
			let from, to;
			if (iA < a.length && (iB == b.length || b[iB] >= a[iA])) {
				from = a[iA++];
				to = a[iA++];
			} else if (iB < b.length) {
				from = b[iB++];
				to = b[iB++];
			} else return result;
			if (!result.length || result[result.length - 1] < from) result.push(from, to);
			else if (result[result.length - 1] < to) result[result.length - 1] = to;
		}
	}
	function mergeTransaction(a, b, sequential) {
		var _a;
		let mapForA, mapForB, changes;
		if (sequential) {
			mapForA = b.changes;
			mapForB = ChangeSet.empty(b.changes.length);
			changes = a.changes.compose(b.changes);
		} else {
			mapForA = b.changes.map(a.changes);
			mapForB = a.changes.mapDesc(b.changes, true);
			changes = a.changes.compose(mapForA);
		}
		return {
			changes,
			selection: b.selection ? b.selection.map(mapForB) : (_a = a.selection) === null || _a === void 0 ? void 0 : _a.map(mapForA),
			effects: StateEffect.mapEffects(a.effects, mapForA).concat(StateEffect.mapEffects(b.effects, mapForB)),
			annotations: a.annotations.length ? a.annotations.concat(b.annotations) : b.annotations,
			scrollIntoView: a.scrollIntoView || b.scrollIntoView
		};
	}
	function resolveTransactionInner(state, spec, docSize) {
		let sel = spec.selection, annotations = asArray$1(spec.annotations);
		if (spec.userEvent) annotations = annotations.concat(Transaction.userEvent.of(spec.userEvent));
		return {
			changes: spec.changes instanceof ChangeSet ? spec.changes : ChangeSet.of(spec.changes || [], docSize, state.facet(lineSeparator)),
			selection: sel && (sel instanceof EditorSelection ? sel : EditorSelection.single(sel.anchor, sel.head)),
			effects: asArray$1(spec.effects),
			annotations,
			scrollIntoView: !!spec.scrollIntoView
		};
	}
	function resolveTransaction(state, specs, filter) {
		let s = resolveTransactionInner(state, specs.length ? specs[0] : {}, state.doc.length);
		if (specs.length && specs[0].filter === false) filter = false;
		for (let i = 1; i < specs.length; i++) {
			if (specs[i].filter === false) filter = false;
			let seq = !!specs[i].sequential;
			s = mergeTransaction(s, resolveTransactionInner(state, specs[i], seq ? s.changes.newLength : state.doc.length), seq);
		}
		let tr = Transaction.create(state, s.changes, s.selection, s.effects, s.annotations, s.scrollIntoView);
		return extendTransaction(filter ? filterTransaction(tr) : tr);
	}
	function filterTransaction(tr) {
		let state = tr.startState;
		let result = true;
		for (let filter of state.facet(changeFilter)) {
			let value = filter(tr);
			if (value === false) {
				result = false;
				break;
			}
			if (Array.isArray(value)) result = result === true ? value : joinRanges(result, value);
		}
		if (result !== true) {
			let changes, back;
			if (result === false) {
				back = tr.changes.invertedDesc;
				changes = ChangeSet.empty(state.doc.length);
			} else {
				let filtered = tr.changes.filter(result);
				changes = filtered.changes;
				back = filtered.filtered.mapDesc(filtered.changes).invertedDesc;
			}
			tr = Transaction.create(state, changes, tr.selection && tr.selection.map(back), StateEffect.mapEffects(tr.effects, back), tr.annotations, tr.scrollIntoView);
		}
		let filters = state.facet(transactionFilter);
		for (let i = filters.length - 1; i >= 0; i--) {
			let filtered = filters[i](tr);
			if (filtered instanceof Transaction) tr = filtered;
			else if (Array.isArray(filtered) && filtered.length == 1 && filtered[0] instanceof Transaction) tr = filtered[0];
			else tr = resolveTransaction(state, asArray$1(filtered), false);
		}
		return tr;
	}
	function extendTransaction(tr) {
		let state = tr.startState, extenders = state.facet(transactionExtender), spec = tr;
		for (let i = extenders.length - 1; i >= 0; i--) {
			let extension = extenders[i](tr);
			if (extension && Object.keys(extension).length) spec = mergeTransaction(spec, resolveTransactionInner(state, extension, tr.changes.newLength), true);
		}
		return spec == tr ? tr : Transaction.create(state, tr.changes, tr.selection, spec.effects, spec.annotations, spec.scrollIntoView);
	}
	const none$1 = [];
	function asArray$1(value) {
		return value == null ? none$1 : Array.isArray(value) ? value : [value];
	}
	/**
	The categories produced by a [character
	categorizer](https://codemirror.net/6/docs/ref/#state.EditorState.charCategorizer). These are used
	do things like selecting by word.
	*/
	var CharCategory = /*@__PURE__*/ (function(CharCategory) {
		/**
		Word characters.
		*/
		CharCategory[CharCategory["Word"] = 0] = "Word";
		/**
		Whitespace.
		*/
		CharCategory[CharCategory["Space"] = 1] = "Space";
		/**
		Anything else.
		*/
		CharCategory[CharCategory["Other"] = 2] = "Other";
		return CharCategory;
	})(CharCategory || (CharCategory = {}));
	const nonASCIISingleCaseWordChar = /[\u00df\u0587\u0590-\u05f4\u0600-\u06ff\u3040-\u309f\u30a0-\u30ff\u3400-\u4db5\u4e00-\u9fcc\uac00-\ud7af]/;
	let wordChar;
	try {
		wordChar = /*@__PURE__*/ new RegExp("[\\p{Alphabetic}\\p{Number}_]", "u");
	} catch (_) {}
	function hasWordChar(str) {
		if (wordChar) return wordChar.test(str);
		for (let i = 0; i < str.length; i++) {
			let ch = str[i];
			if (/\w/.test(ch) || ch > "" && (ch.toUpperCase() != ch.toLowerCase() || nonASCIISingleCaseWordChar.test(ch))) return true;
		}
		return false;
	}
	function makeCategorizer(wordChars) {
		return (char) => {
			if (!/\S/.test(char)) return CharCategory.Space;
			if (hasWordChar(char)) return CharCategory.Word;
			for (let i = 0; i < wordChars.length; i++) if (char.indexOf(wordChars[i]) > -1) return CharCategory.Word;
			return CharCategory.Other;
		};
	}
	/**
	The editor state class is a persistent (immutable) data structure.
	To update a state, you [create](https://codemirror.net/6/docs/ref/#state.EditorState.update) a
	[transaction](https://codemirror.net/6/docs/ref/#state.Transaction), which produces a _new_ state
	instance, without modifying the original object.
	
	As such, _never_ mutate properties of a state directly. That'll
	just break things.
	*/
	var EditorState = class EditorState {
		constructor(config, doc, selection, values, computeSlot, tr) {
			this.config = config;
			this.doc = doc;
			this.selection = selection;
			this.values = values;
			this.status = config.statusTemplate.slice();
			this.computeSlot = computeSlot;
			if (tr) tr._state = this;
			for (let i = 0; i < this.config.dynamicSlots.length; i++) ensureAddr(this, i << 1);
			this.computeSlot = null;
		}
		field(field, require = true) {
			let addr = this.config.address[field.id];
			if (addr == null) {
				if (require) throw new RangeError("Field is not present in this state");
				return;
			}
			ensureAddr(this, addr);
			return getAddr(this, addr);
		}
		/**
		Create a [transaction](https://codemirror.net/6/docs/ref/#state.Transaction) that updates this
		state. Any number of [transaction specs](https://codemirror.net/6/docs/ref/#state.TransactionSpec)
		can be passed. Unless
		[`sequential`](https://codemirror.net/6/docs/ref/#state.TransactionSpec.sequential) is set, the
		[changes](https://codemirror.net/6/docs/ref/#state.TransactionSpec.changes) (if any) of each spec
		are assumed to start in the _current_ document (not the document
		produced by previous specs), and its
		[selection](https://codemirror.net/6/docs/ref/#state.TransactionSpec.selection) and
		[effects](https://codemirror.net/6/docs/ref/#state.TransactionSpec.effects) are assumed to refer
		to the document created by its _own_ changes. The resulting
		transaction contains the combined effect of all the different
		specs. For [selection](https://codemirror.net/6/docs/ref/#state.TransactionSpec.selection), later
		specs take precedence over earlier ones.
		*/
		update(...specs) {
			return resolveTransaction(this, specs, true);
		}
		/**
		@internal
		*/
		applyTransaction(tr) {
			let conf = this.config, { base, compartments } = conf;
			for (let effect of tr.effects) if (effect.is(Compartment.reconfigure)) {
				if (conf) {
					compartments = /* @__PURE__ */ new Map();
					conf.compartments.forEach((val, key) => compartments.set(key, val));
					conf = null;
				}
				compartments.set(effect.value.compartment, effect.value.extension);
			} else if (effect.is(StateEffect.reconfigure)) {
				conf = null;
				base = effect.value;
			} else if (effect.is(StateEffect.appendConfig)) {
				conf = null;
				base = asArray$1(base).concat(effect.value);
			}
			let startValues;
			if (!conf) {
				conf = Configuration.resolve(base, compartments, this);
				startValues = new EditorState(conf, this.doc, this.selection, conf.dynamicSlots.map(() => null), (state, slot) => slot.reconfigure(state, this), null).values;
			} else startValues = tr.startState.values.slice();
			let selection = tr.startState.facet(allowMultipleSelections) ? tr.newSelection : tr.newSelection.asSingle();
			new EditorState(conf, tr.newDoc, selection, startValues, (state, slot) => slot.update(state, tr), tr);
		}
		/**
		Create a [transaction spec](https://codemirror.net/6/docs/ref/#state.TransactionSpec) that
		replaces every selection range with the given content.
		*/
		replaceSelection(text) {
			if (typeof text == "string") text = this.toText(text);
			return this.changeByRange((range) => ({
				changes: {
					from: range.from,
					to: range.to,
					insert: text
				},
				range: EditorSelection.cursor(range.from + text.length, -1)
			}));
		}
		/**
		Create a set of changes and a new selection by running the given
		function for each range in the active selection. The function
		can return an optional set of changes (in the coordinate space
		of the start document), plus an updated range (in the coordinate
		space of the document produced by the call's own changes). This
		method will merge all the changes and ranges into a single
		changeset and selection, and return it as a [transaction
		spec](https://codemirror.net/6/docs/ref/#state.TransactionSpec), which can be passed to
		[`update`](https://codemirror.net/6/docs/ref/#state.EditorState.update).
		*/
		changeByRange(f) {
			let sel = this.selection;
			let result1 = f(sel.ranges[0]);
			let changes = this.changes(result1.changes), ranges = [result1.range];
			let effects = asArray$1(result1.effects);
			for (let i = 1; i < sel.ranges.length; i++) {
				let result = f(sel.ranges[i]);
				let newChanges = this.changes(result.changes), newMapped = newChanges.map(changes);
				for (let j = 0; j < i; j++) ranges[j] = ranges[j].map(newMapped);
				let mapBy = changes.mapDesc(newChanges, true);
				ranges.push(result.range.map(mapBy));
				changes = changes.compose(newMapped);
				effects = StateEffect.mapEffects(effects, newMapped).concat(StateEffect.mapEffects(asArray$1(result.effects), mapBy));
			}
			return {
				changes,
				selection: EditorSelection.create(ranges, sel.mainIndex),
				effects
			};
		}
		/**
		Create a [change set](https://codemirror.net/6/docs/ref/#state.ChangeSet) from the given change
		description, taking the state's document length and line
		separator into account.
		*/
		changes(spec = []) {
			if (spec instanceof ChangeSet) return spec;
			return ChangeSet.of(spec, this.doc.length, this.facet(EditorState.lineSeparator));
		}
		/**
		Using the state's [line
		separator](https://codemirror.net/6/docs/ref/#state.EditorState^lineSeparator), create a
		[`Text`](https://codemirror.net/6/docs/ref/#state.Text) instance from the given string.
		*/
		toText(string) {
			return Text.of(string.split(this.facet(EditorState.lineSeparator) || DefaultSplit));
		}
		/**
		Return the given range of the document as a string.
		*/
		sliceDoc(from = 0, to = this.doc.length) {
			return this.doc.sliceString(from, to, this.lineBreak);
		}
		/**
		Get the value of a state [facet](https://codemirror.net/6/docs/ref/#state.Facet).
		*/
		facet(facet) {
			let addr = this.config.address[facet.id];
			if (addr == null) return facet.default;
			ensureAddr(this, addr);
			return getAddr(this, addr);
		}
		/**
		Convert this state to a JSON-serializable object. When custom
		fields should be serialized, you can pass them in as an object
		mapping property names (in the resulting object, which should
		not use `doc` or `selection`) to fields.
		*/
		toJSON(fields) {
			let result = {
				doc: this.sliceDoc(),
				selection: this.selection.toJSON()
			};
			if (fields) for (let prop in fields) {
				let value = fields[prop];
				if (value instanceof StateField && this.config.address[value.id] != null) result[prop] = value.spec.toJSON(this.field(fields[prop]), this);
			}
			return result;
		}
		/**
		Deserialize a state from its JSON representation. When custom
		fields should be deserialized, pass the same object you passed
		to [`toJSON`](https://codemirror.net/6/docs/ref/#state.EditorState.toJSON) when serializing as
		third argument.
		*/
		static fromJSON(json, config = {}, fields) {
			if (!json || typeof json.doc != "string") throw new RangeError("Invalid JSON representation for EditorState");
			let fieldInit = [];
			if (fields) {
				for (let prop in fields) if (Object.prototype.hasOwnProperty.call(json, prop)) {
					let field = fields[prop], value = json[prop];
					fieldInit.push(field.init((state) => field.spec.fromJSON(value, state)));
				}
			}
			return EditorState.create({
				doc: json.doc,
				selection: EditorSelection.fromJSON(json.selection),
				extensions: config.extensions ? fieldInit.concat([config.extensions]) : fieldInit
			});
		}
		/**
		Create a new state. You'll usually only need this when
		initializing an editor—updated states are created by applying
		transactions.
		*/
		static create(config = {}) {
			let configuration = Configuration.resolve(config.extensions || [], /* @__PURE__ */ new Map());
			let doc = config.doc instanceof Text ? config.doc : Text.of((config.doc || "").split(configuration.staticFacet(EditorState.lineSeparator) || DefaultSplit));
			let selection = !config.selection ? EditorSelection.single(0) : config.selection instanceof EditorSelection ? config.selection : EditorSelection.single(config.selection.anchor, config.selection.head);
			checkSelection(selection, doc.length);
			if (!configuration.staticFacet(allowMultipleSelections)) selection = selection.asSingle();
			return new EditorState(configuration, doc, selection, configuration.dynamicSlots.map(() => null), (state, slot) => slot.create(state), null);
		}
		/**
		The size (in columns) of a tab in the document, determined by
		the [`tabSize`](https://codemirror.net/6/docs/ref/#state.EditorState^tabSize) facet.
		*/
		get tabSize() {
			return this.facet(EditorState.tabSize);
		}
		/**
		Get the proper [line-break](https://codemirror.net/6/docs/ref/#state.EditorState^lineSeparator)
		string for this state.
		*/
		get lineBreak() {
			return this.facet(EditorState.lineSeparator) || "\n";
		}
		/**
		Returns true when the editor is
		[configured](https://codemirror.net/6/docs/ref/#state.EditorState^readOnly) to be read-only.
		*/
		get readOnly() {
			return this.facet(readOnly);
		}
		/**
		Look up a translation for the given phrase (via the
		[`phrases`](https://codemirror.net/6/docs/ref/#state.EditorState^phrases) facet), or return the
		original string if no translation is found.
		
		If additional arguments are passed, they will be inserted in
		place of markers like `$1` (for the first value) and `$2`, etc.
		A single `$` is equivalent to `$1`, and `$$` will produce a
		literal dollar sign.
		*/
		phrase(phrase, ...insert) {
			for (let map of this.facet(EditorState.phrases)) if (Object.prototype.hasOwnProperty.call(map, phrase)) {
				phrase = map[phrase];
				break;
			}
			if (insert.length) phrase = phrase.replace(/\$(\$|\d*)/g, (m, i) => {
				if (i == "$") return "$";
				let n = +(i || 1);
				return !n || n > insert.length ? m : insert[n - 1];
			});
			return phrase;
		}
		/**
		Find the values for a given language data field, provided by the
		the [`languageData`](https://codemirror.net/6/docs/ref/#state.EditorState^languageData) facet.
		
		Examples of language data fields are...
		
		- [`"commentTokens"`](https://codemirror.net/6/docs/ref/#commands.CommentTokens) for specifying
		comment syntax.
		- [`"autocomplete"`](https://codemirror.net/6/docs/ref/#autocomplete.autocompletion^config.override)
		for providing language-specific completion sources.
		- [`"wordChars"`](https://codemirror.net/6/docs/ref/#state.EditorState.charCategorizer) for adding
		characters that should be considered part of words in this
		language.
		- [`"closeBrackets"`](https://codemirror.net/6/docs/ref/#autocomplete.CloseBracketConfig) controls
		bracket closing behavior.
		*/
		languageDataAt(name, pos, side = -1) {
			let values = [];
			for (let provider of this.facet(languageData)) for (let result of provider(this, pos, side)) if (Object.prototype.hasOwnProperty.call(result, name)) values.push(result[name]);
			return values;
		}
		/**
		Return a function that can categorize strings (expected to
		represent a single [grapheme cluster](https://codemirror.net/6/docs/ref/#state.findClusterBreak))
		into one of:
		
		- Word (contains an alphanumeric character or a character
		explicitly listed in the local language's `"wordChars"`
		language data, which should be a string)
		- Space (contains only whitespace)
		- Other (anything else)
		*/
		charCategorizer(at) {
			let chars = this.languageDataAt("wordChars", at);
			return makeCategorizer(chars.length ? chars[0] : "");
		}
		/**
		Find the word at the given position, meaning the range
		containing all [word](https://codemirror.net/6/docs/ref/#state.CharCategory.Word) characters
		around it. If no word characters are adjacent to the position,
		this returns null.
		*/
		wordAt(pos) {
			let { text, from, length } = this.doc.lineAt(pos);
			let cat = this.charCategorizer(pos);
			let start = pos - from, end = pos - from;
			while (start > 0) {
				let prev = findClusterBreak(text, start, false);
				if (cat(text.slice(prev, start)) != CharCategory.Word) break;
				start = prev;
			}
			while (end < length) {
				let next = findClusterBreak(text, end);
				if (cat(text.slice(end, next)) != CharCategory.Word) break;
				end = next;
			}
			return start == end ? null : EditorSelection.range(start + from, end + from);
		}
	};
	/**
	A facet that, when enabled, causes the editor to allow multiple
	ranges to be selected. Be careful though, because by default the
	editor relies on the native DOM selection, which cannot handle
	multiple selections. An extension like
	[`drawSelection`](https://codemirror.net/6/docs/ref/#view.drawSelection) can be used to make
	secondary selections visible to the user.
	*/
	EditorState.allowMultipleSelections = allowMultipleSelections;
	/**
	Configures the tab size to use in this state. The first
	(highest-precedence) value of the facet is used. If no value is
	given, this defaults to 4.
	*/
	EditorState.tabSize = /*@__PURE__*/ Facet.define({ combine: (values) => values.length ? values[0] : 4 });
	/**
	The line separator to use. By default, any of `"\n"`, `"\r\n"`
	and `"\r"` is treated as a separator when splitting lines, and
	lines are joined with `"\n"`.
	
	When you configure a value here, only that precise separator
	will be used, allowing you to round-trip documents through the
	editor without normalizing line separators.
	*/
	EditorState.lineSeparator = lineSeparator;
	/**
	This facet controls the value of the
	[`readOnly`](https://codemirror.net/6/docs/ref/#state.EditorState.readOnly) getter, which is
	consulted by commands and extensions that implement editing
	functionality to determine whether they should apply. It
	defaults to false, but when its highest-precedence value is
	`true`, such functionality disables itself.
	
	Not to be confused with
	[`EditorView.editable`](https://codemirror.net/6/docs/ref/#view.EditorView^editable), which
	controls whether the editor's DOM is set to be editable (and
	thus focusable).
	*/
	EditorState.readOnly = readOnly;
	/**
	Registers translation phrases. The
	[`phrase`](https://codemirror.net/6/docs/ref/#state.EditorState.phrase) method will look through
	all objects registered with this facet to find translations for
	its argument.
	*/
	EditorState.phrases = /*@__PURE__*/ Facet.define({ compare(a, b) {
		let kA = Object.keys(a), kB = Object.keys(b);
		return kA.length == kB.length && kA.every((k) => a[k] == b[k]);
	} });
	/**
	A facet used to register [language
	data](https://codemirror.net/6/docs/ref/#state.EditorState.languageDataAt) providers.
	*/
	EditorState.languageData = languageData;
	/**
	Facet used to register change filters, which are called for each
	transaction (unless explicitly
	[disabled](https://codemirror.net/6/docs/ref/#state.TransactionSpec.filter)), and can suppress
	part of the transaction's changes.
	
	Such a function can return `true` to indicate that it doesn't
	want to do anything, `false` to completely stop the changes in
	the transaction, or a set of ranges in which changes should be
	suppressed. Such ranges are represented as an array of numbers,
	with each pair of two numbers indicating the start and end of a
	range. So for example `[10, 20, 100, 110]` suppresses changes
	between 10 and 20, and between 100 and 110.
	*/
	EditorState.changeFilter = changeFilter;
	/**
	Facet used to register a hook that gets a chance to update or
	replace transaction specs before they are applied. This will
	only be applied for transactions that don't have
	[`filter`](https://codemirror.net/6/docs/ref/#state.TransactionSpec.filter) set to `false`. You
	can either return a single transaction spec (possibly the input
	transaction), or an array of specs (which will be combined in
	the same way as the arguments to
	[`EditorState.update`](https://codemirror.net/6/docs/ref/#state.EditorState.update)).
	
	When possible, it is recommended to avoid accessing
	[`Transaction.state`](https://codemirror.net/6/docs/ref/#state.Transaction.state) in a filter,
	since it will force creation of a state that will then be
	discarded again, if the transaction is actually filtered.
	
	(This functionality should be used with care. Indiscriminately
	modifying transaction is likely to break something or degrade
	the user experience.)
	*/
	EditorState.transactionFilter = transactionFilter;
	/**
	This is a more limited form of
	[`transactionFilter`](https://codemirror.net/6/docs/ref/#state.EditorState^transactionFilter),
	which can only add
	[annotations](https://codemirror.net/6/docs/ref/#state.TransactionSpec.annotations) and
	[effects](https://codemirror.net/6/docs/ref/#state.TransactionSpec.effects). _But_, this type
	of filter runs even if the transaction has disabled regular
	[filtering](https://codemirror.net/6/docs/ref/#state.TransactionSpec.filter), making it suitable
	for effects that don't need to touch the changes or selection,
	but do want to process every transaction.
	
	Extenders run _after_ filters, when both are present.
	*/
	EditorState.transactionExtender = transactionExtender;
	Compartment.reconfigure = /*@__PURE__*/ StateEffect.define();
	/**
	Utility function for combining behaviors to fill in a config
	object from an array of provided configs. `defaults` should hold
	default values for all optional fields in `Config`.
	
	The function will, by default, error
	when a field gets two values that aren't `===`-equal, but you can
	provide combine functions per field to do something else.
	*/
	function combineConfig(configs, defaults, combine = {}) {
		let result = {};
		for (let config of configs) for (let key of Object.keys(config)) {
			let value = config[key], current = result[key];
			if (current === void 0) result[key] = value;
			else if (current === value || value === void 0);
			else if (Object.hasOwnProperty.call(combine, key)) result[key] = combine[key](current, value);
			else throw new Error("Config merge conflict for field " + key);
		}
		for (let key in defaults) if (result[key] === void 0) result[key] = defaults[key];
		return result;
	}
	/**
	Each range is associated with a value, which must inherit from
	this class.
	*/
	var RangeValue = class {
		/**
		Compare this value with another value. Used when comparing
		rangesets. The default implementation compares by identity.
		Unless you are only creating a fixed number of unique instances
		of your value type, it is a good idea to implement this
		properly.
		*/
		eq(other) {
			return this == other;
		}
		/**
		Create a [range](https://codemirror.net/6/docs/ref/#state.Range) with this value.
		*/
		range(from, to = from) {
			return Range$1.create(from, to, this);
		}
	};
	RangeValue.prototype.startSide = RangeValue.prototype.endSide = 0;
	RangeValue.prototype.point = false;
	RangeValue.prototype.mapMode = MapMode.TrackDel;
	function cmpVal(a, b) {
		return a == b || a.constructor == b.constructor && a.eq(b);
	}
	/**
	A range associates a value with a range of positions.
	*/
	var Range$1 = class Range$1 {
		constructor(from, to, value) {
			this.from = from;
			this.to = to;
			this.value = value;
		}
		/**
		@internal
		*/
		static create(from, to, value) {
			return new Range$1(from, to, value);
		}
	};
	function cmpRange(a, b) {
		return a.from - b.from || a.value.startSide - b.value.startSide;
	}
	var Chunk = class Chunk {
		constructor(from, to, value, maxPoint) {
			this.from = from;
			this.to = to;
			this.value = value;
			this.maxPoint = maxPoint;
		}
		get length() {
			return last(this.to);
		}
		findIndex(pos, side, end, startAt = 0) {
			let arr = end ? this.to : this.from;
			for (let lo = startAt, hi = arr.length;;) {
				if (lo == hi) return lo;
				let mid = lo + hi >> 1;
				let diff = arr[mid] - pos || (end ? this.value[mid].endSide : this.value[mid].startSide) - side;
				if (mid == lo) return diff >= 0 ? lo : hi;
				if (diff >= 0) hi = mid;
				else lo = mid + 1;
			}
		}
		between(offset, from, to, f) {
			for (let i = this.findIndex(from, -1e9, true), e = this.findIndex(to, 1e9, false, i); i < e; i++) if (f(this.from[i] + offset, this.to[i] + offset, this.value[i]) === false) return false;
		}
		map(offset, changes, basePos, baseSide, spill) {
			let value = [], from = [], to = [], newPos = -1, maxPoint = -1;
			iter: for (let i = 0; i < this.value.length; i++) {
				let val = this.value[i], curFrom = this.from[i] + offset, curTo = this.to[i] + offset, newFrom, newTo;
				if (curFrom == curTo) {
					let mapped = changes.mapPos(curFrom, val.startSide, val.mapMode);
					if (mapped == null) continue;
					newFrom = newTo = mapped;
					if (val.startSide != val.endSide) {
						newTo = changes.mapPos(curFrom, val.endSide);
						if (newTo < newFrom) continue;
					}
				} else {
					newFrom = changes.mapPos(curFrom, val.startSide);
					newTo = changes.mapPos(curTo, val.endSide);
					if (newFrom > newTo || newFrom == newTo && val.startSide > 0 && val.endSide <= 0) continue;
				}
				if ((newTo - newFrom || val.endSide - val.startSide) < 0) continue;
				if (newPos < 0) newPos = newFrom;
				if (val.point) maxPoint = Math.max(maxPoint, newTo - newFrom);
				if ((newFrom - basePos || val.startSide - baseSide) >= 0) {
					value.push(val);
					from.push(newFrom - newPos);
					to.push(newTo - newPos);
					basePos = newTo;
					baseSide = val.endSide;
				} else {
					if (newFrom == newTo) for (let i = value.length; i > 0; i--) {
						if ((newFrom - (to[i - 1] + newPos) || val.startSide - value[i - 1].endSide) >= 0) {
							value.splice(i, 0, val);
							from.splice(i, 0, newFrom - newPos);
							to.splice(i, 0, newTo - newPos);
							continue iter;
						}
						if ((newFrom - (from[i - 1] + newPos) || val.endSide - value[i - 1].startSide) > 0) break;
					}
					spill(newFrom, newTo, val);
				}
			}
			return {
				mapped: value.length ? new Chunk(from, to, value, maxPoint) : null,
				pos: newPos
			};
		}
	};
	/**
	A range set stores a collection of [ranges](https://codemirror.net/6/docs/ref/#state.Range) in a
	way that makes them efficient to [map](https://codemirror.net/6/docs/ref/#state.RangeSet.map) and
	[update](https://codemirror.net/6/docs/ref/#state.RangeSet.update). This is an immutable data
	structure.
	*/
	var RangeSet = class RangeSet {
		constructor(chunkPos, chunk, nextLayer, maxPoint) {
			this.chunkPos = chunkPos;
			this.chunk = chunk;
			this.nextLayer = nextLayer;
			this.maxPoint = maxPoint;
		}
		/**
		@internal
		*/
		static create(chunkPos, chunk, nextLayer, maxPoint) {
			return new RangeSet(chunkPos, chunk, nextLayer, maxPoint);
		}
		/**
		@internal
		*/
		get length() {
			let last = this.chunk.length - 1;
			return last < 0 ? 0 : Math.max(this.chunkEnd(last), this.nextLayer.length);
		}
		/**
		The number of ranges in the set.
		*/
		get size() {
			if (this.isEmpty) return 0;
			let size = this.nextLayer.size;
			for (let chunk of this.chunk) size += chunk.value.length;
			return size;
		}
		/**
		@internal
		*/
		chunkEnd(index) {
			return this.chunkPos[index] + this.chunk[index].length;
		}
		/**
		Update the range set, optionally adding new ranges or filtering
		out existing ones.
		
		(Note: The type parameter is just there as a kludge to work
		around TypeScript variance issues that prevented `RangeSet<X>`
		from being a subtype of `RangeSet<Y>` when `X` is a subtype of
		`Y`.)
		*/
		update(updateSpec) {
			let { add = [], sort = false, filterFrom = 0, filterTo = this.length } = updateSpec;
			let filter = updateSpec.filter;
			if (add.length == 0 && !filter) return this;
			if (sort) add = add.slice().sort(cmpRange);
			if (this.isEmpty) return add.length ? RangeSet.of(add) : this;
			let cur = new LayerCursor(this, null, -1).goto(0), i = 0, spill = [];
			let builder = new RangeSetBuilder();
			while (cur.value || i < add.length) if (i < add.length && (cur.from - add[i].from || cur.startSide - add[i].value.startSide) >= 0) {
				let range = add[i++];
				if (!builder.addInner(range.from, range.to, range.value, false)) spill.push(range);
			} else if (cur.rangeIndex == 1 && cur.chunkIndex < this.chunk.length && (i == add.length || this.chunkEnd(cur.chunkIndex) < add[i].from) && (!filter || filterFrom > this.chunkEnd(cur.chunkIndex) || filterTo < this.chunkPos[cur.chunkIndex]) && builder.addChunk(this.chunkPos[cur.chunkIndex], this.chunk[cur.chunkIndex])) cur.nextChunk();
			else {
				if (!filter || filterFrom > cur.to || filterTo < cur.from || filter(cur.from, cur.to, cur.value)) {
					if (!builder.addInner(cur.from, cur.to, cur.value, false)) spill.push(Range$1.create(cur.from, cur.to, cur.value));
				}
				cur.next();
			}
			return builder.finishInner(this.nextLayer.isEmpty && !spill.length ? RangeSet.empty : this.nextLayer.update({
				add: spill,
				filter,
				filterFrom,
				filterTo
			}));
		}
		/**
		Map this range set through a set of changes, return the new set.
		*/
		map(changes) {
			if (changes.empty || this.isEmpty) return this;
			let chunks = [], chunkPos = [], maxPoint = -1;
			let spilled;
			let spill = (from, to, value) => {
				if (!spilled) spilled = new RangeSetBuilder();
				spilled.addRange(from, to, value, false);
			};
			for (let i = 0; i < this.chunk.length; i++) {
				let start = this.chunkPos[i], chunk = this.chunk[i];
				let touch = changes.touchesRange(start, start + chunk.length);
				if (touch === false) {
					maxPoint = Math.max(maxPoint, chunk.maxPoint);
					chunks.push(chunk);
					chunkPos.push(changes.mapPos(start));
				} else if (touch === true) {
					let [prevPos, prevSide] = !chunks.length ? [-1, -1] : [last(chunkPos) + last(chunks).length, last(last(chunks).value).endSide];
					let { mapped, pos } = chunk.map(start, changes, prevPos, prevSide, spill);
					if (mapped) {
						maxPoint = Math.max(maxPoint, mapped.maxPoint);
						chunks.push(mapped);
						chunkPos.push(pos);
					}
				}
			}
			let next = this.nextLayer.map(changes);
			if (spilled) next = spilled.finishInner(next);
			return chunks.length == 0 ? next : new RangeSet(chunkPos, chunks, next || RangeSet.empty, maxPoint);
		}
		/**
		Iterate over the ranges that touch the region `from` to `to`,
		calling `f` for each. There is no guarantee that the ranges will
		be reported in any specific order. When the callback returns
		`false`, iteration stops.
		*/
		between(from, to, f) {
			if (this.isEmpty) return;
			for (let i = 0; i < this.chunk.length; i++) {
				let start = this.chunkPos[i], chunk = this.chunk[i];
				if (to >= start && from <= start + chunk.length && chunk.between(start, from - start, to - start, f) === false) return;
			}
			this.nextLayer.between(from, to, f);
		}
		/**
		Iterate over the ranges in this set, in order, including all
		ranges that end at or after `from`.
		*/
		iter(from = 0) {
			return HeapCursor.from([this]).goto(from);
		}
		/**
		@internal
		*/
		get isEmpty() {
			return this.nextLayer == this;
		}
		/**
		Iterate over the ranges in a collection of sets, in order,
		starting from `from`.
		*/
		static iter(sets, from = 0) {
			return HeapCursor.from(sets).goto(from);
		}
		/**
		Iterate over two groups of sets, calling methods on `comparator`
		to notify it of possible differences.
		*/
		static compare(oldSets, newSets, textDiff, comparator, minPointSize = -1) {
			let a = oldSets.filter((set) => set.maxPoint > 0 || !set.isEmpty && set.maxPoint >= minPointSize);
			let b = newSets.filter((set) => set.maxPoint > 0 || !set.isEmpty && set.maxPoint >= minPointSize);
			let sharedChunks = findSharedChunks(a, b, textDiff);
			let sideA = new SpanCursor(a, sharedChunks, minPointSize);
			let sideB = new SpanCursor(b, sharedChunks, minPointSize);
			textDiff.iterGaps((fromA, fromB, length) => compare(sideA, fromA, sideB, fromB, length, comparator));
			if (textDiff.empty && textDiff.length == 0) compare(sideA, 0, sideB, 0, 0, comparator);
		}
		/**
		Compare the contents of two groups of range sets, returning true
		if they are equivalent in the given range.
		*/
		static eq(oldSets, newSets, from = 0, to) {
			if (to == null) to = 1e9 - 1;
			let a = oldSets.filter((set) => !set.isEmpty && newSets.indexOf(set) < 0);
			let b = newSets.filter((set) => !set.isEmpty && oldSets.indexOf(set) < 0);
			if (a.length != b.length) return false;
			if (!a.length) return true;
			let sharedChunks = findSharedChunks(a, b);
			let sideA = new SpanCursor(a, sharedChunks, 0).goto(from), sideB = new SpanCursor(b, sharedChunks, 0).goto(from);
			for (;;) {
				if (sideA.to != sideB.to || !sameValues(sideA.active, sideB.active) || sideA.point && (!sideB.point || !cmpVal(sideA.point, sideB.point))) return false;
				if (sideA.to > to) return true;
				sideA.next();
				sideB.next();
			}
		}
		/**
		Iterate over a group of range sets at the same time, notifying
		the iterator about the ranges covering every given piece of
		content. Returns the open count (see
		[`SpanIterator.span`](https://codemirror.net/6/docs/ref/#state.SpanIterator.span)) at the end
		of the iteration.
		*/
		static spans(sets, from, to, iterator, minPointSize = -1) {
			let cursor = new SpanCursor(sets, null, minPointSize).goto(from), pos = from;
			let openRanges = cursor.openStart;
			for (;;) {
				let curTo = Math.min(cursor.to, to);
				if (cursor.point) {
					let active = cursor.activeForPoint(cursor.to);
					let openCount = cursor.pointFrom < from ? active.length + 1 : cursor.point.startSide < 0 ? active.length : Math.min(active.length, openRanges);
					iterator.point(pos, curTo, cursor.point, active, openCount, cursor.pointRank);
					openRanges = Math.min(cursor.openEnd(curTo), active.length);
				} else if (curTo > pos) {
					iterator.span(pos, curTo, cursor.active, openRanges);
					openRanges = cursor.openEnd(curTo);
				}
				if (cursor.to > to) return openRanges + (cursor.point && cursor.to > to ? 1 : 0);
				pos = cursor.to;
				cursor.next();
			}
		}
		/**
		Create a range set for the given range or array of ranges. By
		default, this expects the ranges to be _sorted_ (by start
		position and, if two start at the same position,
		`value.startSide`). You can pass `true` as second argument to
		cause the method to sort them.
		*/
		static of(ranges, sort = false) {
			let build = new RangeSetBuilder();
			for (let range of ranges instanceof Range$1 ? [ranges] : sort ? lazySort(ranges) : ranges) build.add(range.from, range.to, range.value);
			return build.finish();
		}
		/**
		Join an array of range sets into a single set.
		*/
		static join(sets) {
			if (!sets.length) return RangeSet.empty;
			let result = last(sets);
			for (let i = sets.length - 2; i >= 0; i--) for (let layer = sets[i]; layer != RangeSet.empty; layer = layer.nextLayer) result = new RangeSet(layer.chunkPos, layer.chunk, result, Math.max(layer.maxPoint, result.maxPoint));
			return result;
		}
	};
	/**
	The empty set of ranges.
	*/
	RangeSet.empty = /*@__PURE__*/ new RangeSet([], [], null, -1);
	function last(arr) {
		return arr[arr.length - 1];
	}
	function lazySort(ranges) {
		if (ranges.length > 1) for (let prev = ranges[0], i = 1; i < ranges.length; i++) {
			let cur = ranges[i];
			if (cmpRange(prev, cur) > 0) return ranges.slice().sort(cmpRange);
			prev = cur;
		}
		return ranges;
	}
	RangeSet.empty.nextLayer = RangeSet.empty;
	/**
	A range set builder is a data structure that helps build up a
	[range set](https://codemirror.net/6/docs/ref/#state.RangeSet) directly, without first allocating
	an array of [`Range`](https://codemirror.net/6/docs/ref/#state.Range) objects.
	*/
	var RangeSetBuilder = class RangeSetBuilder {
		finishChunk(newArrays) {
			this.chunks.push(new Chunk(this.from, this.to, this.value, this.maxPoint));
			this.chunkPos.push(this.chunkStart);
			this.chunkStart = -1;
			this.setMaxPoint = Math.max(this.setMaxPoint, this.maxPoint);
			this.maxPoint = -1;
			if (newArrays) {
				this.from = [];
				this.to = [];
				this.value = [];
			}
		}
		/**
		Create an empty builder.
		*/
		constructor() {
			this.chunks = [];
			this.chunkPos = [];
			this.chunkStart = -1;
			this.last = null;
			this.lastFrom = -1e9;
			this.lastTo = -1e9;
			this.from = [];
			this.to = [];
			this.value = [];
			this.maxPoint = -1;
			this.setMaxPoint = -1;
			this.nextLayer = null;
		}
		/**
		Add a range. Ranges should be added in sorted (by `from` and
		`value.startSide`) order.
		*/
		add(from, to, value) {
			this.addRange(from, to, value, true);
		}
		/**
		@internal
		*/
		addRange(from, to, value, strict) {
			if (!this.addInner(from, to, value, strict)) (this.nextLayer || (this.nextLayer = new RangeSetBuilder())).addRange(from, to, value, strict);
		}
		/**
		@internal
		*/
		addInner(from, to, value, strict) {
			let diff = from - this.lastTo || value.startSide - this.last.endSide;
			if (strict && diff <= 0 && (from - this.lastFrom || value.startSide - this.last.startSide) < 0) throw new Error("Ranges must be added sorted by `from` position and `startSide`");
			if (diff < 0) return false;
			if (this.from.length == 250) this.finishChunk(true);
			if (this.chunkStart < 0) this.chunkStart = from;
			this.from.push(from - this.chunkStart);
			this.to.push(to - this.chunkStart);
			this.last = value;
			this.lastFrom = from;
			this.lastTo = to;
			this.value.push(value);
			if (value.point) this.maxPoint = Math.max(this.maxPoint, to - from);
			return true;
		}
		/**
		@internal
		*/
		addChunk(from, chunk) {
			if ((from - this.lastTo || chunk.value[0].startSide - this.last.endSide) < 0) return false;
			if (this.from.length) this.finishChunk(true);
			this.setMaxPoint = Math.max(this.setMaxPoint, chunk.maxPoint);
			this.chunks.push(chunk);
			this.chunkPos.push(from);
			let last = chunk.value.length - 1;
			this.last = chunk.value[last];
			this.lastFrom = chunk.from[last] + from;
			this.lastTo = chunk.to[last] + from;
			return true;
		}
		/**
		Finish the range set. Returns the new set. The builder can't be
		used anymore after this has been called.
		*/
		finish() {
			return this.finishInner(RangeSet.empty);
		}
		/**
		@internal
		*/
		finishInner(next) {
			if (this.from.length) this.finishChunk(false);
			if (this.chunks.length == 0) return next;
			let result = RangeSet.create(this.chunkPos, this.chunks, this.nextLayer ? this.nextLayer.finishInner(next) : next, this.setMaxPoint);
			this.from = null;
			return result;
		}
	};
	function findSharedChunks(a, b, textDiff) {
		let inA = /* @__PURE__ */ new Map();
		for (let set of a) for (let i = 0; i < set.chunk.length; i++) if (set.chunk[i].maxPoint <= 0) inA.set(set.chunk[i], set.chunkPos[i]);
		let shared = /* @__PURE__ */ new Set();
		for (let set of b) for (let i = 0; i < set.chunk.length; i++) {
			let known = inA.get(set.chunk[i]);
			if (known != null && (textDiff ? textDiff.mapPos(known) : known) == set.chunkPos[i] && !(textDiff === null || textDiff === void 0 ? void 0 : textDiff.touchesRange(known, known + set.chunk[i].length))) shared.add(set.chunk[i]);
		}
		return shared;
	}
	var LayerCursor = class {
		constructor(layer, skip, minPoint, rank = 0) {
			this.layer = layer;
			this.skip = skip;
			this.minPoint = minPoint;
			this.rank = rank;
		}
		get startSide() {
			return this.value ? this.value.startSide : 0;
		}
		get endSide() {
			return this.value ? this.value.endSide : 0;
		}
		goto(pos, side = -1e9) {
			this.chunkIndex = this.rangeIndex = 0;
			this.gotoInner(pos, side, false);
			return this;
		}
		gotoInner(pos, side, forward) {
			while (this.chunkIndex < this.layer.chunk.length) {
				let next = this.layer.chunk[this.chunkIndex];
				if (!(this.skip && this.skip.has(next) || this.layer.chunkEnd(this.chunkIndex) < pos || next.maxPoint < this.minPoint)) break;
				this.chunkIndex++;
				forward = false;
			}
			if (this.chunkIndex < this.layer.chunk.length) {
				let rangeIndex = this.layer.chunk[this.chunkIndex].findIndex(pos - this.layer.chunkPos[this.chunkIndex], side, true);
				if (!forward || this.rangeIndex < rangeIndex) this.setRangeIndex(rangeIndex);
			}
			this.next();
		}
		forward(pos, side) {
			if ((this.to - pos || this.endSide - side) < 0) this.gotoInner(pos, side, true);
		}
		next() {
			for (;;) if (this.chunkIndex == this.layer.chunk.length) {
				this.from = this.to = 1e9;
				this.value = null;
				break;
			} else {
				let chunkPos = this.layer.chunkPos[this.chunkIndex], chunk = this.layer.chunk[this.chunkIndex];
				let from = chunkPos + chunk.from[this.rangeIndex];
				this.from = from;
				this.to = chunkPos + chunk.to[this.rangeIndex];
				this.value = chunk.value[this.rangeIndex];
				this.setRangeIndex(this.rangeIndex + 1);
				if (this.minPoint < 0 || this.value.point && this.to - this.from >= this.minPoint) break;
			}
		}
		setRangeIndex(index) {
			if (index == this.layer.chunk[this.chunkIndex].value.length) {
				this.chunkIndex++;
				if (this.skip) while (this.chunkIndex < this.layer.chunk.length && this.skip.has(this.layer.chunk[this.chunkIndex])) this.chunkIndex++;
				this.rangeIndex = 0;
			} else this.rangeIndex = index;
		}
		nextChunk() {
			this.chunkIndex++;
			this.rangeIndex = 0;
			this.next();
		}
		compare(other) {
			return this.from - other.from || this.startSide - other.startSide || this.rank - other.rank || this.to - other.to || this.endSide - other.endSide;
		}
	};
	var HeapCursor = class HeapCursor {
		constructor(heap) {
			this.heap = heap;
		}
		static from(sets, skip = null, minPoint = -1) {
			let heap = [];
			for (let i = 0; i < sets.length; i++) for (let cur = sets[i]; !cur.isEmpty; cur = cur.nextLayer) if (cur.maxPoint >= minPoint) heap.push(new LayerCursor(cur, skip, minPoint, i));
			return heap.length == 1 ? heap[0] : new HeapCursor(heap);
		}
		get startSide() {
			return this.value ? this.value.startSide : 0;
		}
		goto(pos, side = -1e9) {
			for (let cur of this.heap) cur.goto(pos, side);
			for (let i = this.heap.length >> 1; i >= 0; i--) heapBubble(this.heap, i);
			this.next();
			return this;
		}
		forward(pos, side) {
			for (let cur of this.heap) cur.forward(pos, side);
			for (let i = this.heap.length >> 1; i >= 0; i--) heapBubble(this.heap, i);
			if ((this.to - pos || this.value.endSide - side) < 0) this.next();
		}
		next() {
			if (this.heap.length == 0) {
				this.from = this.to = 1e9;
				this.value = null;
				this.rank = -1;
			} else {
				let top = this.heap[0];
				this.from = top.from;
				this.to = top.to;
				this.value = top.value;
				this.rank = top.rank;
				if (top.value) top.next();
				heapBubble(this.heap, 0);
			}
		}
	};
	function heapBubble(heap, index) {
		for (let cur = heap[index];;) {
			let childIndex = (index << 1) + 1;
			if (childIndex >= heap.length) break;
			let child = heap[childIndex];
			if (childIndex + 1 < heap.length && child.compare(heap[childIndex + 1]) >= 0) {
				child = heap[childIndex + 1];
				childIndex++;
			}
			if (cur.compare(child) < 0) break;
			heap[childIndex] = cur;
			heap[index] = child;
			index = childIndex;
		}
	}
	var SpanCursor = class {
		constructor(sets, skip, minPoint) {
			this.minPoint = minPoint;
			this.active = [];
			this.activeTo = [];
			this.activeRank = [];
			this.minActive = -1;
			this.point = null;
			this.pointFrom = 0;
			this.pointRank = 0;
			this.to = -1e9;
			this.endSide = 0;
			this.openStart = -1;
			this.cursor = HeapCursor.from(sets, skip, minPoint);
		}
		goto(pos, side = -1e9) {
			this.cursor.goto(pos, side);
			this.active.length = this.activeTo.length = this.activeRank.length = 0;
			this.minActive = -1;
			this.to = pos;
			this.endSide = side;
			this.openStart = -1;
			this.next();
			return this;
		}
		forward(pos, side) {
			while (this.minActive > -1 && (this.activeTo[this.minActive] - pos || this.active[this.minActive].endSide - side) < 0) this.removeActive(this.minActive);
			this.cursor.forward(pos, side);
		}
		removeActive(index) {
			remove(this.active, index);
			remove(this.activeTo, index);
			remove(this.activeRank, index);
			this.minActive = findMinIndex(this.active, this.activeTo);
		}
		addActive(trackOpen) {
			let i = 0, { value, to, rank } = this.cursor;
			while (i < this.activeRank.length && (rank - this.activeRank[i] || to - this.activeTo[i]) > 0) i++;
			insert(this.active, i, value);
			insert(this.activeTo, i, to);
			insert(this.activeRank, i, rank);
			if (trackOpen) insert(trackOpen, i, this.cursor.from);
			this.minActive = findMinIndex(this.active, this.activeTo);
		}
		next() {
			let from = this.to, wasPoint = this.point;
			this.point = null;
			let trackOpen = this.openStart < 0 ? [] : null;
			for (;;) {
				let a = this.minActive;
				if (a > -1 && (this.activeTo[a] - this.cursor.from || this.active[a].endSide - this.cursor.startSide) < 0) {
					if (this.activeTo[a] > from) {
						this.to = this.activeTo[a];
						this.endSide = this.active[a].endSide;
						break;
					}
					this.removeActive(a);
					if (trackOpen) remove(trackOpen, a);
				} else if (!this.cursor.value) {
					this.to = this.endSide = 1e9;
					break;
				} else if (this.cursor.from > from) {
					this.to = this.cursor.from;
					this.endSide = this.cursor.startSide;
					break;
				} else {
					let nextVal = this.cursor.value;
					if (!nextVal.point) {
						this.addActive(trackOpen);
						this.cursor.next();
					} else if (wasPoint && this.cursor.to == this.to && this.cursor.from < this.cursor.to) this.cursor.next();
					else {
						this.point = nextVal;
						this.pointFrom = this.cursor.from;
						this.pointRank = this.cursor.rank;
						this.to = this.cursor.to;
						this.endSide = nextVal.endSide;
						this.cursor.next();
						this.forward(this.to, this.endSide);
						break;
					}
				}
			}
			if (trackOpen) {
				this.openStart = 0;
				for (let i = trackOpen.length - 1; i >= 0 && trackOpen[i] < from; i--) this.openStart++;
			}
		}
		activeForPoint(to) {
			if (!this.active.length) return this.active;
			let active = [];
			for (let i = this.active.length - 1; i >= 0; i--) {
				if (this.activeRank[i] < this.pointRank) break;
				if (this.activeTo[i] > to || this.activeTo[i] == to && this.active[i].endSide >= this.point.endSide) active.push(this.active[i]);
			}
			return active.reverse();
		}
		openEnd(to) {
			let open = 0;
			for (let i = this.activeTo.length - 1; i >= 0 && this.activeTo[i] > to; i--) open++;
			return open;
		}
	};
	function compare(a, startA, b, startB, length, comparator) {
		a.goto(startA);
		b.goto(startB);
		let endB = startB + length;
		let pos = startB, dPos = startB - startA;
		let bounds = !!comparator.boundChange;
		for (let boundChange = false;;) {
			let dEnd = a.to + dPos - b.to, diff = dEnd || a.endSide - b.endSide;
			let end = diff < 0 ? a.to + dPos : b.to, clipEnd = Math.min(end, endB);
			if (a.point || b.point) {
				if (!(a.point && b.point && cmpVal(a.point, b.point) && sameValues(a.activeForPoint(a.to), b.activeForPoint(b.to)))) comparator.comparePoint(pos, clipEnd, a.point, b.point);
				boundChange = false;
			} else {
				if (boundChange) {
					comparator.boundChange(pos);
					boundChange = false;
				}
				if (clipEnd > pos && !sameValues(a.active, b.active)) comparator.compareRange(pos, clipEnd, a.active, b.active);
				if (bounds && clipEnd < endB && (dEnd || a.openEnd(end) != b.openEnd(end))) boundChange = true;
			}
			if (end > endB) break;
			pos = end;
			if (diff <= 0) a.next();
			if (diff >= 0) b.next();
		}
	}
	function sameValues(a, b) {
		if (a.length != b.length) return false;
		for (let i = 0; i < a.length; i++) if (a[i] != b[i] && !cmpVal(a[i], b[i])) return false;
		return true;
	}
	function remove(array, index) {
		for (let i = index, e = array.length - 1; i < e; i++) array[i] = array[i + 1];
		array.pop();
	}
	function insert(array, index, value) {
		for (let i = array.length - 1; i >= index; i--) array[i + 1] = array[i];
		array[index] = value;
	}
	function findMinIndex(value, array) {
		let found = -1, foundPos = 1e9;
		for (let i = 0; i < array.length; i++) if ((array[i] - foundPos || value[i].endSide - value[found].endSide) < 0) {
			found = i;
			foundPos = array[i];
		}
		return found;
	}
	/**
	Count the column position at the given offset into the string,
	taking extending characters and tab size into account.
	*/
	function countColumn(string, tabSize, to = string.length) {
		let n = 0;
		for (let i = 0; i < to && i < string.length;) if (string.charCodeAt(i) == 9) {
			n += tabSize - n % tabSize;
			i++;
		} else {
			n++;
			i = findClusterBreak(string, i);
		}
		return n;
	}
	/**
	Find the offset that corresponds to the given column position in a
	string, taking extending characters and tab size into account. By
	default, the string length is returned when it is too short to
	reach the column. Pass `strict` true to make it return -1 in that
	situation.
	*/
	function findColumn(string, col, tabSize, strict) {
		for (let i = 0, n = 0;;) {
			if (n >= col) return i;
			if (i == string.length) break;
			n += string.charCodeAt(i) == 9 ? tabSize - n % tabSize : 1;
			i = findClusterBreak(string, i);
		}
		return strict === true ? -1 : string.length;
	}
	// node_modules/style-mod/src/style-mod.js
	const C = "ͼ";
	const COUNT = typeof Symbol == "undefined" ? "__ͼ" : Symbol.for(C);
	const SET = typeof Symbol == "undefined" ? "__styleSet" + Math.floor(Math.random() * 1e8) : Symbol("styleSet");
	const top = typeof globalThis != "undefined" ? globalThis : typeof window != "undefined" ? window : {};
	var StyleModule = class {
		constructor(spec, options) {
			this.rules = [];
			let { finish } = options || {};
			function render(selectors, spec, target, isKeyframes) {
				let local = [], isAt = /^@(\w+)\b/.exec(selectors[0]), keyframes = isAt && isAt[1] == "keyframes";
				if (isAt && spec == null) return target.push(selectors[0] + ";");
				for (let prop in spec) {
					let value = spec[prop];
					if (/&/.test(prop)) render(prop.split(/,\s*/).map((part) => selectors.map((sel) => part.replace(/&/, sel))).reduce((a, b) => a.concat(b)), value, target);
					else if (value && typeof value == "object") {
						if (!isAt) throw new RangeError("The value of a property (" + prop + ") should be a primitive value.");
						render(splitSelector(prop), value, local, keyframes);
					} else if (value != null) {
						if (!/^--/.test(prop)) prop = prop.replace(/_.*/, "").replace(/[A-Z]/g, (l) => "-" + l.toLowerCase());
						local.push(prop + ": " + value + ";");
					}
				}
				if (local.length || keyframes) target.push((finish && !isAt && !isKeyframes ? selectors.map(finish) : selectors).join(", ") + " {" + local.join(" ") + "}");
			}
			for (let prop in spec) render(splitSelector(prop), spec[prop], this.rules);
		}
		getRules() {
			return this.rules.join("\n");
		}
		static newName() {
			let id = top[COUNT] || 1;
			top[COUNT] = id + 1;
			return C + id.toString(36);
		}
		static mount(root, modules, options) {
			let set = root[SET], nonce = options && options.nonce;
			if (!set) set = new StyleSet(root, nonce);
			else if (nonce) set.setNonce(nonce);
			set.mount(Array.isArray(modules) ? modules : [modules], root);
		}
	};
	function splitSelector(selector) {
		if (/^@/.test(selector)) return [selector];
		let result = [], depth = 0, inStr = null, lastNonSpace = 0, cut = 0;
		for (let i = 0; i < selector.length; i++) {
			let next = selector[i];
			if (next == "\\") i++;
			else if (next == "\"" || next == "'") {
				if (next == inStr) inStr = false;
				else if (!inStr) inStr = next;
			} else if ((next == "[" || next == "(") && !inStr) depth++;
			else if ((next == "]" || next == ")") && !inStr) depth--;
			else if (next == "," && !depth && !inStr) {
				result.push(selector.slice(cut, lastNonSpace));
				cut = i + 1;
			}
			if (/\S/.test(next)) lastNonSpace = i + 1;
			else if (i == cut) cut++;
		}
		result.push(selector.slice(cut, lastNonSpace));
		return result;
	}
	let adoptedSet = /* @__PURE__ */ new Map();
	var StyleSet = class {
		constructor(root, nonce) {
			let doc = root.ownerDocument || root, win = doc.defaultView;
			if (!root.head && root.adoptedStyleSheets && win.CSSStyleSheet) {
				let adopted = adoptedSet.get(doc);
				if (adopted) return root[SET] = adopted;
				this.sheet = new win.CSSStyleSheet();
				adoptedSet.set(doc, this);
			} else {
				this.styleTag = doc.createElement("style");
				if (nonce) this.styleTag.setAttribute("nonce", nonce);
			}
			this.modules = [];
			root[SET] = this;
		}
		mount(modules, root) {
			let sheet = this.sheet;
			let pos = 0, j = 0;
			let changed = false;
			for (let i = 0; i < modules.length; i++) {
				let mod = modules[i], index = this.modules.indexOf(mod);
				if (index < j && index > -1) {
					this.modules.splice(index, 1);
					changed = true;
					j--;
					index = -1;
				}
				if (index == -1) {
					this.modules.splice(j++, 0, mod);
					changed = true;
					if (sheet) for (let k = 0; k < mod.rules.length; k++) sheet.insertRule(mod.rules[k], pos++);
				} else {
					while (j < index) pos += this.modules[j++].rules.length;
					pos += mod.rules.length;
					j++;
				}
			}
			if (sheet) {
				if (root.adoptedStyleSheets.indexOf(this.sheet) < 0) root.adoptedStyleSheets = [this.sheet, ...root.adoptedStyleSheets];
			} else {
				if (changed) {
					let text = "";
					for (let i = 0; i < this.modules.length; i++) text += this.modules[i].getRules() + "\n";
					this.styleTag.textContent = text;
				}
				let target = root.head || root;
				if (this.styleTag.parentNode != target) target.insertBefore(this.styleTag, target.firstChild);
			}
		}
		setNonce(nonce) {
			if (this.styleTag && this.styleTag.getAttribute("nonce") != nonce) this.styleTag.setAttribute("nonce", nonce);
		}
	};
	// node_modules/w3c-keyname/index.js
	var base = {
		8: "Backspace",
		9: "Tab",
		10: "Enter",
		12: "NumLock",
		13: "Enter",
		16: "Shift",
		17: "Control",
		18: "Alt",
		20: "CapsLock",
		27: "Escape",
		32: " ",
		33: "PageUp",
		34: "PageDown",
		35: "End",
		36: "Home",
		37: "ArrowLeft",
		38: "ArrowUp",
		39: "ArrowRight",
		40: "ArrowDown",
		44: "PrintScreen",
		45: "Insert",
		46: "Delete",
		59: ";",
		61: "=",
		91: "Meta",
		92: "Meta",
		106: "*",
		107: "+",
		108: ",",
		109: "-",
		110: ".",
		111: "/",
		144: "NumLock",
		145: "ScrollLock",
		160: "Shift",
		161: "Shift",
		162: "Control",
		163: "Control",
		164: "Alt",
		165: "Alt",
		173: "-",
		186: ";",
		187: "=",
		188: ",",
		189: "-",
		190: ".",
		191: "/",
		192: "`",
		219: "[",
		220: "\\",
		221: "]",
		222: "'"
	};
	var shift = {
		48: ")",
		49: "!",
		50: "@",
		51: "#",
		52: "$",
		53: "%",
		54: "^",
		55: "&",
		56: "*",
		57: "(",
		59: ":",
		61: "+",
		173: "_",
		186: ":",
		187: "+",
		188: "<",
		189: "_",
		190: ">",
		191: "?",
		192: "~",
		219: "{",
		220: "|",
		221: "}",
		222: "\""
	};
	var mac = typeof navigator != "undefined" && /Mac/.test(navigator.platform);
	var ie$1 = typeof navigator != "undefined" && /MSIE \d|Trident\/(?:[7-9]|\d{2,})\..*rv:(\d+)/.exec(navigator.userAgent);
	for (var i = 0; i < 10; i++) base[48 + i] = base[96 + i] = String(i);
	for (var i = 1; i <= 24; i++) base[i + 111] = "F" + i;
	for (var i = 65; i <= 90; i++) {
		base[i] = String.fromCharCode(i + 32);
		shift[i] = String.fromCharCode(i);
	}
	for (var code in base) if (!shift.hasOwnProperty(code)) shift[code] = base[code];
	function keyName(event) {
		var name = !(mac && event.metaKey && event.shiftKey && !event.ctrlKey && !event.altKey || ie$1 && event.shiftKey && event.key && event.key.length == 1 || event.key == "Unidentified") && event.key || (event.shiftKey ? shift : base)[event.keyCode] || event.key || "Unidentified";
		if (name == "Esc") name = "Escape";
		if (name == "Del") name = "Delete";
		if (name == "Left") name = "ArrowLeft";
		if (name == "Up") name = "ArrowUp";
		if (name == "Right") name = "ArrowRight";
		if (name == "Down") name = "ArrowDown";
		return name;
	}
	// node_modules/@codemirror/view/dist/index.js
	let nav = typeof navigator != "undefined" ? navigator : {
		userAgent: "",
		vendor: "",
		platform: ""
	};
	let doc = typeof document != "undefined" ? document : { documentElement: { style: {} } };
	const ie_edge = /*@__PURE__*/ /Edge\/(\d+)/.exec(nav.userAgent);
	const ie_upto10 = /*@__PURE__*/ /MSIE \d/.test(nav.userAgent);
	const ie_11up = /*@__PURE__*/ /Trident\/(?:[7-9]|\d{2,})\..*rv:(\d+)/.exec(nav.userAgent);
	const ie = !!(ie_upto10 || ie_11up || ie_edge);
	const gecko = !ie && /*@__PURE__*/ /gecko\/(\d+)/i.test(nav.userAgent);
	const chrome = !ie && /*@__PURE__*/ /Chrome\/(\d+)/.exec(nav.userAgent);
	const webkit = "webkitFontSmoothing" in doc.documentElement.style;
	const safari = !ie && /*@__PURE__*/ /Apple Computer/.test(nav.vendor);
	const ios = safari && (/*@__PURE__*/ /Mobile\/\w+/.test(nav.userAgent) || nav.maxTouchPoints > 2);
	var browser = {
		mac: ios || /*@__PURE__*/ /Mac/.test(nav.platform),
		windows: /*@__PURE__*/ /Win/.test(nav.platform),
		linux: /*@__PURE__*/ /Linux|X11/.test(nav.platform),
		ie,
		ie_version: ie_upto10 ? doc.documentMode || 6 : ie_11up ? +ie_11up[1] : ie_edge ? +ie_edge[1] : 0,
		gecko,
		gecko_version: gecko ? +(/*@__PURE__*/ /Firefox\/(\d+)/.exec(nav.userAgent) || [0, 0])[1] : 0,
		chrome: !!chrome,
		chrome_version: chrome ? +chrome[1] : 0,
		ios,
		android: /*@__PURE__*/ /Android\b/.test(nav.userAgent),
		webkit,
		webkit_version: webkit ? +(/*@__PURE__*/ /\bAppleWebKit\/(\d+)/.exec(nav.userAgent) || [0, 0])[1] : 0,
		safari,
		safari_version: safari ? +(/*@__PURE__*/ /\bVersion\/(\d+(\.\d+)?)/.exec(nav.userAgent) || [0, 0])[1] : 0,
		tabSize: doc.documentElement.style.tabSize != null ? "tab-size" : "-moz-tab-size"
	};
	function combineAttrs(source, target) {
		for (let name in source) if (name == "class" && target.class) target.class += " " + source.class;
		else if (name == "style" && target.style) target.style += ";" + source.style;
		else target[name] = source[name];
		return target;
	}
	const noAttrs = /*@__PURE__*/ Object.create(null);
	function attrsEq(a, b, ignore) {
		if (a == b) return true;
		if (!a) a = noAttrs;
		if (!b) b = noAttrs;
		let keysA = Object.keys(a), keysB = Object.keys(b);
		if (keysA.length - 0 != keysB.length - 0) return false;
		for (let key of keysA) if (key != ignore && (keysB.indexOf(key) == -1 || a[key] !== b[key])) return false;
		return true;
	}
	function setAttrs(dom, attrs) {
		for (let i = dom.attributes.length - 1; i >= 0; i--) {
			let name = dom.attributes[i].name;
			if (attrs[name] == null) dom.removeAttribute(name);
		}
		for (let name in attrs) {
			let value = attrs[name];
			if (name == "style") dom.style.cssText = value;
			else if (dom.getAttribute(name) != value) dom.setAttribute(name, value);
		}
	}
	function updateAttrs(dom, prev, attrs) {
		let changed = false;
		if (prev) {
			for (let name in prev) if (!(attrs && name in attrs)) {
				changed = true;
				if (name == "style") dom.style.cssText = "";
				else dom.removeAttribute(name);
			}
		}
		if (attrs) {
			for (let name in attrs) if (!(prev && prev[name] == attrs[name])) {
				changed = true;
				if (name == "style") dom.style.cssText = attrs[name];
				else dom.setAttribute(name, attrs[name]);
			}
		}
		return changed;
	}
	function getAttrs(dom) {
		let attrs = Object.create(null);
		for (let i = 0; i < dom.attributes.length; i++) {
			let attr = dom.attributes[i];
			attrs[attr.name] = attr.value;
		}
		return attrs;
	}
	/**
	Widgets added to the content are described by subclasses of this
	class. Using a description object like that makes it possible to
	delay creating of the DOM structure for a widget until it is
	needed, and to avoid redrawing widgets even if the decorations
	that define them are recreated.
	*/
	var WidgetType = class {
		/**
		Compare this instance to another instance of the same type.
		(TypeScript can't express this, but only instances of the same
		specific class will be passed to this method.) This is used to
		avoid redrawing widgets when they are replaced by a new
		decoration of the same type. The default implementation just
		returns `false`, which will cause new instances of the widget to
		always be redrawn.
		*/
		eq(widget) {
			return false;
		}
		/**
		Update a DOM element created by a widget of the same type (but
		different, non-`eq` content) to reflect this widget. May return
		true to indicate that it could update, false to indicate it
		couldn't (in which case the widget will be redrawn). The default
		implementation just returns false.
		*/
		updateDOM(dom, view, from) {
			return false;
		}
		/**
		@internal
		*/
		compare(other) {
			return this == other || this.constructor == other.constructor && this.eq(other);
		}
		/**
		The estimated height this widget will have, to be used when
		estimating the height of content that hasn't been drawn. May
		return -1 to indicate you don't know. The default implementation
		returns -1.
		*/
		get estimatedHeight() {
			return -1;
		}
		/**
		For inline widgets that are displayed inline (as opposed to
		`inline-block`) and introduce line breaks (through `<br>` tags
		or textual newlines), this must indicate the amount of line
		breaks they introduce. Defaults to 0.
		*/
		get lineBreaks() {
			return 0;
		}
		/**
		Can be used to configure which kinds of events inside the widget
		should be ignored by the editor. The default is to ignore all
		events.
		*/
		ignoreEvent(event) {
			return true;
		}
		/**
		Override the way screen coordinates for positions at/in the
		widget are found. `pos` will be the offset into the widget, and
		`side` the side of the position that is being queried—less than
		zero for before, greater than zero for after, and zero for
		directly at that position.
		*/
		coordsAt(dom, pos, side) {
			return null;
		}
		/**
		@internal
		*/
		get isHidden() {
			return false;
		}
		/**
		@internal
		*/
		get editable() {
			return false;
		}
		/**
		This is called when the an instance of the widget is removed
		from the editor view.
		*/
		destroy(dom) {}
	};
	/**
	The different types of blocks that can occur in an editor view.
	*/
	var BlockType = /*@__PURE__*/ (function(BlockType) {
		/**
		A line of text.
		*/
		BlockType[BlockType["Text"] = 0] = "Text";
		/**
		A block widget associated with the position after it.
		*/
		BlockType[BlockType["WidgetBefore"] = 1] = "WidgetBefore";
		/**
		A block widget associated with the position before it.
		*/
		BlockType[BlockType["WidgetAfter"] = 2] = "WidgetAfter";
		/**
		A block widget [replacing](https://codemirror.net/6/docs/ref/#view.Decoration^replace) a range of content.
		*/
		BlockType[BlockType["WidgetRange"] = 3] = "WidgetRange";
		return BlockType;
	})(BlockType || (BlockType = {}));
	/**
	A decoration provides information on how to draw or style a piece
	of content. You'll usually use it wrapped in a
	[`Range`](https://codemirror.net/6/docs/ref/#state.Range), which adds a start and end position.
	@nonabstract
	*/
	var Decoration = class extends RangeValue {
		constructor(startSide, endSide, widget, spec) {
			super();
			this.startSide = startSide;
			this.endSide = endSide;
			this.widget = widget;
			this.spec = spec;
		}
		/**
		@internal
		*/
		get heightRelevant() {
			return false;
		}
		/**
		Create a mark decoration, which influences the styling of the
		content in its range. Nested mark decorations will cause nested
		DOM elements to be created. Nesting order is determined by
		precedence of the [facet](https://codemirror.net/6/docs/ref/#view.EditorView^decorations), with
		the higher-precedence decorations creating the inner DOM nodes.
		Such elements are split on line boundaries and on the boundaries
		of lower-precedence decorations.
		*/
		static mark(spec) {
			return new MarkDecoration(spec);
		}
		/**
		Create a widget decoration, which displays a DOM element at the
		given position.
		*/
		static widget(spec) {
			let side = Math.max(-1e4, Math.min(1e4, spec.side || 0)), block = !!spec.block;
			side += block && !spec.inlineOrder ? side > 0 ? 3e8 : -4e8 : side > 0 ? 1e8 : -1e8;
			return new PointDecoration(spec, side, side, block, spec.widget || null, false);
		}
		/**
		Create a replace decoration which replaces the given range with
		a widget, or simply hides it.
		*/
		static replace(spec) {
			let block = !!spec.block, startSide, endSide;
			if (spec.isBlockGap) {
				startSide = -5e8;
				endSide = 4e8;
			} else {
				let { start, end } = getInclusive(spec, block);
				startSide = (start ? block ? -3e8 : -1 : 5e8) - 1;
				endSide = (end ? block ? 2e8 : 1 : -6e8) + 1;
			}
			return new PointDecoration(spec, startSide, endSide, block, spec.widget || null, true);
		}
		/**
		Create a line decoration, which can add DOM attributes to the
		line starting at the given position.
		*/
		static line(spec) {
			return new LineDecoration(spec);
		}
		/**
		Build a [`DecorationSet`](https://codemirror.net/6/docs/ref/#view.DecorationSet) from the given
		decorated range or ranges. If the ranges aren't already sorted,
		pass `true` for `sort` to make the library sort them for you.
		*/
		static set(of, sort = false) {
			return RangeSet.of(of, sort);
		}
		/**
		@internal
		*/
		hasHeight() {
			return this.widget ? this.widget.estimatedHeight > -1 : false;
		}
	};
	/**
	The empty set of decorations.
	*/
	Decoration.none = RangeSet.empty;
	var MarkDecoration = class MarkDecoration extends Decoration {
		constructor(spec) {
			let { start, end } = getInclusive(spec);
			super(start ? -1 : 5e8, end ? 1 : -6e8, null, spec);
			this.tagName = spec.tagName || "span";
			this.attrs = spec.class && spec.attributes ? combineAttrs(spec.attributes, { class: spec.class }) : spec.class ? { class: spec.class } : spec.attributes || noAttrs;
		}
		eq(other) {
			return this == other || other instanceof MarkDecoration && this.tagName == other.tagName && attrsEq(this.attrs, other.attrs);
		}
		range(from, to = from) {
			if (from >= to) throw new RangeError("Mark decorations may not be empty");
			return super.range(from, to);
		}
	};
	MarkDecoration.prototype.point = false;
	var LineDecoration = class LineDecoration extends Decoration {
		constructor(spec) {
			super(-2e8, -2e8, null, spec);
		}
		eq(other) {
			return other instanceof LineDecoration && this.spec.class == other.spec.class && attrsEq(this.spec.attributes, other.spec.attributes);
		}
		range(from, to = from) {
			if (to != from) throw new RangeError("Line decoration ranges must be zero-length");
			return super.range(from, to);
		}
	};
	LineDecoration.prototype.mapMode = MapMode.TrackBefore;
	LineDecoration.prototype.point = true;
	var PointDecoration = class PointDecoration extends Decoration {
		constructor(spec, startSide, endSide, block, widget, isReplace) {
			super(startSide, endSide, widget, spec);
			this.block = block;
			this.isReplace = isReplace;
			this.mapMode = !block ? MapMode.TrackDel : startSide <= 0 ? MapMode.TrackBefore : MapMode.TrackAfter;
		}
		get type() {
			return this.startSide != this.endSide ? BlockType.WidgetRange : this.startSide <= 0 ? BlockType.WidgetBefore : BlockType.WidgetAfter;
		}
		get heightRelevant() {
			return this.block || !!this.widget && (this.widget.estimatedHeight >= 5 || this.widget.lineBreaks > 0);
		}
		eq(other) {
			return other instanceof PointDecoration && widgetsEq(this.widget, other.widget) && this.block == other.block && this.startSide == other.startSide && this.endSide == other.endSide;
		}
		range(from, to = from) {
			if (this.isReplace && (from > to || from == to && this.startSide > 0 && this.endSide <= 0)) throw new RangeError("Invalid range for replacement decoration");
			if (!this.isReplace && to != from) throw new RangeError("Widget decorations can only have zero-length ranges");
			return super.range(from, to);
		}
	};
	PointDecoration.prototype.point = true;
	function getInclusive(spec, block = false) {
		let { inclusiveStart: start, inclusiveEnd: end } = spec;
		if (start == null) start = spec.inclusive;
		if (end == null) end = spec.inclusive;
		return {
			start: start !== null && start !== void 0 ? start : block,
			end: end !== null && end !== void 0 ? end : block
		};
	}
	function widgetsEq(a, b) {
		return a == b || !!(a && b && a.compare(b));
	}
	function addRange(from, to, ranges, margin = 0) {
		let last = ranges.length - 1;
		if (last >= 0 && ranges[last] + margin >= from) ranges[last] = Math.max(ranges[last], to);
		else ranges.push(from, to);
	}
	/**
	A block wrapper defines a DOM node that wraps lines or other block
	wrappers at the top of the document. It affects any line or block
	widget that starts inside its range, including blocks starting
	directly at `from` but not including `to`.
	*/
	var BlockWrapper = class BlockWrapper extends RangeValue {
		constructor(tagName, attributes, rank) {
			super();
			this.tagName = tagName;
			this.attributes = attributes;
			this.rank = rank;
		}
		eq(other) {
			return other == this || other instanceof BlockWrapper && this.tagName == other.tagName && attrsEq(this.attributes, other.attributes);
		}
		/**
		Create a block wrapper object with the given tag name and
		attributes.
		*/
		static create(spec) {
			return new BlockWrapper(spec.tagName, spec.attributes || noAttrs, spec.rank == null ? 50 : Math.max(0, Math.min(spec.rank, 100)));
		}
		/**
		Create a range set from the given block wrapper ranges.
		*/
		static set(of, sort = false) {
			return RangeSet.of(of, sort);
		}
	};
	BlockWrapper.prototype.startSide = BlockWrapper.prototype.endSide = -1;
	const isElt = (node) => node.nodeType == 1;
	const isText = (node) => node.nodeType == 3;
	function getSelection(root) {
		let target;
		if (root.nodeType == 11) target = root.getSelection ? root : root.ownerDocument;
		else target = root;
		return target.getSelection();
	}
	function contains(dom, node) {
		return node ? dom == node || dom.contains(node.nodeType != 1 ? node.parentNode : node) : false;
	}
	function hasSelection(dom, selection) {
		if (!selection.anchorNode) return false;
		try {
			return contains(dom, selection.anchorNode);
		} catch (_) {
			return false;
		}
	}
	function clientRectsFor(dom) {
		if (isText(dom)) return textRange(dom, 0, dom.nodeValue.length).getClientRects();
		else if (isElt(dom)) return dom.getClientRects();
		else return [];
	}
	function isEquivalentPosition(node, off, targetNode, targetOff) {
		return targetNode ? scanFor(node, off, targetNode, targetOff, -1) || scanFor(node, off, targetNode, targetOff, 1) : false;
	}
	function domIndex(node) {
		for (var index = 0;; index++) {
			node = node.previousSibling;
			if (!node) return index;
		}
	}
	function isBlockElement(node) {
		return isElt(node) && /^(DIV|P|LI|UL|OL|BLOCKQUOTE|DD|DT|H\d|SECTION|PRE)$/.test(node.nodeName);
	}
	function scanFor(node, off, targetNode, targetOff, dir) {
		for (;;) {
			if (node == targetNode && off == targetOff) return true;
			if (off == (dir < 0 ? 0 : maxOffset(node))) {
				if (node.nodeName == "DIV") return false;
				let parent = node.parentNode;
				if (!parent || !isElt(parent)) return false;
				off = domIndex(node) + (dir < 0 ? 0 : 1);
				node = parent;
			} else if (isElt(node)) {
				node = node.childNodes[off + (dir < 0 ? -1 : 0)];
				if (isElt(node) && (node.nodeName == "IMG" || node.nodeName == "BR" || node.contentEditable == "false")) return false;
				off = dir < 0 ? maxOffset(node) : 0;
			} else return false;
		}
	}
	function maxOffset(node) {
		return isText(node) ? node.nodeValue.length : node.childNodes.length;
	}
	function flattenRect(rect, toLeft) {
		let { left, right } = rect;
		if (left == right) return rect;
		let x = toLeft ? left : right;
		return {
			left: x,
			right: x,
			top: rect.top,
			bottom: rect.bottom
		};
	}
	function clipMargins(rect, margins) {
		let { left, right, top, bottom } = rect;
		for (let margin of margins) {
			if (margin.left != null) left = Math.max(left, margin.left);
			if (margin.right != null) right = Math.min(right, margin.right);
			if (margin.top != null) top = Math.max(top, margin.top);
			if (margin.bottom != null) bottom = Math.min(bottom, margin.bottom);
		}
		return {
			left,
			right,
			top,
			bottom
		};
	}
	function windowRect(win) {
		let vp = win.visualViewport;
		if (vp) return {
			left: 0,
			right: vp.width,
			top: 0,
			bottom: vp.height
		};
		return {
			left: 0,
			right: win.innerWidth,
			top: 0,
			bottom: win.innerHeight
		};
	}
	function getScale(elt, rect) {
		let scaleX = rect.width / elt.offsetWidth;
		let scaleY = rect.height / elt.offsetHeight;
		if (scaleX > .995 && scaleX < 1.005 || !isFinite(scaleX) || Math.abs(rect.width - elt.offsetWidth) < 1) scaleX = 1;
		if (scaleY > .995 && scaleY < 1.005 || !isFinite(scaleY) || Math.abs(rect.height - elt.offsetHeight) < 1) scaleY = 1;
		return {
			scaleX,
			scaleY
		};
	}
	function scrollRectIntoView(dom, rect, margins, side, x, y, xMargin, yMargin, ltr) {
		let doc = dom.ownerDocument, win = doc.defaultView || window;
		for (let cur = dom, stop = false; cur && !stop;) if (isElt(cur)) {
			let bounding, top = cur == doc.body;
			let scaleX = 1, scaleY = 1, xScroll = true, yScroll = true;
			if (top) bounding = windowRect(win);
			else {
				let style = getComputedStyle(cur);
				if (/^(fixed|sticky)$/.test(style.position)) stop = true;
				if (cur.scrollHeight <= cur.clientHeight || !/auto|scroll/.test(style.overflowY)) yScroll = false;
				if (cur.scrollWidth <= cur.clientWidth || !/auto|scroll/.test(style.overflowX)) xScroll = false;
				if (!xScroll && !yScroll) {
					cur = cur.assignedSlot || cur.parentNode;
					continue;
				}
				let eltRect = cur.getBoundingClientRect();
				({scaleX, scaleY} = getScale(cur, eltRect));
				bounding = {
					left: eltRect.left,
					right: eltRect.left + cur.clientWidth * scaleX,
					top: eltRect.top,
					bottom: eltRect.top + cur.clientHeight * scaleY
				};
			}
			let clip = clipMargins(bounding, margins);
			let moveX = 0, moveY = 0;
			if (!yScroll);
			else if (y == "nearest") {
				if (rect.top < clip.top + yMargin) {
					moveY = rect.top - (clip.top + yMargin);
					if (side > 0 && rect.bottom > clip.bottom + moveY) moveY = rect.bottom - clip.bottom + yMargin;
				} else if (rect.bottom > clip.bottom - yMargin) {
					moveY = rect.bottom - clip.bottom + yMargin;
					if (side < 0 && rect.top - moveY < clip.top) moveY = rect.top - (clip.top + yMargin);
				}
			} else {
				let rectHeight = rect.bottom - rect.top, boundingHeight = clip.bottom - clip.top;
				moveY = (y == "center" && rectHeight <= boundingHeight ? rect.top + rectHeight / 2 - boundingHeight / 2 : y == "start" || y == "center" && side < 0 ? rect.top - yMargin : rect.bottom - boundingHeight + yMargin) - clip.top;
			}
			if (!xScroll);
			else if (x == "nearest") {
				if (rect.left < clip.left + xMargin) {
					moveX = rect.left - (clip.left + xMargin);
					if (side > 0 && rect.right > clip.right + moveX) moveX = rect.right - clip.right + xMargin;
				} else if (rect.right > clip.right - xMargin) {
					moveX = rect.right - clip.right + xMargin;
					if (side < 0 && rect.left < clip.left + moveX) moveX = rect.left - (clip.left + xMargin);
				}
			} else moveX = (x == "center" ? rect.left + (rect.right - rect.left) / 2 - (clip.right - clip.left) / 2 : x == "start" == ltr ? rect.left - xMargin : rect.right - (clip.right - clip.left) + xMargin) - clip.left;
			if (moveX || moveY) {
				if (top) win.scrollBy(moveX, moveY);
				else {
					let movedX = 0, movedY = 0;
					if (moveY) {
						let start = cur.scrollTop;
						cur.scrollTop += moveY / scaleY;
						movedY = (cur.scrollTop - start) * scaleY;
					}
					if (moveX) {
						let start = cur.scrollLeft;
						cur.scrollLeft += moveX / scaleX;
						movedX = (cur.scrollLeft - start) * scaleX;
					}
					rect = {
						left: rect.left - movedX,
						top: rect.top - movedY,
						right: rect.right - movedX,
						bottom: rect.bottom - movedY
					};
					if (movedX && Math.abs(movedX - moveX) < 1) x = "nearest";
					if (movedY && Math.abs(movedY - moveY) < 1) y = "nearest";
				}
			}
			if (top) break;
			if (rect.top < bounding.top || rect.bottom > bounding.bottom || rect.left < bounding.left || rect.right > bounding.right) rect = {
				left: Math.max(rect.left, bounding.left),
				right: Math.min(rect.right, bounding.right),
				top: Math.max(rect.top, bounding.top),
				bottom: Math.min(rect.bottom, bounding.bottom)
			};
			margins = margins.filter((m) => !cur.contains(m.elt));
			cur = cur.assignedSlot || cur.parentNode;
		} else if (cur.nodeType == 11) cur = cur.host;
		else break;
	}
	function scrollableParents(dom, getX = true) {
		let doc = dom.ownerDocument, x = null, y = null;
		for (let cur = dom.parentNode; cur;) if (cur == doc.body || (!getX || x) && y) break;
		else if (isElt(cur)) {
			if (!y && cur.scrollHeight > cur.clientHeight && /scroll|auto/.test(getComputedStyle(cur).overflowY)) y = cur;
			if (getX && !x && cur.scrollWidth > cur.clientWidth && /scroll|auto/.test(getComputedStyle(cur).overflowX)) x = cur;
			cur = cur.assignedSlot || cur.parentNode;
		} else if (cur.nodeType == 11) cur = cur.host;
		else break;
		return {
			x,
			y
		};
	}
	var DOMSelectionState = class {
		constructor() {
			this.anchorNode = null;
			this.anchorOffset = 0;
			this.focusNode = null;
			this.focusOffset = 0;
		}
		eq(domSel) {
			return this.anchorNode == domSel.anchorNode && this.anchorOffset == domSel.anchorOffset && this.focusNode == domSel.focusNode && this.focusOffset == domSel.focusOffset;
		}
		setRange(range) {
			let { anchorNode, focusNode } = range;
			this.set(anchorNode, Math.min(range.anchorOffset, anchorNode ? maxOffset(anchorNode) : 0), focusNode, Math.min(range.focusOffset, focusNode ? maxOffset(focusNode) : 0));
		}
		set(anchorNode, anchorOffset, focusNode, focusOffset) {
			this.anchorNode = anchorNode;
			this.anchorOffset = anchorOffset;
			this.focusNode = focusNode;
			this.focusOffset = focusOffset;
		}
	};
	function getScrollStack(target) {
		let stack = [];
		for (let cur = target; cur; cur = cur.nodeType == 11 ? cur.host : cur.parentNode) if (isElt(cur)) stack.push({
			node: cur,
			left: cur.scrollLeft,
			top: cur.scrollTop
		});
		return stack;
	}
	function restoreScrollStack(stack, vert = true) {
		for (let { node, left, top } of stack) {
			if (vert && node.scrollTop != top) node.scrollTop = top;
			if (node.scrollLeft != left) node.scrollLeft = left;
		}
	}
	let preventScrollSupported = null;
	if (browser.safari && browser.safari_version >= 26) preventScrollSupported = false;
	function focusPreventScroll(dom) {
		if (dom.setActive) return dom.setActive();
		if (preventScrollSupported) return dom.focus(preventScrollSupported);
		let stack = getScrollStack(dom);
		dom.focus(preventScrollSupported == null ? { get preventScroll() {
			preventScrollSupported = { preventScroll: true };
			return true;
		} } : void 0);
		if (!preventScrollSupported) {
			preventScrollSupported = false;
			restoreScrollStack(stack);
		}
	}
	let scratchRange;
	function textRange(node, from, to = from) {
		let range = scratchRange || (scratchRange = document.createRange());
		range.setEnd(node, to);
		range.setStart(node, from);
		return range;
	}
	function dispatchKey(elt, name, code, mods) {
		let options = {
			key: name,
			code: name,
			keyCode: code,
			which: code,
			cancelable: true
		};
		if (mods) ({altKey: options.altKey, ctrlKey: options.ctrlKey, shiftKey: options.shiftKey, metaKey: options.metaKey} = mods);
		let down = new KeyboardEvent("keydown", options);
		down.synthetic = true;
		elt.dispatchEvent(down);
		let up = new KeyboardEvent("keyup", options);
		up.synthetic = true;
		elt.dispatchEvent(up);
		return down.defaultPrevented || up.defaultPrevented;
	}
	function getRoot(node) {
		while (node) {
			if (node && (node.nodeType == 9 || node.nodeType == 11 && node.host)) return node;
			node = node.assignedSlot || node.parentNode;
		}
		return null;
	}
	function atElementStart(doc, selection) {
		let node = selection.focusNode, offset = selection.focusOffset;
		if (!node || selection.anchorNode != node || selection.anchorOffset != offset) return false;
		offset = Math.min(offset, maxOffset(node));
		for (;;) if (offset) {
			if (!isElt(node)) return false;
			let prev = node.childNodes[offset - 1];
			if (prev.contentEditable == "false") offset--;
			else {
				node = prev;
				offset = maxOffset(node);
			}
		} else if (node == doc) return true;
		else {
			offset = domIndex(node);
			node = node.parentNode;
		}
	}
	function isScrolledToBottom(elt) {
		if (elt instanceof Window) return elt.pageYOffset > Math.max(0, elt.document.documentElement.scrollHeight - elt.innerHeight - 4);
		return elt.scrollTop > Math.max(1, elt.scrollHeight - elt.clientHeight - 4);
	}
	function textNodeBefore(startNode, startOffset) {
		for (let node = startNode, offset = startOffset;;) if (isText(node) && offset > 0) return {
			node,
			offset
		};
		else if (isElt(node) && offset > 0) {
			if (node.contentEditable == "false") return null;
			node = node.childNodes[offset - 1];
			offset = maxOffset(node);
		} else if (node.parentNode && !isBlockElement(node)) {
			offset = domIndex(node);
			node = node.parentNode;
		} else return null;
	}
	function textNodeAfter(startNode, startOffset) {
		for (let node = startNode, offset = startOffset;;) if (isText(node) && offset < node.nodeValue.length) return {
			node,
			offset
		};
		else if (isElt(node) && offset < node.childNodes.length) {
			if (node.contentEditable == "false") return null;
			node = node.childNodes[offset];
			offset = 0;
		} else if (node.parentNode && !isBlockElement(node)) {
			offset = domIndex(node) + 1;
			node = node.parentNode;
		} else return null;
	}
	var DOMPos = class DOMPos {
		constructor(node, offset, precise = true) {
			this.node = node;
			this.offset = offset;
			this.precise = precise;
		}
		static before(dom, precise) {
			return new DOMPos(dom.parentNode, domIndex(dom), precise);
		}
		static after(dom, precise) {
			return new DOMPos(dom.parentNode, domIndex(dom) + 1, precise);
		}
	};
	/**
	Used to indicate [text direction](https://codemirror.net/6/docs/ref/#view.EditorView.textDirection).
	*/
	var Direction = /*@__PURE__*/ (function(Direction) {
		/**
		Left-to-right.
		*/
		Direction[Direction["LTR"] = 0] = "LTR";
		/**
		Right-to-left.
		*/
		Direction[Direction["RTL"] = 1] = "RTL";
		return Direction;
	})(Direction || (Direction = {}));
	const LTR = Direction.LTR;
	const RTL = Direction.RTL;
	function dec(str) {
		let result = [];
		for (let i = 0; i < str.length; i++) result.push(1 << +str[i]);
		return result;
	}
	const LowTypes = /*@__PURE__*/ dec("88888888888888888888888888888888888666888888787833333333337888888000000000000000000000000008888880000000000000000000000000088888888888888888888888888888888888887866668888088888663380888308888800000000000000000000000800000000000000000000000000000008");
	const ArabicTypes = /*@__PURE__*/ dec("4444448826627288999999999992222222222222222222222222222222222222222222222229999999999999999999994444444444644222822222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222999999949999999229989999223333333333");
	const Brackets = /*@__PURE__*/ Object.create(null);
	const BracketStack = [];
	for (let p of [
		"()",
		"[]",
		"{}"
	]) {
		let l = /*@__PURE__*/ p.charCodeAt(0), r = /*@__PURE__*/ p.charCodeAt(1);
		Brackets[l] = r;
		Brackets[r] = -l;
	}
	function charType(ch) {
		return ch <= 247 ? LowTypes[ch] : 1424 <= ch && ch <= 1524 ? 2 : 1536 <= ch && ch <= 1785 ? ArabicTypes[ch - 1536] : 1774 <= ch && ch <= 2220 ? 4 : 8192 <= ch && ch <= 8204 ? 256 : 64336 <= ch && ch <= 65023 ? 4 : 1;
	}
	const BidiRE = /[\u0590-\u05f4\u0600-\u06ff\u0700-\u08ac\ufb50-\ufdff]/;
	/**
	Represents a contiguous range of text that has a single direction
	(as in left-to-right or right-to-left).
	*/
	var BidiSpan = class {
		/**
		The direction of this span.
		*/
		get dir() {
			return this.level % 2 ? RTL : LTR;
		}
		/**
		@internal
		*/
		constructor(from, to, level) {
			this.from = from;
			this.to = to;
			this.level = level;
		}
		/**
		@internal
		*/
		side(end, dir) {
			return this.dir == dir == end ? this.to : this.from;
		}
		/**
		@internal
		*/
		forward(forward, dir) {
			return forward == (this.dir == dir);
		}
		/**
		@internal
		*/
		static find(order, index, level, assoc) {
			let maybe = -1;
			for (let i = 0; i < order.length; i++) {
				let span = order[i];
				if (span.from <= index && span.to >= index) {
					if (span.level == level) return i;
					if (maybe < 0 || (assoc != 0 ? assoc < 0 ? span.from < index : span.to > index : order[maybe].level > span.level)) maybe = i;
				}
			}
			if (maybe < 0) throw new RangeError("Index out of range");
			return maybe;
		}
	};
	function isolatesEq(a, b) {
		if (a.length != b.length) return false;
		for (let i = 0; i < a.length; i++) {
			let iA = a[i], iB = b[i];
			if (iA.from != iB.from || iA.to != iB.to || iA.direction != iB.direction || !isolatesEq(iA.inner, iB.inner)) return false;
		}
		return true;
	}
	const types = [];
	function computeCharTypes(line, rFrom, rTo, isolates, outerType) {
		for (let iI = 0; iI <= isolates.length; iI++) {
			let from = iI ? isolates[iI - 1].to : rFrom, to = iI < isolates.length ? isolates[iI].from : rTo;
			let prevType = iI ? 256 : outerType;
			for (let i = from, prev = prevType, prevStrong = prevType; i < to; i++) {
				let type = charType(line.charCodeAt(i));
				if (type == 512) type = prev;
				else if (type == 8 && prevStrong == 4) type = 16;
				types[i] = type == 4 ? 2 : type;
				if (type & 7) prevStrong = type;
				prev = type;
			}
			for (let i = from, prev = prevType, prevStrong = prevType; i < to; i++) {
				let type = types[i];
				if (type == 128) {
					if (i < to - 1 && prev == types[i + 1] && prev & 24) type = types[i] = prev;
					else types[i] = 256;
				} else if (type == 64) {
					let end = i + 1;
					while (end < to && types[end] == 64) end++;
					let replace = i && prev == 8 || end < rTo && types[end] == 8 ? prevStrong == 1 ? 1 : 8 : 256;
					for (let j = i; j < end; j++) types[j] = replace;
					i = end - 1;
				} else if (type == 8 && prevStrong == 1) types[i] = 1;
				prev = type;
				if (type & 7) prevStrong = type;
			}
		}
	}
	function processBracketPairs(line, rFrom, rTo, isolates, outerType) {
		let oppositeType = outerType == 1 ? 2 : 1;
		for (let iI = 0, sI = 0, context = 0; iI <= isolates.length; iI++) {
			let from = iI ? isolates[iI - 1].to : rFrom, to = iI < isolates.length ? isolates[iI].from : rTo;
			for (let i = from, ch, br, type; i < to; i++) if (br = Brackets[ch = line.charCodeAt(i)]) {
				if (br < 0) {
					for (let sJ = sI - 3; sJ >= 0; sJ -= 3) if (BracketStack[sJ + 1] == -br) {
						let flags = BracketStack[sJ + 2];
						let type = flags & 2 ? outerType : !(flags & 4) ? 0 : flags & 1 ? oppositeType : outerType;
						if (type) types[i] = types[BracketStack[sJ]] = type;
						sI = sJ;
						break;
					}
				} else if (BracketStack.length == 189) break;
				else {
					BracketStack[sI++] = i;
					BracketStack[sI++] = ch;
					BracketStack[sI++] = context;
				}
			} else if ((type = types[i]) == 2 || type == 1) {
				let embed = type == outerType;
				context = embed ? 0 : 1;
				for (let sJ = sI - 3; sJ >= 0; sJ -= 3) {
					let cur = BracketStack[sJ + 2];
					if (cur & 2) break;
					if (embed) BracketStack[sJ + 2] |= 2;
					else {
						if (cur & 4) break;
						BracketStack[sJ + 2] |= 4;
					}
				}
			}
		}
	}
	function processNeutrals(rFrom, rTo, isolates, outerType) {
		for (let iI = 0, prev = outerType; iI <= isolates.length; iI++) {
			let from = iI ? isolates[iI - 1].to : rFrom, to = iI < isolates.length ? isolates[iI].from : rTo;
			for (let i = from; i < to;) {
				let type = types[i];
				if (type == 256) {
					let end = i + 1;
					for (;;) if (end == to) {
						if (iI == isolates.length) break;
						end = isolates[iI++].to;
						to = iI < isolates.length ? isolates[iI].from : rTo;
					} else if (types[end] == 256) end++;
					else break;
					let beforeL = prev == 1;
					let replace = beforeL == ((end < rTo ? types[end] : outerType) == 1) ? beforeL ? 1 : 2 : outerType;
					for (let j = end, jI = iI, fromJ = jI ? isolates[jI - 1].to : rFrom; j > i;) {
						if (j == fromJ) {
							j = isolates[--jI].from;
							fromJ = jI ? isolates[jI - 1].to : rFrom;
						}
						types[--j] = replace;
					}
					i = end;
				} else {
					prev = type;
					i++;
				}
			}
		}
	}
	function emitSpans(line, from, to, level, baseLevel, isolates, order) {
		let ourType = level % 2 ? 2 : 1;
		if (level % 2 == baseLevel % 2) for (let iCh = from, iI = 0; iCh < to;) {
			let sameDir = true, isNum = false;
			if (iI == isolates.length || iCh < isolates[iI].from) {
				let next = types[iCh];
				if (next != ourType) {
					sameDir = false;
					isNum = next == 16;
				}
			}
			let recurse = !sameDir && ourType == 1 ? [] : null;
			let localLevel = sameDir ? level : level + 1;
			let iScan = iCh;
			run: for (;;) if (iI < isolates.length && iScan == isolates[iI].from) {
				if (isNum) break run;
				let iso = isolates[iI];
				if (!sameDir) for (let upto = iso.to, jI = iI + 1;;) {
					if (upto == to) break run;
					if (jI < isolates.length && isolates[jI].from == upto) upto = isolates[jI++].to;
					else if (types[upto] == ourType) break run;
					else break;
				}
				iI++;
				if (recurse) recurse.push(iso);
				else {
					if (iso.from > iCh) order.push(new BidiSpan(iCh, iso.from, localLevel));
					computeSectionOrder(line, iso.direction == LTR != !(localLevel % 2) ? level + 1 : level, baseLevel, iso.inner, iso.from, iso.to, order);
					iCh = iso.to;
				}
				iScan = iso.to;
			} else if (iScan == to || (sameDir ? types[iScan] != ourType : types[iScan] == ourType)) break;
			else iScan++;
			if (recurse) emitSpans(line, iCh, iScan, level + 1, baseLevel, recurse, order);
			else if (iCh < iScan) order.push(new BidiSpan(iCh, iScan, localLevel));
			iCh = iScan;
		}
		else for (let iCh = to, iI = isolates.length; iCh > from;) {
			let sameDir = true, isNum = false;
			if (!iI || iCh > isolates[iI - 1].to) {
				let next = types[iCh - 1];
				if (next != ourType) {
					sameDir = false;
					isNum = next == 16;
				}
			}
			let recurse = !sameDir && ourType == 1 ? [] : null;
			let localLevel = sameDir ? level : level + 1;
			let iScan = iCh;
			run: for (;;) if (iI && iScan == isolates[iI - 1].to) {
				if (isNum) break run;
				let iso = isolates[--iI];
				if (!sameDir) for (let upto = iso.from, jI = iI;;) {
					if (upto == from) break run;
					if (jI && isolates[jI - 1].to == upto) upto = isolates[--jI].from;
					else if (types[upto - 1] == ourType) break run;
					else break;
				}
				if (recurse) recurse.push(iso);
				else {
					if (iso.to < iCh) order.push(new BidiSpan(iso.to, iCh, localLevel));
					computeSectionOrder(line, iso.direction == LTR != !(localLevel % 2) ? level + 1 : level, baseLevel, iso.inner, iso.from, iso.to, order);
					iCh = iso.from;
				}
				iScan = iso.from;
			} else if (iScan == from || (sameDir ? types[iScan - 1] != ourType : types[iScan - 1] == ourType)) break;
			else iScan--;
			if (recurse) emitSpans(line, iScan, iCh, level + 1, baseLevel, recurse, order);
			else if (iScan < iCh) order.push(new BidiSpan(iScan, iCh, localLevel));
			iCh = iScan;
		}
	}
	function computeSectionOrder(line, level, baseLevel, isolates, from, to, order) {
		let outerType = level % 2 ? 2 : 1;
		computeCharTypes(line, from, to, isolates, outerType);
		processBracketPairs(line, from, to, isolates, outerType);
		processNeutrals(from, to, isolates, outerType);
		emitSpans(line, from, to, level, baseLevel, isolates, order);
	}
	function computeOrder(line, direction, isolates) {
		if (!line) return [new BidiSpan(0, 0, direction == RTL ? 1 : 0)];
		if (direction == LTR && !isolates.length && !BidiRE.test(line)) return trivialOrder(line.length);
		if (isolates.length) while (line.length > types.length) types[types.length] = 256;
		let order = [], level = direction == LTR ? 0 : 1;
		computeSectionOrder(line, level, level, isolates, 0, line.length, order);
		return order;
	}
	function trivialOrder(length) {
		return [new BidiSpan(0, length, 0)];
	}
	let movedOver = "";
	function moveVisually(line, order, dir, start, forward) {
		var _a;
		if (!line.length) return null;
		let startIndex = start.head - line.from, spanI;
		if (start.head == line.from && start.assoc < 0) {
			if (!forward) return null;
			startIndex = order[spanI = 0].side(false, dir);
		} else if (start.head == line.to && start.assoc > 0) {
			if (forward) return null;
			startIndex = order[spanI = order.length - 1].side(true, dir);
		} else spanI = BidiSpan.find(order, startIndex, (_a = start.bidiLevel) !== null && _a !== void 0 ? _a : -1, start.assoc);
		let span = order[spanI], spanEnd = span.side(forward, dir);
		if (startIndex == spanEnd) {
			let nextI = spanI += forward ? 1 : -1;
			if (nextI < 0 || nextI >= order.length) return null;
			span = order[spanI = nextI];
			startIndex = span.side(!forward, dir);
			spanEnd = span.side(forward, dir);
		}
		let nextIndex = findClusterBreak(line.text, startIndex, span.forward(forward, dir));
		if (nextIndex < span.from || nextIndex > span.to) nextIndex = spanEnd;
		movedOver = line.text.slice(Math.min(startIndex, nextIndex), Math.max(startIndex, nextIndex));
		let nextSpan = spanI == (forward ? order.length - 1 : 0) ? null : order[spanI + (forward ? 1 : -1)];
		if (nextIndex == spanEnd) {
			if (!nextSpan) return forward ? EditorSelection.cursor(line.to, 1) : EditorSelection.cursor(line.from, -1);
			if (nextSpan.level + (forward ? 0 : 1) < span.level) return EditorSelection.cursor(nextSpan.side(!forward, dir) + line.from, nextSpan.forward(forward, dir) ? 1 : -1, nextSpan.level);
		}
		return EditorSelection.cursor(nextIndex + line.from, span.forward(forward, dir) ? -1 : 1, span.level);
	}
	function autoDirection(text, from, to) {
		for (let i = from; i < to; i++) {
			let type = charType(text.charCodeAt(i));
			if (type == 1) return LTR;
			if (type == 2 || type == 4) return RTL;
		}
	}
	const clickAddsSelectionRange = /*@__PURE__*/ Facet.define();
	const dragMovesSelection$1 = /*@__PURE__*/ Facet.define();
	const mouseSelectionStyle = /*@__PURE__*/ Facet.define();
	const exceptionSink = /*@__PURE__*/ Facet.define();
	const updateListener = /*@__PURE__*/ Facet.define();
	const inputHandler = /*@__PURE__*/ Facet.define();
	const focusChangeEffect = /*@__PURE__*/ Facet.define();
	const clipboardInputFilter = /*@__PURE__*/ Facet.define();
	const clipboardOutputFilter = /*@__PURE__*/ Facet.define();
	const perLineTextDirection = /*@__PURE__*/ Facet.define({ combine: (values) => values.some((x) => x) });
	const nativeSelectionHidden = /*@__PURE__*/ Facet.define({ combine: (values) => values.some((x) => x) });
	const scrollHandler = /*@__PURE__*/ Facet.define();
	var ScrollTarget = class ScrollTarget {
		constructor(range, y, x, yMargin, xMargin, isSnapshot = false) {
			this.range = range;
			this.y = y;
			this.x = x;
			this.yMargin = yMargin;
			this.xMargin = xMargin;
			this.isSnapshot = isSnapshot;
		}
		map(changes) {
			return changes.empty ? this : new ScrollTarget(this.range.map(changes), this.y, this.x, this.yMargin, this.xMargin, this.isSnapshot);
		}
		clip(state) {
			return this.range.to <= state.doc.length ? this : new ScrollTarget(EditorSelection.cursor(state.doc.length), this.y, this.x, this.yMargin, this.xMargin, this.isSnapshot);
		}
	};
	const scrollIntoView = /*@__PURE__*/ StateEffect.define({ map: (t, ch) => t.map(ch) });
	const setEditContextFormatting = /*@__PURE__*/ StateEffect.define();
	/**
	Log or report an unhandled exception in client code. Should
	probably only be used by extension code that allows client code to
	provide functions, and calls those functions in a context where an
	exception can't be propagated to calling code in a reasonable way
	(for example when in an event handler).
	
	Either calls a handler registered with
	[`EditorView.exceptionSink`](https://codemirror.net/6/docs/ref/#view.EditorView^exceptionSink),
	`window.onerror`, if defined, or `console.error` (in which case
	it'll pass `context`, when given, as first argument).
	*/
	function logException(state, exception, context) {
		let handler = state.facet(exceptionSink);
		if (handler.length) handler[0](exception);
		else if (window.onerror && window.onerror(String(exception), context, void 0, void 0, exception));
		else if (context) console.error(context + ":", exception);
		else console.error(exception);
	}
	const editable = /*@__PURE__*/ Facet.define({ combine: (values) => values.length ? values[0] : true });
	let nextPluginID = 0;
	const viewPlugin = /*@__PURE__*/ Facet.define({ combine(plugins) {
		return plugins.filter((p, i) => {
			for (let j = 0; j < i; j++) if (plugins[j].plugin == p.plugin) return false;
			return true;
		});
	} });
	/**
	View plugins associate stateful values with a view. They can
	influence the way the content is drawn, and are notified of things
	that happen in the view. They optionally take an argument, in
	which case you need to call [`of`](https://codemirror.net/6/docs/ref/#view.ViewPlugin.of) to create
	an extension for the plugin. When the argument type is undefined,
	you can use the plugin instance as an extension directly.
	*/
	var ViewPlugin = class ViewPlugin {
		constructor(id, create, domEventHandlers, domEventObservers, buildExtensions) {
			this.id = id;
			this.create = create;
			this.domEventHandlers = domEventHandlers;
			this.domEventObservers = domEventObservers;
			this.baseExtensions = buildExtensions(this);
			this.extension = this.baseExtensions.concat(viewPlugin.of({
				plugin: this,
				arg: void 0
			}));
		}
		/**
		Create an extension for this plugin with the given argument.
		*/
		of(arg) {
			return this.baseExtensions.concat(viewPlugin.of({
				plugin: this,
				arg
			}));
		}
		/**
		Define a plugin from a constructor function that creates the
		plugin's value, given an editor view.
		*/
		static define(create, spec) {
			const { eventHandlers, eventObservers, provide, decorations: deco } = spec || {};
			return new ViewPlugin(nextPluginID++, create, eventHandlers, eventObservers, (plugin) => {
				let ext = [];
				if (deco) ext.push(decorations.of((view) => {
					let pluginInst = view.plugin(plugin);
					return pluginInst ? deco(pluginInst) : Decoration.none;
				}));
				if (provide) ext.push(provide(plugin));
				return ext;
			});
		}
		/**
		Create a plugin for a class whose constructor takes a single
		editor view as argument.
		*/
		static fromClass(cls, spec) {
			return ViewPlugin.define((view, arg) => new cls(view, arg), spec);
		}
	};
	var PluginInstance = class {
		constructor(spec) {
			this.spec = spec;
			this.mustUpdate = null;
			this.value = null;
		}
		get plugin() {
			return this.spec && this.spec.plugin;
		}
		update(view) {
			if (!this.value) {
				if (this.spec) try {
					this.value = this.spec.plugin.create(view, this.spec.arg);
				} catch (e) {
					logException(view.state, e, "CodeMirror plugin crashed");
					this.deactivate();
				}
			} else if (this.mustUpdate) {
				let update = this.mustUpdate;
				this.mustUpdate = null;
				if (this.value.update) try {
					this.value.update(update);
				} catch (e) {
					logException(update.state, e, "CodeMirror plugin crashed");
					if (this.value.destroy) try {
						this.value.destroy();
					} catch (_) {}
					this.deactivate();
				}
			}
			return this;
		}
		destroy(view) {
			var _a;
			if ((_a = this.value) === null || _a === void 0 ? void 0 : _a.destroy) try {
				this.value.destroy();
			} catch (e) {
				logException(view.state, e, "CodeMirror plugin crashed");
			}
		}
		deactivate() {
			this.spec = this.value = null;
		}
	};
	const editorAttributes = /*@__PURE__*/ Facet.define();
	const contentAttributes = /*@__PURE__*/ Facet.define();
	const decorations = /*@__PURE__*/ Facet.define();
	const blockWrappers = /*@__PURE__*/ Facet.define();
	const outerDecorations = /*@__PURE__*/ Facet.define();
	const atomicRanges = /*@__PURE__*/ Facet.define();
	const bidiIsolatedRanges = /*@__PURE__*/ Facet.define();
	function getIsolatedRanges(view, line) {
		let isolates = view.state.facet(bidiIsolatedRanges);
		if (!isolates.length) return isolates;
		let sets = isolates.map((i) => i instanceof Function ? i(view) : i);
		let result = [];
		RangeSet.spans(sets, line.from, line.to, {
			point() {},
			span(fromDoc, toDoc, active, open) {
				let from = fromDoc - line.from, to = toDoc - line.from;
				let level = result;
				for (let i = active.length - 1; i >= 0; i--, open--) {
					let direction = active[i].spec.bidiIsolate, update;
					if (open > 0 && level.length && (update = level[level.length - 1]).to == from && update.direction == direction) {
						update.to = to;
						level = update.inner;
					} else {
						let add = {
							from,
							to,
							direction,
							inner: []
						};
						level.push(add);
						level = add.inner;
					}
				}
			}
		});
		return resolveIsolates(line.text, result);
	}
	function resolveIsolates(text, isolates) {
		for (let i of isolates) {
			if (i.direction == null) {
				for (let pos = i.from, j = 0; pos < i.to; j++) {
					let nextInner = j < i.inner.length ? i.inner[j] : null;
					let dir = autoDirection(text, pos, nextInner ? nextInner.from : i.to);
					if (dir != null) {
						i.direction = dir;
						break;
					}
					if (!nextInner) break;
					pos = nextInner.to;
				}
				if (i.direction == null) i.direction = Direction.LTR;
			}
			resolveIsolates(text, i.inner);
		}
		return isolates;
	}
	const scrollMargins = /*@__PURE__*/ Facet.define();
	const coveredMargins = /*@__PURE__*/ Facet.define();
	function getCoveredMargins(view) {
		let margins = [];
		for (let f of view.state.facet(coveredMargins)) {
			let m = f(view);
			if (m) margins.push(m);
		}
		for (let f of view.state.facet(scrollMargins)) {
			let m = f(view);
			if (m) {
				let { win } = view;
				let left = 0, right = win.innerWidth, top = 0, bottom = win.innerHeight;
				if (view.viewState.scrollParent) {
					let rect = view.viewState.scrollParent.getBoundingClientRect();
					left = Math.max(rect.left, left);
					right = Math.min(rect.right, right);
					top = Math.max(rect.top, top);
					bottom = Math.min(rect.bottom, bottom);
				}
				let margin = { elt: view.dom };
				if (m.left != null) margin.left = left + m.left;
				if (m.right != null) margin.right = right - m.right;
				if (m.top != null) margin.top = top + m.top;
				if (m.bottom != null) margin.bottom = bottom - m.bottom;
				margins.push(margin);
			}
		}
		return margins;
	}
	const styleModule = /*@__PURE__*/ Facet.define();
	var ChangedRange = class ChangedRange {
		constructor(fromA, toA, fromB, toB) {
			this.fromA = fromA;
			this.toA = toA;
			this.fromB = fromB;
			this.toB = toB;
		}
		join(other) {
			return new ChangedRange(Math.min(this.fromA, other.fromA), Math.max(this.toA, other.toA), Math.min(this.fromB, other.fromB), Math.max(this.toB, other.toB));
		}
		addToSet(set) {
			let i = set.length, me = this;
			for (; i > 0; i--) {
				let range = set[i - 1];
				if (range.fromA > me.toA) continue;
				if (range.toA < me.fromA) break;
				me = me.join(range);
				set.splice(i - 1, 1);
			}
			set.splice(i, 0, me);
			return set;
		}
		static extendWithRanges(diff, ranges) {
			if (ranges.length == 0) return diff;
			let result = [];
			for (let dI = 0, rI = 0, off = 0;;) {
				let nextD = dI < diff.length ? diff[dI].fromB : 1e9;
				let nextR = rI < ranges.length ? ranges[rI] : 1e9;
				let fromB = Math.min(nextD, nextR);
				if (fromB == 1e9) break;
				let fromA = fromB + off, toB = fromB, toA = fromA;
				for (;;) if (rI < ranges.length && ranges[rI] <= toB) {
					let end = ranges[rI + 1];
					rI += 2;
					toB = Math.max(toB, end);
					for (let i = dI; i < diff.length && diff[i].fromB <= toB; i++) off = diff[i].toA - diff[i].toB;
					toA = Math.max(toA, end + off);
				} else if (dI < diff.length && diff[dI].fromB <= toB) {
					let next = diff[dI++];
					toB = Math.max(toB, next.toB);
					toA = Math.max(toA, next.toA);
					off = next.toA - next.toB;
				} else break;
				result.push(new ChangedRange(fromA, toA, fromB, toB));
			}
			return result;
		}
	};
	/**
	View [plugins](https://codemirror.net/6/docs/ref/#view.ViewPlugin) are given instances of this
	class, which describe what happened, whenever the view is updated.
	*/
	var ViewUpdate = class ViewUpdate {
		constructor(view, state, transactions) {
			this.view = view;
			this.state = state;
			this.transactions = transactions;
			/**
			@internal
			*/
			this.flags = 0;
			this.startState = view.state;
			this.changes = ChangeSet.empty(this.startState.doc.length);
			for (let tr of transactions) this.changes = this.changes.compose(tr.changes);
			let changedRanges = [];
			this.changes.iterChangedRanges((fromA, toA, fromB, toB) => changedRanges.push(new ChangedRange(fromA, toA, fromB, toB)));
			this.changedRanges = changedRanges;
		}
		/**
		@internal
		*/
		static create(view, state, transactions) {
			return new ViewUpdate(view, state, transactions);
		}
		/**
		Tells you whether the [viewport](https://codemirror.net/6/docs/ref/#view.EditorView.viewport) or
		[visible ranges](https://codemirror.net/6/docs/ref/#view.EditorView.visibleRanges) changed in this
		update.
		*/
		get viewportChanged() {
			return (this.flags & 4) > 0;
		}
		/**
		Returns true when
		[`viewportChanged`](https://codemirror.net/6/docs/ref/#view.ViewUpdate.viewportChanged) is true
		and the viewport change is not just the result of mapping it in
		response to document changes.
		*/
		get viewportMoved() {
			return (this.flags & 8) > 0;
		}
		/**
		Indicates whether the height of a block element in the editor
		changed in this update.
		*/
		get heightChanged() {
			return (this.flags & 2) > 0;
		}
		/**
		Returns true when the document was modified or the size of the
		editor, or elements within the editor, changed.
		*/
		get geometryChanged() {
			return this.docChanged || (this.flags & 18) > 0;
		}
		/**
		True when this update indicates a focus change.
		*/
		get focusChanged() {
			return (this.flags & 1) > 0;
		}
		/**
		Whether the document changed in this update.
		*/
		get docChanged() {
			return !this.changes.empty;
		}
		/**
		Whether the selection was explicitly set in this update.
		*/
		get selectionSet() {
			return this.transactions.some((tr) => tr.selection);
		}
		/**
		@internal
		*/
		get empty() {
			return this.flags == 0 && this.transactions.length == 0;
		}
	};
	const noChildren = [];
	var Tile = class {
		constructor(dom, length, flags = 0) {
			this.dom = dom;
			this.length = length;
			this.flags = flags;
			this.parent = null;
			dom.cmTile = this;
		}
		get breakAfter() {
			return this.flags & 1;
		}
		get children() {
			return noChildren;
		}
		isWidget() {
			return false;
		}
		get isHidden() {
			return false;
		}
		isComposite() {
			return false;
		}
		isLine() {
			return false;
		}
		isText() {
			return false;
		}
		isBlock() {
			return false;
		}
		get domAttrs() {
			return null;
		}
		sync(track) {
			this.flags |= 2;
			if (this.flags & 4) {
				this.flags &= -5;
				let attrs = this.domAttrs;
				if (attrs) setAttrs(this.dom, attrs);
			}
		}
		toString() {
			return this.constructor.name + (this.children.length ? `(${this.children})` : "") + (this.breakAfter ? "#" : "");
		}
		destroy() {
			this.parent = null;
		}
		setDOM(dom) {
			this.dom = dom;
			dom.cmTile = this;
		}
		get posAtStart() {
			return this.parent ? this.parent.posBefore(this) : 0;
		}
		get posAtEnd() {
			return this.posAtStart + this.length;
		}
		posBefore(tile, start = this.posAtStart) {
			let pos = start;
			for (let child of this.children) {
				if (child == tile) return pos;
				pos += child.length + child.breakAfter;
			}
			throw new RangeError("Invalid child in posBefore");
		}
		posAfter(tile) {
			return this.posBefore(tile) + tile.length;
		}
		covers(side) {
			return true;
		}
		coordsIn(pos, side, rtl) {
			return null;
		}
		domPosFor(off, side) {
			let index = domIndex(this.dom);
			let after = this.length ? off > 0 : side > 0;
			return new DOMPos(this.parent.dom, index + (after ? 1 : 0), off == 0 || off == this.length);
		}
		markDirty(attrs) {
			this.flags &= -3;
			if (attrs) this.flags |= 4;
			if (this.parent && this.parent.flags & 2) this.parent.markDirty(false);
		}
		get overrideDOMText() {
			return null;
		}
		get root() {
			for (let t = this; t; t = t.parent) if (t instanceof DocTile) return t;
			return null;
		}
		static get(dom) {
			return dom.cmTile;
		}
	};
	var CompositeTile = class extends Tile {
		constructor(dom) {
			super(dom, 0);
			this._children = [];
		}
		isComposite() {
			return true;
		}
		get children() {
			return this._children;
		}
		get lastChild() {
			return this.children.length ? this.children[this.children.length - 1] : null;
		}
		append(child) {
			this.children.push(child);
			child.parent = this;
		}
		sync(track) {
			if (this.flags & 2) return;
			super.sync(track);
			let parent = this.dom, prev = null, next;
			let tracking = (track === null || track === void 0 ? void 0 : track.node) == parent ? track : null;
			let length = 0;
			for (let child of this.children) {
				child.sync(track);
				length += child.length + child.breakAfter;
				next = prev ? prev.nextSibling : parent.firstChild;
				if (tracking && next != child.dom) tracking.written = true;
				if (child.dom.parentNode == parent) while (next && next != child.dom) next = rm$1(next);
				else parent.insertBefore(child.dom, next);
				prev = child.dom;
			}
			next = prev ? prev.nextSibling : parent.firstChild;
			if (tracking && next) tracking.written = true;
			while (next) next = rm$1(next);
			this.length = length;
		}
	};
	function rm$1(dom) {
		let next = dom.nextSibling;
		dom.parentNode.removeChild(dom);
		return next;
	}
	var DocTile = class extends CompositeTile {
		constructor(view, dom) {
			super(dom);
			this.view = view;
		}
		owns(tile) {
			for (; tile; tile = tile.parent) if (tile == this) return true;
			return false;
		}
		isBlock() {
			return true;
		}
		nearest(dom) {
			for (;;) {
				if (!dom) return null;
				let tile = Tile.get(dom);
				if (tile && this.owns(tile)) return tile;
				dom = dom.parentNode;
			}
		}
		blockTiles(f) {
			for (let stack = [], cur = this, i = 0, pos = 0;;) if (i == cur.children.length) {
				if (!stack.length) return;
				cur = cur.parent;
				if (cur.breakAfter) pos++;
				i = stack.pop();
			} else {
				let next = cur.children[i++];
				if (next instanceof BlockWrapperTile) {
					stack.push(i);
					cur = next;
					i = 0;
				} else {
					let end = pos + next.length;
					let result = f(next, pos);
					if (result !== void 0) return result;
					pos = end + next.breakAfter;
				}
			}
		}
		resolveBlock(pos, side) {
			let before, beforeOff = -1, after, afterOff = -1;
			this.blockTiles((tile, off) => {
				let end = off + tile.length;
				if (pos >= off && pos <= end) {
					if (tile.isWidget() && side >= -1 && side <= 1) {
						if (tile.flags & 32) return true;
						if (tile.flags & 16) before = void 0;
					}
					if ((off < pos || pos == end && (side < -1 ? tile.length : tile.covers(1))) && (!before || !tile.isWidget() && before.isWidget())) {
						before = tile;
						beforeOff = pos - off;
					}
					if ((end > pos || pos == off && (side > 1 ? tile.length : tile.covers(-1))) && (!after || !tile.isWidget() && after.isWidget())) {
						after = tile;
						afterOff = pos - off;
					}
				}
			});
			if (!before && !after) throw new Error("No tile at position " + pos);
			return before && side < 0 || !after ? {
				tile: before,
				offset: beforeOff
			} : {
				tile: after,
				offset: afterOff
			};
		}
	};
	var BlockWrapperTile = class BlockWrapperTile extends CompositeTile {
		constructor(dom, wrapper, partial) {
			super(dom);
			this.wrapper = wrapper;
			this._attrs = partial ? combineAttrs(this.wrapper.attributes, { class: "cm-wrapper-partial-top" }) : this.wrapper.attributes;
		}
		isBlock() {
			return true;
		}
		covers(side) {
			if (!this.children.length) return false;
			return side < 0 ? this.children[0].covers(-1) : this.lastChild.covers(1);
		}
		get domAttrs() {
			return this._attrs;
		}
		static of(wrapper, partial, dom) {
			let tile = new BlockWrapperTile(dom || document.createElement(wrapper.tagName), wrapper, partial);
			if (!dom) tile.flags |= 4;
			return tile;
		}
	};
	var LineTile = class LineTile extends CompositeTile {
		constructor(dom, attrs) {
			super(dom);
			this.attrs = attrs;
		}
		isLine() {
			return true;
		}
		static start(attrs, dom, keepAttrs) {
			let line = new LineTile(dom || document.createElement("div"), attrs);
			if (!dom || !keepAttrs) line.flags |= 4;
			return line;
		}
		get domAttrs() {
			return this.attrs;
		}
		resolveInline(pos, side, forCoords = false) {
			let before = null, beforeOff = -1, after = null, afterOff = -1;
			function scan(tile, pos) {
				for (let i = 0, off = 0; i < tile.children.length && off <= pos; i++) {
					let child = tile.children[i], end = off + child.length;
					if (end >= pos) {
						if (child.isComposite()) scan(child, pos - off);
						else if ((!after || forCoords && after.isHidden && (side > 0 && !(after.flags & 32) || forCoords && onSameLine(after, child))) && (end > pos || child.flags & 32 && side <= 1)) {
							after = child;
							afterOff = pos - off;
						} else if (off < pos || child.flags & 16 && !(forCoords && child.isHidden) && side >= -1) {
							before = child;
							beforeOff = pos - off;
						}
					}
					off = end;
				}
			}
			scan(this, pos);
			let target = (side < 0 ? before : after) || before || after;
			return target ? {
				tile: target,
				offset: target == before ? beforeOff : afterOff
			} : null;
		}
		coordsIn(pos, side, rtl) {
			let found = this.resolveInline(pos, side, true);
			if (!found) return fallbackRect(this);
			return found.tile.coordsIn(Math.max(0, found.offset), side, rtl);
		}
		domIn(pos, side) {
			let found = this.resolveInline(pos, side);
			if (found) {
				let { tile, offset } = found;
				if (this.dom.contains(tile.dom)) {
					if (tile.isText()) return new DOMPos(tile.dom, Math.min(tile.dom.nodeValue.length, offset));
					return tile.domPosFor(offset, tile.flags & 16 ? 1 : tile.flags & 32 ? -1 : side);
				}
				let parent = found.tile.parent, saw = false;
				for (let ch of parent.children) {
					if (saw) return new DOMPos(ch.dom, 0);
					if (ch == found.tile) saw = true;
				}
			}
			return new DOMPos(this.dom, 0);
		}
	};
	function fallbackRect(tile) {
		let last = tile.dom.lastChild;
		if (!last) return tile.dom.getBoundingClientRect();
		let rects = clientRectsFor(last);
		return rects[rects.length - 1] || null;
	}
	function onSameLine(a, b) {
		let posA = a.coordsIn(0, 1), posB = b.coordsIn(0, 1);
		return posA && posB && posB.top < posA.bottom;
	}
	var MarkTile = class MarkTile extends CompositeTile {
		constructor(dom, mark) {
			super(dom);
			this.mark = mark;
		}
		get domAttrs() {
			return this.mark.attrs;
		}
		static of(mark, dom) {
			let tile = new MarkTile(dom || document.createElement(mark.tagName), mark);
			if (!dom) tile.flags |= 4;
			return tile;
		}
	};
	var TextTile = class TextTile extends Tile {
		constructor(dom, text) {
			super(dom, text.length);
			this.text = text;
		}
		sync(track) {
			if (this.flags & 2) return;
			super.sync(track);
			if (this.dom.nodeValue != this.text) {
				if (track && track.node == this.dom) track.written = true;
				this.dom.nodeValue = this.text;
			}
		}
		isText() {
			return true;
		}
		toString() {
			return JSON.stringify(this.text);
		}
		coordsIn(pos, side, rtl) {
			let length = this.dom.nodeValue.length;
			if (pos > length) pos = length;
			let from = pos, to = pos, flatten = 0;
			if (pos == 0 && side < 0 || pos == length && side >= 0) {
				if (!(browser.chrome || browser.gecko)) {
					if (pos) {
						from--;
						flatten = 1;
					} else if (to < length) {
						to++;
						flatten = -1;
					}
				}
			} else if (side < 0) from--;
			else if (to < length) to++;
			let rects = textRange(this.dom, from, to).getClientRects();
			if (!rects.length) return null;
			let rect = rects[(flatten ? flatten < 0 : side >= 0) ? 0 : rects.length - 1];
			if (browser.safari && !flatten && rect.width == 0) rect = Array.prototype.find.call(rects, (r) => r.width) || rect;
			return rtl == null ? rect : flattenRect(rect, (flatten ? flatten > 0 : side < 0) == rtl);
		}
		static of(text, dom) {
			let tile = new TextTile(dom || document.createTextNode(text), text);
			if (!dom) tile.flags |= 2;
			return tile;
		}
	};
	var WidgetTile = class WidgetTile extends Tile {
		constructor(dom, length, widget, flags) {
			super(dom, length, flags);
			this.widget = widget;
		}
		isWidget() {
			return true;
		}
		get isHidden() {
			return this.widget.isHidden;
		}
		covers(side) {
			if (this.flags & 48) return false;
			return (this.flags & (side < 0 ? 64 : 128)) > 0;
		}
		coordsIn(pos, side) {
			return this.coordsInWidget(pos, side, false);
		}
		coordsInWidget(pos, side, block) {
			let custom = this.widget.coordsAt(this.dom, pos, side);
			if (custom) return custom;
			if (block) return flattenRect(this.dom.getBoundingClientRect(), this.length ? pos == 0 : side <= 0);
			else {
				let rects = this.dom.getClientRects(), rect = null;
				if (!rects.length) return null;
				let fromBack = this.flags & 16 ? true : this.flags & 32 ? false : pos > 0;
				for (let i = fromBack ? rects.length - 1 : 0;; i += fromBack ? -1 : 1) {
					rect = rects[i];
					if (pos > 0 ? i == 0 : i == rects.length - 1 || rect.top < rect.bottom) break;
				}
				return flattenRect(rect, !fromBack);
			}
		}
		get overrideDOMText() {
			if (!this.length) return Text.empty;
			let { root } = this;
			if (!root) return Text.empty;
			let start = this.posAtStart;
			return root.view.state.doc.slice(start, start + this.length);
		}
		destroy() {
			super.destroy();
			this.widget.destroy(this.dom);
		}
		static of(widget, view, length, flags, dom) {
			if (!dom) {
				dom = widget.toDOM(view);
				if (!widget.editable) dom.contentEditable = "false";
			}
			return new WidgetTile(dom, length, widget, flags);
		}
	};
	var WidgetBufferTile = class extends Tile {
		constructor(flags) {
			let img = document.createElement("img");
			img.className = "cm-widgetBuffer";
			img.setAttribute("aria-hidden", "true");
			super(img, 0, flags);
		}
		get isHidden() {
			return true;
		}
		get overrideDOMText() {
			return Text.empty;
		}
		coordsIn(pos, side, rtl) {
			let rect = this.dom.getBoundingClientRect();
			return rtl == null ? rect : flattenRect(rect, side > 0 == rtl);
		}
	};
	var TilePointer = class {
		constructor(top) {
			this.index = 0;
			this.beforeBreak = false;
			this.parents = [];
			this.tile = top;
		}
		advance(dist, side, walker) {
			let { tile, index, beforeBreak, parents } = this;
			while (dist || side > 0) if (!tile.isComposite()) {
				let len = tile.length;
				if (index < len && dist) {
					let take = Math.min(dist, len - index);
					if (walker) walker.skip(tile, index, index + take);
					dist -= take;
					index += take;
				}
				if (index == len) {
					beforeBreak = !!tile.breakAfter;
					({tile, index} = parents.pop());
					index++;
				} else if (!dist) break;
			} else if (beforeBreak) {
				if (!dist) break;
				if (walker) walker.break();
				dist--;
				beforeBreak = false;
			} else if (index == tile.children.length) {
				if (!dist && !parents.length) break;
				if (walker) walker.leave(tile);
				beforeBreak = !!tile.breakAfter;
				({tile, index} = parents.pop());
				index++;
			} else {
				let next = tile.children[index], brk = next.breakAfter;
				if ((side > 0 ? next.length <= dist : next.length < dist) && (!walker || walker.skip(next, 0, next.length) !== false || !next.isComposite)) {
					beforeBreak = !!brk;
					index++;
					dist -= next.length;
				} else {
					parents.push({
						tile,
						index
					});
					tile = next;
					index = 0;
					if (walker && next.isComposite()) walker.enter(next);
				}
			}
			this.tile = tile;
			this.index = index;
			this.beforeBreak = beforeBreak;
			return this;
		}
		get root() {
			return this.parents.length ? this.parents[0].tile : this.tile;
		}
	};
	var OpenWrapper = class {
		constructor(from, to, wrapper, rank) {
			this.from = from;
			this.to = to;
			this.wrapper = wrapper;
			this.rank = rank;
		}
	};
	var TileBuilder = class {
		constructor(cache, root, blockWrappers) {
			this.cache = cache;
			this.root = root;
			this.blockWrappers = blockWrappers;
			this.curLine = null;
			this.lastBlock = null;
			this.afterWidget = null;
			this.pos = 0;
			this.wrappers = [];
			this.wrapperPos = 0;
			this.lastGapEnd = 0;
		}
		addText(text, marks, openStart, tile) {
			var _a;
			this.flushBuffer();
			let parent = this.ensureMarks(marks, openStart);
			let prev = parent.lastChild;
			if (prev && prev.isText() && !(prev.flags & 8) && prev.length + text.length < 512) {
				this.cache.reused.set(prev, 2);
				let tile = parent.children[parent.children.length - 1] = new TextTile(prev.dom, prev.text + text);
				tile.parent = parent;
			} else parent.append(tile || TextTile.of(text, (_a = this.cache.find(TextTile)) === null || _a === void 0 ? void 0 : _a.dom));
			this.pos += text.length;
			this.afterWidget = null;
		}
		addComposition(composition, context) {
			let line = this.curLine;
			if (line.dom != context.line.dom) {
				line.setDOM(this.cache.reused.has(context.line) ? freeNode(context.line.dom) : context.line.dom);
				this.cache.reused.set(context.line, 2);
			}
			let head = line;
			for (let i = context.marks.length - 1; i >= 0; i--) {
				let mark = context.marks[i];
				let last = head.lastChild;
				if (last instanceof MarkTile && last.mark.eq(mark.mark)) {
					if (last.dom != mark.dom) last.setDOM(freeNode(mark.dom));
					head = last;
				} else {
					let { dom } = mark;
					if (this.cache.reused.get(mark)) {
						if (Tile.get(mark.dom)) dom = freeNode(mark.dom);
					}
					let nw = MarkTile.of(mark.mark, dom);
					head.append(nw);
					head = nw;
				}
				this.cache.reused.set(mark, 2);
			}
			let oldTile = Tile.get(composition.text);
			if (oldTile) this.cache.reused.set(oldTile, 2);
			let text = new TextTile(composition.text, composition.text.nodeValue);
			text.flags |= 8;
			this.pos = composition.range.toB;
			head.append(text);
		}
		addInlineWidget(widget, marks, openStart) {
			let noSpace = this.afterWidget && widget.flags & 48 && (this.afterWidget.flags & 48) == (widget.flags & 48);
			if (!noSpace) this.flushBuffer();
			let parent = this.ensureMarks(marks, openStart);
			if (!noSpace && !(widget.flags & 16)) parent.append(this.getBuffer(1));
			parent.append(widget);
			this.pos += widget.length;
			this.afterWidget = widget;
		}
		addMark(tile, marks, openStart) {
			this.flushBuffer();
			this.ensureMarks(marks, openStart).append(tile);
			this.pos += tile.length;
			this.afterWidget = null;
		}
		addBlockWidget(widget) {
			this.getBlockPos().append(widget);
			this.pos += widget.length;
			if (widget.widget instanceof BlockGapWidget) this.lastGapEnd = this.pos;
			this.lastBlock = widget;
			this.endLine();
		}
		continueWidget(length) {
			let widget = this.afterWidget || this.lastBlock;
			widget.length += length;
			this.pos += length;
		}
		addLineStart(attrs, dom) {
			var _a;
			if (!attrs) attrs = lineBaseAttrs;
			let tile = LineTile.start(attrs, dom || ((_a = this.cache.find(LineTile)) === null || _a === void 0 ? void 0 : _a.dom), !!dom);
			this.getBlockPos().append(this.lastBlock = this.curLine = tile);
		}
		addLine(tile) {
			this.getBlockPos().append(tile);
			this.pos += tile.length;
			this.lastBlock = tile;
			this.endLine();
		}
		addBreak() {
			this.lastBlock.flags |= 1;
			this.endLine();
			this.pos++;
		}
		addLineStartIfNotCovered(attrs) {
			if (!this.blockPosCovered()) this.addLineStart(attrs);
		}
		ensureLine(attrs) {
			if (!this.curLine) this.addLineStart(attrs);
		}
		ensureMarks(marks, openStart) {
			var _a;
			let parent = this.curLine;
			for (let i = marks.length - 1; i >= 0; i--) {
				let mark = marks[i], last;
				if (openStart > 0 && (last = parent.lastChild) && last instanceof MarkTile && last.mark.eq(mark)) {
					parent = last;
					openStart--;
				} else {
					let tile = MarkTile.of(mark, (_a = this.cache.find(MarkTile, (m) => m.mark.eq(mark))) === null || _a === void 0 ? void 0 : _a.dom);
					parent.append(tile);
					parent = tile;
					openStart = 0;
				}
			}
			return parent;
		}
		endLine() {
			if (this.curLine) {
				this.flushBuffer();
				let last = this.curLine.lastChild;
				if (!last || !hasContent(this.curLine, false) || last.dom.nodeName != "BR" && last.isWidget() && !(browser.ios && hasContent(this.curLine, true))) this.curLine.append(this.cache.findWidget(BreakWidget, 0, 32) || new WidgetTile(BreakWidget.toDOM(), 0, BreakWidget, 32));
				this.curLine = this.afterWidget = null;
			}
		}
		updateBlockWrappers() {
			if (this.wrapperPos > this.pos + 1e4) {
				this.blockWrappers.goto(this.pos);
				this.wrappers.length = 0;
			}
			for (let i = this.wrappers.length - 1; i >= 0; i--) if (this.wrappers[i].to < this.pos) this.wrappers.splice(i, 1);
			for (let cur = this.blockWrappers; cur.value && cur.from <= this.pos; cur.next()) if (cur.to >= this.pos) {
				let rank = cur.rank * 102 + cur.value.rank;
				let wrap = new OpenWrapper(cur.from, cur.to, cur.value, rank), i = this.wrappers.length;
				while (i > 0 && (this.wrappers[i - 1].rank - wrap.rank || this.wrappers[i - 1].to - wrap.to) < 0) i--;
				this.wrappers.splice(i, 0, wrap);
			}
			this.wrapperPos = this.pos;
		}
		getBlockPos() {
			var _a;
			this.updateBlockWrappers();
			let parent = this.root;
			for (let wrap of this.wrappers) {
				let last = parent.lastChild;
				if (wrap.from < this.pos && last instanceof BlockWrapperTile && last.wrapper.eq(wrap.wrapper)) parent = last;
				else {
					let tile = BlockWrapperTile.of(wrap.wrapper, wrap.from < this.lastGapEnd, (_a = this.cache.find(BlockWrapperTile, (t) => t.wrapper.eq(wrap.wrapper))) === null || _a === void 0 ? void 0 : _a.dom);
					parent.append(tile);
					parent = tile;
				}
			}
			return parent;
		}
		blockPosCovered() {
			let last = this.lastBlock;
			return last != null && !last.breakAfter && (!last.isWidget() || (last.flags & 160) > 0);
		}
		getBuffer(side) {
			let flags = 2 | (side < 0 ? 16 : 32);
			let found = this.cache.find(WidgetBufferTile, void 0, 1);
			if (found) found.flags = flags;
			return found || new WidgetBufferTile(flags);
		}
		flushBuffer() {
			if (this.afterWidget && !(this.afterWidget.flags & 32)) {
				this.afterWidget.parent.append(this.getBuffer(-1));
				this.afterWidget = null;
			}
		}
	};
	var TextStream = class {
		constructor(doc) {
			this.skipCount = 0;
			this.text = "";
			this.textOff = 0;
			this.cursor = doc.iter();
		}
		skip(len) {
			if (this.textOff + len <= this.text.length) this.textOff += len;
			else {
				this.skipCount += len - (this.text.length - this.textOff);
				this.text = "";
				this.textOff = 0;
			}
		}
		next(maxLen) {
			if (this.textOff == this.text.length) {
				let { value, lineBreak, done } = this.cursor.next(this.skipCount);
				this.skipCount = 0;
				if (done) throw new Error("Ran out of text content when drawing inline views");
				this.text = value;
				let len = this.textOff = Math.min(maxLen, value.length);
				return lineBreak ? null : value.slice(0, len);
			}
			let end = Math.min(this.text.length, this.textOff + maxLen);
			let chars = this.text.slice(this.textOff, end);
			this.textOff = end;
			return chars;
		}
	};
	const buckets = [
		WidgetTile,
		LineTile,
		TextTile,
		MarkTile,
		WidgetBufferTile,
		BlockWrapperTile,
		DocTile
	];
	for (let i = 0; i < buckets.length; i++) buckets[i].bucket = i;
	var TileCache = class {
		constructor(view) {
			this.view = view;
			this.buckets = buckets.map(() => []);
			this.index = buckets.map(() => 0);
			this.reused = /* @__PURE__ */ new Map();
			this.dir = 1;
		}
		add(tile) {
			let i = tile.constructor.bucket, bucket = this.buckets[i];
			if (bucket.length < 6) bucket.push(tile);
			else bucket[this.index[i] = (this.index[i] + 1) % 6] = tile;
		}
		find(cls, test, type = 2) {
			let i = cls.bucket;
			let bucket = this.buckets[i], off = this.index[i];
			let [start, end, step] = this.dir > 0 ? [
				0,
				bucket.length,
				1
			] : [
				bucket.length - 1,
				-1,
				-1
			];
			for (let j = start; j != end; j += step) {
				let index = (j + off) % bucket.length, tile = bucket[index];
				if ((!test || test(tile)) && !this.reused.has(tile)) {
					bucket.splice(index, 1);
					if (index < off) this.index[i]--;
					this.reused.set(tile, type);
					return tile;
				}
			}
			return null;
		}
		findWidget(widget, length, flags) {
			let widgets = this.buckets[0];
			if (widgets.length) for (let i = 0, pass = 0;; i++) {
				if (i == widgets.length) {
					if (pass) return null;
					pass = 1;
					i = 0;
				}
				let tile = widgets[i];
				if (!this.reused.has(tile) && (pass == 0 ? tile.widget.compare(widget) : tile.widget.constructor == widget.constructor && widget.updateDOM(tile.dom, this.view, tile.widget))) {
					widgets.splice(i, 1);
					if (i < this.index[0]) this.index[0]--;
					if (tile.widget == widget && tile.length == length && (tile.flags & 497) == flags) {
						this.reused.set(tile, 1);
						return tile;
					} else {
						this.reused.set(tile, 2);
						return new WidgetTile(tile.dom, length, widget, tile.flags & -498 | flags);
					}
				}
			}
		}
		reuse(tile) {
			this.reused.set(tile, 1);
			return tile;
		}
		maybeReuse(tile, type = 2) {
			if (this.reused.has(tile)) return void 0;
			this.reused.set(tile, type);
			return tile.dom;
		}
		clear() {
			for (let i = 0; i < this.buckets.length; i++) this.buckets[i].length = this.index[i] = 0;
		}
	};
	var TileUpdate = class {
		constructor(view, old, blockWrappers, decorations, disallowBlockEffectsFor) {
			this.view = view;
			this.decorations = decorations;
			this.disallowBlockEffectsFor = disallowBlockEffectsFor;
			this.openWidget = false;
			this.openMarks = 0;
			this.cache = new TileCache(view);
			this.text = new TextStream(view.state.doc);
			this.builder = new TileBuilder(this.cache, new DocTile(view, view.contentDOM), RangeSet.iter(blockWrappers));
			this.cache.reused.set(old, 2);
			this.old = new TilePointer(old);
			this.reuseWalker = {
				skip: (tile, from, to) => {
					this.cache.add(tile);
					if (tile.isComposite()) return false;
				},
				enter: (tile) => this.cache.add(tile),
				leave: () => {},
				break: () => {}
			};
		}
		run(changes, composition) {
			let compositionContext = composition && this.getCompositionContext(composition.text);
			for (let posA = 0, posB = 0, i = 0;;) {
				let next = i < changes.length ? changes[i++] : null;
				let skipA = next ? next.fromA : this.old.root.length;
				if (skipA > posA) {
					let len = skipA - posA;
					this.cache.dir = -1;
					this.preserve(len, !i, !next);
					this.cache.dir = 1;
					posA = skipA;
					posB += len;
				}
				if (!next) break;
				if (composition && next.fromA <= composition.range.fromA && next.toA >= composition.range.toA) {
					this.forward(next.fromA, composition.range.fromA, composition.range.fromA < composition.range.toA ? 1 : -1);
					this.emit(posB, composition.range.fromB);
					this.builder.flushBuffer();
					this.cache.clear();
					this.builder.addComposition(composition, compositionContext);
					this.text.skip(composition.range.toB - composition.range.fromB);
					this.forward(composition.range.fromA, next.toA);
					this.emit(composition.range.toB, next.toB);
				} else {
					this.forward(next.fromA, next.toA);
					this.emit(posB, next.toB);
				}
				posB = next.toB;
				posA = next.toA;
			}
			if (this.builder.curLine) this.builder.endLine();
			return this.builder.root;
		}
		preserve(length, incStart, incEnd) {
			let activeMarks = getMarks(this.old), openMarks = this.openMarks;
			this.old.advance(length, incEnd ? 1 : -1, {
				skip: (tile, from, to) => {
					if (tile.isWidget()) {
						if (this.openWidget) this.builder.continueWidget(to - from);
						else {
							let widget = to > 0 || from < tile.length ? WidgetTile.of(tile.widget, this.view, to - from, tile.flags & 496, this.cache.maybeReuse(tile)) : this.cache.reuse(tile);
							if (widget.flags & 256) {
								widget.flags &= -2;
								this.builder.addBlockWidget(widget);
							} else {
								this.builder.ensureLine(null);
								this.builder.addInlineWidget(widget, activeMarks, openMarks);
								openMarks = activeMarks.length;
							}
						}
					} else if (tile.isText()) {
						this.builder.ensureLine(null);
						if (!from && to == tile.length && !this.cache.reused.has(tile)) this.builder.addText(tile.text, activeMarks, openMarks, this.cache.reuse(tile));
						else {
							this.cache.add(tile);
							this.builder.addText(tile.text.slice(from, to), activeMarks, openMarks);
						}
						openMarks = activeMarks.length;
					} else if (tile.isLine()) {
						tile.flags &= -2;
						this.cache.reused.set(tile, 1);
						this.builder.addLine(tile);
					} else if (tile instanceof WidgetBufferTile) this.cache.add(tile);
					else if (tile instanceof MarkTile) {
						this.builder.ensureLine(null);
						this.builder.addMark(tile, activeMarks, openMarks);
						this.cache.reused.set(tile, 1);
						openMarks = activeMarks.length;
					} else return false;
					this.openWidget = false;
				},
				enter: (tile) => {
					if (tile.isLine()) this.builder.addLineStart(tile.attrs, this.cache.maybeReuse(tile));
					else {
						this.cache.add(tile);
						if (tile instanceof MarkTile) activeMarks.unshift(tile.mark);
					}
					this.openWidget = false;
				},
				leave: (tile) => {
					if (tile.isLine()) {
						if (activeMarks.length) activeMarks.length = openMarks = 0;
					} else if (tile instanceof MarkTile) {
						activeMarks.shift();
						openMarks = Math.min(openMarks, activeMarks.length);
					}
				},
				break: () => {
					this.builder.addBreak();
					this.openWidget = false;
				}
			});
			this.text.skip(length);
		}
		emit(from, to) {
			let pendingLineAttrs = null;
			let b = this.builder, markCount = -1;
			let openEnd = RangeSet.spans(this.decorations, from, to, {
				point: (from, to, deco, active, openStart, index) => {
					if (deco instanceof PointDecoration) {
						if (this.disallowBlockEffectsFor[index]) {
							if (deco.block) throw new RangeError("Block decorations may not be specified via plugins");
							if (to > this.view.state.doc.lineAt(from).to) throw new RangeError("Decorations that replace line breaks may not be specified via plugins");
						}
						markCount = active.length;
						if (openStart > active.length) b.continueWidget(to - from);
						else {
							let widget = deco.widget || (deco.block ? NullWidget.block : NullWidget.inline);
							let flags = widgetFlags(deco);
							let tile = this.cache.findWidget(widget, to - from, flags) || WidgetTile.of(widget, this.view, to - from, flags);
							if (deco.block) {
								if (deco.startSide > 0) b.addLineStartIfNotCovered(pendingLineAttrs);
								b.addBlockWidget(tile);
							} else {
								b.ensureLine(pendingLineAttrs);
								b.addInlineWidget(tile, active, openStart);
							}
						}
						pendingLineAttrs = null;
					} else pendingLineAttrs = addLineDeco(pendingLineAttrs, deco);
					if (to > from) this.text.skip(to - from);
				},
				span: (from, to, active, openStart) => {
					for (let pos = from; pos < to;) {
						let chars = this.text.next(Math.min(512, to - pos));
						if (chars == null) {
							b.addLineStartIfNotCovered(pendingLineAttrs);
							b.addBreak();
							pos++;
						} else {
							b.ensureLine(pendingLineAttrs);
							b.addText(chars, active, pos == from ? openStart : active.length);
							pos += chars.length;
						}
						pendingLineAttrs = null;
					}
					markCount = active.length;
				}
			});
			if (markCount > -1) this.openWidget = openEnd > markCount;
			if (!this.openWidget) b.addLineStartIfNotCovered(pendingLineAttrs);
			this.openMarks = openEnd;
		}
		forward(from, to, side = 1) {
			if (to - from <= 10) this.old.advance(to - from, side, this.reuseWalker);
			else {
				this.old.advance(5, -1, this.reuseWalker);
				this.old.advance(to - from - 10, -1);
				this.old.advance(5, side, this.reuseWalker);
			}
		}
		getCompositionContext(text) {
			let marks = [], line = null;
			for (let parent = text.parentNode;; parent = parent.parentNode) {
				let tile = Tile.get(parent);
				if (parent == this.view.contentDOM) break;
				if (tile instanceof MarkTile) marks.push(tile);
				else if (tile === null || tile === void 0 ? void 0 : tile.isLine()) line = tile;
				else if (tile instanceof BlockWrapperTile);
				else if (parent.nodeName == "DIV" && !line) line = new LineTile(parent, lineBaseAttrs);
				else if (!line) marks.push(MarkTile.of(new MarkDecoration({
					tagName: parent.nodeName.toLowerCase(),
					attributes: getAttrs(parent)
				}), parent));
			}
			if (!line) return null;
			return {
				line,
				marks
			};
		}
	};
	function hasContent(tile, requireText) {
		let scan = (tile) => {
			for (let ch of tile.children) if ((requireText ? ch.isText() : ch.length) || scan(ch)) return true;
			return false;
		};
		return scan(tile);
	}
	function widgetFlags(deco) {
		let flags = deco.isReplace ? (deco.startSide < 0 ? 64 : 0) | (deco.endSide > 0 ? 128 : 0) : deco.startSide > 0 ? 32 : 16;
		if (deco.block) flags |= 256;
		return flags;
	}
	const lineBaseAttrs = { class: "cm-line" };
	function addLineDeco(value, deco) {
		let attrs = deco.spec.attributes, cls = deco.spec.class;
		if (!attrs && !cls) return value;
		if (!value) value = { class: "cm-line" };
		if (attrs) combineAttrs(attrs, value);
		if (cls) value.class += " " + cls;
		return value;
	}
	function getMarks(ptr) {
		let found = [];
		for (let i = ptr.parents.length; i > 1; i--) {
			let tile = i == ptr.parents.length ? ptr.tile : ptr.parents[i].tile;
			if (tile instanceof MarkTile) found.push(tile.mark);
		}
		return found;
	}
	function freeNode(node) {
		let tile = Tile.get(node);
		if (tile) tile.setDOM(node.cloneNode());
		return node;
	}
	var NullWidget = class extends WidgetType {
		constructor(tag) {
			super();
			this.tag = tag;
		}
		eq(other) {
			return other.tag == this.tag;
		}
		toDOM() {
			return document.createElement(this.tag);
		}
		updateDOM(elt) {
			return elt.nodeName.toLowerCase() == this.tag;
		}
		get isHidden() {
			return true;
		}
	};
	NullWidget.inline = /*@__PURE__*/ new NullWidget("span");
	NullWidget.block = /*@__PURE__*/ new NullWidget("div");
	const BreakWidget = /*@__PURE__*/ new class extends WidgetType {
		toDOM() {
			return document.createElement("br");
		}
		get isHidden() {
			return true;
		}
		get editable() {
			return true;
		}
	}();
	var BlockGapWidget = class extends WidgetType {
		constructor(height) {
			super();
			this.height = height;
		}
		toDOM() {
			let elt = document.createElement("div");
			elt.className = "cm-gap";
			this.updateDOM(elt);
			return elt;
		}
		eq(other) {
			return other.height == this.height;
		}
		updateDOM(elt) {
			elt.style.height = this.height + "px";
			return true;
		}
		get editable() {
			return true;
		}
		get estimatedHeight() {
			return this.height;
		}
		ignoreEvent() {
			return false;
		}
	};
	var DocView = class {
		constructor(view) {
			this.view = view;
			this.decorations = [];
			this.blockWrappers = [];
			this.dynamicDecorationMap = [false];
			this.domChanged = null;
			this.hasComposition = null;
			this.editContextFormatting = Decoration.none;
			this.lastCompositionAfterCursor = false;
			this.minWidth = 0;
			this.minWidthFrom = 0;
			this.minWidthTo = 0;
			this.impreciseAnchor = null;
			this.impreciseHead = null;
			this.forceSelection = false;
			this.lastUpdate = Date.now();
			this.updateDeco();
			this.tile = new DocTile(view, view.contentDOM);
			this.updateInner([new ChangedRange(0, 0, 0, view.state.doc.length)], null);
		}
		update(update) {
			var _a;
			let changedRanges = update.changedRanges;
			if (this.minWidth > 0 && changedRanges.length) {
				if (!changedRanges.every(({ fromA, toA }) => toA < this.minWidthFrom || fromA > this.minWidthTo)) this.minWidth = this.minWidthFrom = this.minWidthTo = 0;
				else {
					this.minWidthFrom = update.changes.mapPos(this.minWidthFrom, 1);
					this.minWidthTo = update.changes.mapPos(this.minWidthTo, 1);
				}
			}
			this.updateEditContextFormatting(update);
			let readCompositionAt = -1;
			if (this.view.inputState.composing >= 0 && !this.view.observer.editContext) {
				if ((_a = this.domChanged) === null || _a === void 0 ? void 0 : _a.newSel) readCompositionAt = this.domChanged.newSel.head;
				else if (!touchesComposition(update.changes, this.hasComposition) && !update.selectionSet) readCompositionAt = update.state.selection.main.head;
			}
			let composition = readCompositionAt > -1 ? findCompositionRange(this.view, update.changes, readCompositionAt) : null;
			this.domChanged = null;
			if (this.hasComposition) {
				let { from, to } = this.hasComposition;
				changedRanges = new ChangedRange(from, to, update.changes.mapPos(from, -1), update.changes.mapPos(to, 1)).addToSet(changedRanges.slice());
			}
			this.hasComposition = composition ? {
				from: composition.range.fromB,
				to: composition.range.toB
			} : null;
			if ((browser.ie || browser.chrome) && !composition && update && update.state.doc.lines != update.startState.doc.lines) this.forceSelection = true;
			let prevDeco = this.decorations, prevWrappers = this.blockWrappers;
			this.updateDeco();
			let decoDiff = findChangedDeco(prevDeco, this.decorations, update.changes);
			if (decoDiff.length) changedRanges = ChangedRange.extendWithRanges(changedRanges, decoDiff);
			let blockDiff = findChangedWrappers(prevWrappers, this.blockWrappers, update.changes);
			if (blockDiff.length) changedRanges = ChangedRange.extendWithRanges(changedRanges, blockDiff);
			if (composition && !changedRanges.some((r) => r.fromA <= composition.range.fromA && r.toA >= composition.range.toA)) changedRanges = composition.range.addToSet(changedRanges.slice());
			if (this.tile.flags & 2 && changedRanges.length == 0) return false;
			else {
				this.updateInner(changedRanges, composition);
				if (update.transactions.length) this.lastUpdate = Date.now();
				return true;
			}
		}
		updateInner(changes, composition) {
			this.view.viewState.setMustMeasure();
			let { observer } = this.view;
			observer.ignore(() => {
				if (composition || changes.length) {
					let oldTile = this.tile;
					let builder = new TileUpdate(this.view, oldTile, this.blockWrappers, this.decorations, this.dynamicDecorationMap);
					if (composition && Tile.get(composition.text)) builder.cache.reused.set(Tile.get(composition.text), 2);
					this.tile = builder.run(changes, composition);
					destroyDropped(oldTile, builder.cache.reused);
				}
				this.tile.dom.style.height = this.view.viewState.contentHeight / this.view.scaleY + "px";
				this.tile.dom.style.flexBasis = this.minWidth ? this.minWidth + "px" : "";
				let track = browser.chrome || browser.ios ? {
					node: observer.selectionRange.focusNode,
					written: false
				} : void 0;
				this.tile.sync(track);
				if (track && (track.written || observer.selectionRange.focusNode != track.node || !this.tile.dom.contains(track.node))) this.forceSelection = true;
				this.tile.dom.style.height = "";
			});
			let gaps = [];
			if (this.view.viewport.from || this.view.viewport.to < this.view.state.doc.length) {
				for (let child of this.tile.children) if (child.isWidget() && child.widget instanceof BlockGapWidget) gaps.push(child.dom);
			}
			observer.updateGaps(gaps);
		}
		updateEditContextFormatting(update) {
			this.editContextFormatting = this.editContextFormatting.map(update.changes);
			for (let tr of update.transactions) for (let effect of tr.effects) if (effect.is(setEditContextFormatting)) this.editContextFormatting = effect.value;
		}
		updateSelection(mustRead = false, fromPointer = false) {
			let { view } = this;
			if (mustRead || !view.observer.selectionRange.focusNode) view.observer.readSelectionRange();
			let { dom } = this.tile;
			let activeElt = view.root.activeElement, focused = activeElt == dom;
			let selectionNotFocus = !focused && !(view.state.facet(editable) || dom.tabIndex > -1) && hasSelection(dom, view.observer.selectionRange) && !(activeElt && dom.contains(activeElt));
			if (!(focused || fromPointer || selectionNotFocus)) return;
			if (view.inputState.androidSelection > -1) {
				view.inputState.androidSelectionNeedsFlush = true;
				return;
			}
			let force = this.forceSelection;
			this.forceSelection = false;
			let main = view.state.selection.main, anchor, head;
			if (main.empty) head = anchor = this.inlineDOMNearPos(main.anchor, main.assoc || 1);
			else {
				head = this.inlineDOMNearPos(main.head, main.head == main.from ? 1 : -1);
				anchor = this.inlineDOMNearPos(main.anchor, main.anchor == main.from ? 1 : -1);
			}
			if (browser.gecko && main.empty && !this.hasComposition && betweenUneditable(anchor)) {
				let dummy = document.createTextNode("");
				view.observer.ignore(() => anchor.node.insertBefore(dummy, anchor.node.childNodes[anchor.offset] || null));
				anchor = head = new DOMPos(dummy, 0);
				force = true;
			}
			let domSel = view.observer.selectionRange;
			if (force || !domSel.focusNode || (!isEquivalentPosition(anchor.node, anchor.offset, domSel.anchorNode, domSel.anchorOffset) || !isEquivalentPosition(head.node, head.offset, domSel.focusNode, domSel.focusOffset)) && !this.suppressWidgetCursorChange(domSel, main)) {
				view.observer.ignore(() => {
					if (browser.android && browser.chrome && dom.contains(domSel.focusNode) && inUneditable(domSel.focusNode, dom)) {
						dom.blur();
						dom.focus({ preventScroll: true });
					}
					let rawSel = getSelection(view.root);
					if (!rawSel);
					else if (main.empty) {
						if (browser.gecko) {
							let nextTo = nextToUneditable(anchor.node, anchor.offset);
							if (nextTo && nextTo != 3) {
								let text = (nextTo == 1 ? textNodeBefore : textNodeAfter)(anchor.node, anchor.offset);
								if (text) anchor = new DOMPos(text.node, text.offset);
							}
						}
						rawSel.collapse(anchor.node, anchor.offset);
						if (main.bidiLevel != null && rawSel.caretBidiLevel !== void 0) rawSel.caretBidiLevel = main.bidiLevel;
					} else if (rawSel.extend) {
						rawSel.collapse(anchor.node, anchor.offset);
						try {
							rawSel.extend(head.node, head.offset);
						} catch (_) {}
					} else {
						let range = document.createRange();
						if (main.anchor > main.head) [anchor, head] = [head, anchor];
						range.setEnd(head.node, head.offset);
						range.setStart(anchor.node, anchor.offset);
						rawSel.removeAllRanges();
						rawSel.addRange(range);
					}
					if (selectionNotFocus && view.root.activeElement == dom) {
						dom.blur();
						if (activeElt) activeElt.focus();
					}
				});
				view.observer.setSelectionRange(anchor, head);
			}
			this.impreciseAnchor = anchor.precise ? null : new DOMPos(domSel.anchorNode, domSel.anchorOffset);
			this.impreciseHead = head.precise ? null : new DOMPos(domSel.focusNode, domSel.focusOffset);
		}
		suppressWidgetCursorChange(sel, cursor) {
			return this.hasComposition && cursor.empty && isEquivalentPosition(sel.focusNode, sel.focusOffset, sel.anchorNode, sel.anchorOffset) && this.posFromDOM(sel.focusNode, sel.focusOffset) == cursor.head;
		}
		enforceCursorAssoc() {
			if (this.hasComposition) return;
			let { view } = this, cursor = view.state.selection.main;
			let sel = getSelection(view.root);
			let { anchorNode, anchorOffset } = view.observer.selectionRange;
			if (!sel || !cursor.empty || !cursor.assoc || !sel.modify) return;
			let line = this.lineAt(cursor.head, cursor.assoc);
			if (!line) return;
			let lineStart = line.posAtStart;
			if (cursor.head == lineStart || cursor.head == lineStart + line.length) return;
			let before = this.coordsAt(cursor.head, -1), after = this.coordsAt(cursor.head, 1);
			if (!before || !after || before.bottom > after.top) return;
			let dom = this.domAtPos(cursor.head + cursor.assoc, cursor.assoc);
			sel.collapse(dom.node, dom.offset);
			sel.modify("move", cursor.assoc < 0 ? "forward" : "backward", "lineboundary");
			view.observer.readSelectionRange();
			let newRange = view.observer.selectionRange;
			if (view.docView.posFromDOM(newRange.anchorNode, newRange.anchorOffset) != cursor.from) sel.collapse(anchorNode, anchorOffset);
		}
		posFromDOM(node, offset) {
			let tile = this.tile.nearest(node);
			if (!tile) return this.tile.dom.compareDocumentPosition(node) & 2 ? 0 : this.view.state.doc.length;
			let start = tile.posAtStart;
			if (tile.isComposite()) {
				let after;
				if (node == tile.dom) after = tile.dom.childNodes[offset];
				else {
					let bias = maxOffset(node) == 0 ? 0 : offset == 0 ? -1 : 1;
					for (;;) {
						let parent = node.parentNode;
						if (parent == tile.dom) break;
						if (bias == 0 && parent.firstChild != parent.lastChild) {
							if (node == parent.firstChild) bias = -1;
							else bias = 1;
						}
						node = parent;
					}
					if (bias < 0) after = node;
					else after = node.nextSibling;
				}
				if (after == tile.dom.firstChild) return start;
				while (after && !Tile.get(after)) after = after.nextSibling;
				if (!after) return start + tile.length;
				for (let i = 0, pos = start;; i++) {
					let child = tile.children[i];
					if (child.dom == after) return pos;
					pos += child.length + child.breakAfter;
				}
			} else if (tile.isText()) return node == tile.dom ? start + offset : start + (offset ? tile.length : 0);
			else return start;
		}
		domAtPos(pos, side) {
			let { tile, offset } = this.tile.resolveBlock(pos, side);
			if (tile.isWidget()) return tile.domPosFor(offset, side);
			return tile.domIn(offset, side);
		}
		inlineDOMNearPos(pos, side) {
			let before, beforeOff = -1, beforeBad = false;
			let after, afterOff = -1, afterBad = false;
			this.tile.blockTiles((tile, off) => {
				if (tile.isWidget()) {
					if (tile.flags & 32 && off >= pos) return true;
					if (tile.flags & 16) beforeBad = true;
				} else {
					let end = off + tile.length;
					if (off <= pos) {
						before = tile;
						beforeOff = pos - off;
						beforeBad = end < pos;
					}
					if (end >= pos && !after) {
						after = tile;
						afterOff = pos - off;
						afterBad = off > pos;
					}
					if (off > pos && after) return true;
				}
			});
			if (!before && !after) return this.domAtPos(pos, side);
			if (beforeBad && after) before = null;
			else if (afterBad && before) after = null;
			return before && side < 0 || !after ? before.domIn(beforeOff, side) : after.domIn(afterOff, side);
		}
		coordsAt(pos, side, rtl) {
			let { tile, offset } = this.tile.resolveBlock(pos, side);
			if (tile.isWidget()) {
				if (tile.widget instanceof BlockGapWidget) return null;
				return tile.coordsInWidget(offset, side, true);
			}
			return tile.coordsIn(offset, side, rtl);
		}
		lineAt(pos, side) {
			let { tile } = this.tile.resolveBlock(pos, side);
			return tile.isLine() ? tile : null;
		}
		coordsForChar(pos) {
			let { tile, offset } = this.tile.resolveBlock(pos, 1);
			if (!tile.isLine()) return null;
			function scan(tile, offset) {
				if (tile.isComposite()) for (let ch of tile.children) {
					if (ch.length >= offset) {
						let found = scan(ch, offset);
						if (found) return found;
					}
					offset -= ch.length;
					if (offset < 0) break;
				}
				else if (tile.isText() && offset < tile.length) {
					let end = findClusterBreak(tile.text, offset);
					if (end == offset) return null;
					let rects = textRange(tile.dom, offset, end).getClientRects();
					for (let i = 0; i < rects.length; i++) {
						let rect = rects[i];
						if (i == rects.length - 1 || rect.top < rect.bottom && rect.left < rect.right) return rect;
					}
				}
				return null;
			}
			return scan(tile, offset);
		}
		measureVisibleLineHeights(viewport) {
			let result = [], { from, to } = viewport;
			let contentWidth = this.view.contentDOM.clientWidth;
			let isWider = contentWidth > Math.max(this.view.scrollDOM.clientWidth, this.minWidth) + 1;
			let widest = -1, ltr = this.view.textDirection == Direction.LTR;
			let spaceAbove = 0;
			let scan = (tile, pos, measureBounds) => {
				for (let i = 0; i < tile.children.length; i++) {
					if (pos > to) break;
					let child = tile.children[i], end = pos + child.length;
					let childRect = child.dom.getBoundingClientRect(), { height } = childRect;
					if (measureBounds && !i) spaceAbove += childRect.top - measureBounds.top;
					if (child instanceof BlockWrapperTile) {
						if (end > from) scan(child, pos, childRect);
					} else if (pos >= from) {
						if (spaceAbove > 0) result.push(-spaceAbove);
						result.push(height + spaceAbove);
						spaceAbove = 0;
						if (isWider) {
							let last = child.dom.lastChild;
							let rects = last ? clientRectsFor(last) : [];
							if (rects.length) {
								let rect = rects[rects.length - 1];
								let width = ltr ? rect.right - childRect.left : childRect.right - rect.left;
								if (width > widest) {
									widest = width;
									this.minWidth = contentWidth;
									this.minWidthFrom = pos;
									this.minWidthTo = end;
								}
							}
						}
					}
					if (measureBounds && i == tile.children.length - 1) spaceAbove += measureBounds.bottom - childRect.bottom;
					pos = end + child.breakAfter;
				}
			};
			scan(this.tile, 0, null);
			return result;
		}
		textDirectionAt(pos) {
			let { tile } = this.tile.resolveBlock(pos, 1);
			return getComputedStyle(tile.dom).direction == "rtl" ? Direction.RTL : Direction.LTR;
		}
		measureTextSize() {
			let lineMeasure = this.tile.blockTiles((tile) => {
				if (tile.isLine() && tile.children.length && tile.length <= 20) {
					let totalWidth = 0, textHeight;
					for (let child of tile.children) {
						if (!child.isText() || /[^ -~]/.test(child.text)) return void 0;
						let rects = clientRectsFor(child.dom);
						if (rects.length != 1) return void 0;
						totalWidth += rects[0].width;
						textHeight = rects[0].height;
					}
					if (totalWidth) return {
						lineHeight: tile.dom.getBoundingClientRect().height,
						charWidth: totalWidth / tile.length,
						textHeight
					};
				}
			});
			if (lineMeasure) return lineMeasure;
			let dummy = document.createElement("div"), lineHeight, charWidth, textHeight;
			dummy.className = "cm-line";
			dummy.style.width = "99999px";
			dummy.style.position = "absolute";
			dummy.textContent = "abc def ghi jkl mno pqr stu";
			this.view.observer.ignore(() => {
				this.tile.dom.appendChild(dummy);
				let rect = clientRectsFor(dummy.firstChild)[0];
				lineHeight = dummy.getBoundingClientRect().height;
				charWidth = rect && rect.width ? rect.width / 27 : 7;
				textHeight = rect && rect.height ? rect.height : lineHeight;
				dummy.remove();
			});
			return {
				lineHeight,
				charWidth,
				textHeight
			};
		}
		computeBlockGapDeco() {
			let deco = [], vs = this.view.viewState;
			for (let pos = 0, i = 0;; i++) {
				let next = i == vs.viewports.length ? null : vs.viewports[i];
				let end = next ? next.from - 1 : this.view.state.doc.length;
				if (end > pos) {
					let height = (vs.lineBlockAt(end).bottom - vs.lineBlockAt(pos).top) / this.view.scaleY;
					deco.push(Decoration.replace({
						widget: new BlockGapWidget(height),
						block: true,
						inclusive: true,
						isBlockGap: true
					}).range(pos, end));
				}
				if (!next) break;
				pos = next.to + 1;
			}
			return Decoration.set(deco);
		}
		updateDeco() {
			let i = 1;
			let allDeco = this.view.state.facet(decorations).map((d) => {
				return (this.dynamicDecorationMap[i++] = typeof d == "function") ? d(this.view) : d;
			});
			let dynamicOuter = false, outerDeco = this.view.state.facet(outerDecorations).map((d, i) => {
				let dynamic = typeof d == "function";
				if (dynamic) dynamicOuter = true;
				return dynamic ? d(this.view) : d;
			});
			if (outerDeco.length) {
				this.dynamicDecorationMap[i++] = dynamicOuter;
				allDeco.push(RangeSet.join(outerDeco));
			}
			this.decorations = [
				this.editContextFormatting,
				...allDeco,
				this.computeBlockGapDeco(),
				this.view.viewState.lineGapDeco
			];
			while (i < this.decorations.length) this.dynamicDecorationMap[i++] = false;
			this.blockWrappers = this.view.state.facet(blockWrappers).map((v) => typeof v == "function" ? v(this.view) : v);
		}
		scrollIntoView(target) {
			if (target.isSnapshot) {
				let ref = this.view.viewState.lineBlockAt(target.range.head);
				this.view.scrollDOM.scrollTop = ref.top - target.yMargin;
				this.view.scrollDOM.scrollLeft = target.xMargin;
				return;
			}
			for (let handler of this.view.state.facet(scrollHandler)) try {
				if (handler(this.view, target.range, target)) return true;
			} catch (e) {
				logException(this.view.state, e, "scroll handler");
			}
			let { range } = target;
			let rect = this.coordsAt(range.head, range.assoc || (range.head > range.anchor ? -1 : 1)), other;
			if (!rect) return;
			if (!range.empty && (other = this.coordsAt(range.anchor, range.anchor > range.head ? -1 : 1))) rect = {
				left: Math.min(rect.left, other.left),
				top: Math.min(rect.top, other.top),
				right: Math.max(rect.right, other.right),
				bottom: Math.max(rect.bottom, other.bottom)
			};
			let { offsetWidth, offsetHeight } = this.view.scrollDOM;
			scrollRectIntoView(this.view.scrollDOM, rect, getCoveredMargins(this.view), range.head < range.anchor ? -1 : 1, target.x, target.y, Math.max(Math.min(target.xMargin, offsetWidth), -offsetWidth), Math.max(Math.min(target.yMargin, offsetHeight), -offsetHeight), this.view.textDirection == Direction.LTR);
			if (window.visualViewport && window.innerHeight - window.visualViewport.height > 1 && (rect.top > window.visualViewport.offsetTop + window.visualViewport.height || rect.bottom < window.visualViewport.offsetTop)) {
				let line = this.view.docView.lineAt(range.head, 1);
				if (line) {
					let stack = getScrollStack(line.dom);
					line.dom.scrollIntoView({ block: "nearest" });
					restoreScrollStack(stack, false);
				}
			}
		}
		lineHasWidget(pos) {
			let scan = (child) => child.isWidget() || child.children.some(scan);
			return scan(this.tile.resolveBlock(pos, 1).tile);
		}
		destroy() {
			destroyDropped(this.tile);
		}
	};
	function destroyDropped(tile, reused) {
		let r = reused === null || reused === void 0 ? void 0 : reused.get(tile);
		if (r != 1) {
			if (r == null) tile.destroy();
			for (let ch of tile.children) destroyDropped(ch, reused);
		}
	}
	function betweenUneditable(pos) {
		return isElt(pos.node) && pos.node.firstChild && (pos.offset == 0 || pos.node.childNodes[pos.offset - 1].contentEditable == "false") && (pos.offset == pos.node.childNodes.length || pos.node.childNodes[pos.offset].contentEditable == "false");
	}
	function findCompositionNode(view, headPos) {
		let sel = view.observer.selectionRange;
		if (!sel.focusNode) return null;
		let textBefore = textNodeBefore(sel.focusNode, sel.focusOffset);
		let textAfter = textNodeAfter(sel.focusNode, sel.focusOffset);
		let textNode = textBefore || textAfter;
		if (textAfter && textBefore && textAfter.node != textBefore.node) {
			let tileAfter = Tile.get(textAfter.node);
			if (!tileAfter || tileAfter.isText() && tileAfter.text != textAfter.node.nodeValue) textNode = textAfter;
			else if (view.docView.lastCompositionAfterCursor) {
				let tileBefore = Tile.get(textBefore.node);
				if (!(!tileBefore || tileBefore.isText() && tileBefore.text != textBefore.node.nodeValue)) textNode = textAfter;
			}
		}
		view.docView.lastCompositionAfterCursor = textNode != textBefore;
		if (!textNode) return null;
		let from = headPos - textNode.offset;
		return {
			from,
			to: from + textNode.node.nodeValue.length,
			node: textNode.node
		};
	}
	function findCompositionRange(view, changes, headPos) {
		let found = findCompositionNode(view, headPos);
		if (!found) return null;
		let { node: textNode, from, to } = found, text = textNode.nodeValue;
		if (/[\n\r]/.test(text)) return null;
		if (view.state.doc.sliceString(found.from, found.to) != text) return null;
		let inv = changes.invertedDesc;
		return {
			range: new ChangedRange(inv.mapPos(from), inv.mapPos(to), from, to),
			text: textNode
		};
	}
	function nextToUneditable(node, offset) {
		if (!isElt(node)) return 0;
		return (offset && node.childNodes[offset - 1].contentEditable == "false" ? 1 : 0) | (offset < node.childNodes.length && node.childNodes[offset].contentEditable == "false" ? 2 : 0);
	}
	let DecorationComparator$1 = class DecorationComparator {
		constructor() {
			this.changes = [];
		}
		compareRange(from, to) {
			addRange(from, to, this.changes);
		}
		comparePoint(from, to) {
			addRange(from, to, this.changes);
		}
		boundChange(pos) {
			addRange(pos, pos, this.changes);
		}
	};
	function findChangedDeco(a, b, diff) {
		let comp = new DecorationComparator$1();
		RangeSet.compare(a, b, diff, comp);
		return comp.changes;
	}
	var WrapperComparator = class {
		constructor() {
			this.changes = [];
		}
		compareRange(from, to) {
			addRange(from, to, this.changes);
		}
		comparePoint() {}
		boundChange(pos) {
			addRange(pos, pos, this.changes);
		}
	};
	function findChangedWrappers(a, b, diff) {
		let comp = new WrapperComparator();
		RangeSet.compare(a, b, diff, comp);
		return comp.changes;
	}
	function inUneditable(node, inside) {
		for (let cur = node; cur && cur != inside; cur = cur.assignedSlot || cur.parentNode) if (isElt(cur) && cur.contentEditable == "false") return true;
		return false;
	}
	function touchesComposition(changes, composition) {
		let touched = false;
		if (composition) changes.iterChangedRanges((from, to) => {
			if (from < composition.to && to > composition.from) touched = true;
		});
		return touched;
	}
	function groupAt(state, pos, bias = 1) {
		let categorize = state.charCategorizer(pos);
		let line = state.doc.lineAt(pos), linePos = pos - line.from;
		if (line.length == 0) return EditorSelection.cursor(pos);
		if (linePos == 0) bias = 1;
		else if (linePos == line.length) bias = -1;
		let from = linePos, to = linePos;
		if (bias < 0) from = findClusterBreak(line.text, linePos, false);
		else to = findClusterBreak(line.text, linePos);
		let cat = categorize(line.text.slice(from, to));
		while (from > 0) {
			let prev = findClusterBreak(line.text, from, false);
			if (categorize(line.text.slice(prev, from)) != cat) break;
			from = prev;
		}
		while (to < line.length) {
			let next = findClusterBreak(line.text, to);
			if (categorize(line.text.slice(to, next)) != cat) break;
			to = next;
		}
		return EditorSelection.undirectionalRange(from + line.from, to + line.from);
	}
	function posAtCoordsImprecise(view, contentRect, block, x, y) {
		let into = Math.round((x - contentRect.left) * view.defaultCharacterWidth);
		if (view.lineWrapping && block.height > view.defaultLineHeight * 1.5) {
			let textHeight = view.viewState.heightOracle.textHeight;
			let line = Math.floor((y - block.top - (view.defaultLineHeight - textHeight) * .5) / textHeight);
			into += line * view.viewState.heightOracle.lineLength;
		}
		let content = view.state.sliceDoc(block.from, block.to);
		return block.from + findColumn(content, into, view.state.tabSize);
	}
	function blockAt(view, pos, side) {
		let line = view.lineBlockAt(pos);
		if (Array.isArray(line.type)) {
			let best;
			for (let l of line.type) {
				if (l.from > pos) break;
				if (l.to < pos) continue;
				if (l.from < pos && l.to > pos) return l;
				if (!best || l.type == BlockType.Text && (best.type != l.type || (side < 0 ? l.from < pos : l.to > pos))) best = l;
			}
			return best || line;
		}
		return line;
	}
	function moveToLineBoundary(view, start, forward, includeWrap) {
		let block = blockAt(view, start.head, start.assoc || -1);
		let coords = !includeWrap || block.type != BlockType.Text || !(view.lineWrapping || block.widgetLineBreaks) ? null : view.coordsAtPos(start.assoc < 0 && start.head > block.from ? start.head - 1 : start.head);
		if (coords) {
			let editorRect = view.dom.getBoundingClientRect();
			let direction = view.textDirectionAt(block.from);
			let pos = view.posAndSideAtCoords({
				x: forward == (direction == Direction.LTR) ? editorRect.right - 1 : editorRect.left + 1,
				y: (coords.top + coords.bottom) / 2
			});
			if (pos) return EditorSelection.cursor(pos.pos, pos.assoc);
		}
		return EditorSelection.cursor(forward ? block.to : block.from, forward ? 1 : -1);
	}
	function moveByChar(view, start, forward, by) {
		let line = view.state.doc.lineAt(start.head), spans = view.bidiSpans(line);
		let direction = view.textDirectionAt(line.from);
		for (let cur = start, check = null;;) {
			let next = moveVisually(line, spans, direction, cur, forward), char = movedOver;
			if (!next) {
				if (line.number == (forward ? view.state.doc.lines : 1)) return cur;
				char = "\n";
				line = view.state.doc.line(line.number + (forward ? 1 : -1));
				spans = view.bidiSpans(line);
				next = forward ? EditorSelection.cursor(line.from, -1) : EditorSelection.cursor(line.to, 1);
			}
			if (!check) {
				if (!by) return next;
				check = by(char);
			} else if (!check(char)) return cur;
			cur = next;
		}
	}
	function byGroup(view, pos, start) {
		let categorize = view.state.charCategorizer(pos);
		let cat = categorize(start);
		return (next) => {
			let nextCat = categorize(next);
			if (cat == CharCategory.Space) cat = nextCat;
			return cat == nextCat;
		};
	}
	function moveVertically(view, start, forward, distance) {
		let startPos = start.head, dir = forward ? 1 : -1;
		if (startPos == (forward ? view.state.doc.length : 0)) return EditorSelection.cursor(startPos, start.assoc);
		let goal = start.goalColumn, startY;
		let rect = view.contentDOM.getBoundingClientRect();
		let startCoords = view.coordsAtPos(startPos, start.assoc || ((start.empty ? forward : start.head == start.from) ? 1 : -1));
		let docTop = view.documentTop;
		if (startCoords) {
			if (goal == null) goal = startCoords.left - rect.left;
			startY = dir < 0 ? startCoords.top : startCoords.bottom;
		} else {
			let line = view.viewState.lineBlockAt(startPos);
			if (goal == null) goal = Math.min(rect.right - rect.left, view.defaultCharacterWidth * (startPos - line.from));
			startY = (dir < 0 ? line.top : line.bottom) + docTop;
		}
		let resolvedGoal = rect.left + goal;
		let halfText = view.viewState.heightOracle.textHeight >> 1, dist = distance !== null && distance !== void 0 ? distance : halfText;
		for (let scan = 0;; scan += halfText) {
			let y = startY + (dist + scan) * dir;
			let pos = posAtCoords(view, {
				x: resolvedGoal,
				y
			}, false, dir);
			if (forward ? y > rect.bottom : y < rect.top) return EditorSelection.cursor(pos.pos, pos.assoc);
			let posCoords = view.coordsAtPos(pos.pos, pos.assoc), mid = posCoords ? (posCoords.top + posCoords.bottom) / 2 : 0;
			if (!posCoords || (forward ? mid > startY : mid < startY)) return EditorSelection.cursor(pos.pos, pos.assoc, void 0, goal);
		}
	}
	function skipAtomicRanges(atoms, pos, bias) {
		for (;;) {
			let moved = 0;
			for (let set of atoms) set.between(pos - 1, pos + 1, (from, to, value) => {
				if (pos > from && pos < to) {
					let side = moved || bias || (pos - from < to - pos ? -1 : 1);
					pos = side < 0 ? from : to;
					moved = side;
				}
			});
			if (!moved) return pos;
		}
	}
	function skipAtomsForSelection(atoms, sel) {
		let ranges = null;
		for (let i = 0; i < sel.ranges.length; i++) {
			let range = sel.ranges[i], updated = null;
			if (range.empty) {
				let pos = skipAtomicRanges(atoms, range.from, 0);
				if (pos != range.from) updated = EditorSelection.cursor(pos, -1);
			} else {
				let from = skipAtomicRanges(atoms, range.from, -1);
				let to = skipAtomicRanges(atoms, range.to, 1);
				if (from != range.from || to != range.to) {
					if (range.undirectional) updated = EditorSelection.undirectionalRange(range.from, range.to);
					else updated = EditorSelection.range(range.from == range.anchor ? from : to, range.from == range.head ? from : to);
				}
			}
			if (updated) {
				if (!ranges) ranges = sel.ranges.slice();
				ranges[i] = updated;
			}
		}
		return ranges ? EditorSelection.create(ranges, sel.mainIndex) : sel;
	}
	function skipAtoms(view, oldPos, pos) {
		let newPos = skipAtomicRanges(view.state.facet(atomicRanges).map((f) => f(view)), pos.from, oldPos.head > pos.from ? -1 : 1);
		return newPos == pos.from ? pos : EditorSelection.cursor(newPos, newPos < pos.from ? 1 : -1);
	}
	var PosAssoc = class {
		constructor(pos, assoc) {
			this.pos = pos;
			this.assoc = assoc;
		}
	};
	function posAtCoords(view, coords, precise, scanY) {
		let content = view.contentDOM.getBoundingClientRect(), docTop = content.top + view.viewState.paddingTop;
		let { x, y } = coords, yOffset = y - docTop, block;
		for (;;) {
			if (yOffset < 0) return new PosAssoc(0, 1);
			if (yOffset > view.viewState.docHeight) return new PosAssoc(view.state.doc.length, -1);
			block = view.elementAtHeight(yOffset);
			if (scanY == null) break;
			if (block.type == BlockType.Text) {
				if (scanY < 0 ? block.to < view.viewport.from : block.from > view.viewport.to) break;
				let rect = view.docView.coordsAt(scanY < 0 ? block.from : block.to, scanY > 0 ? -1 : 1);
				if (rect && (scanY < 0 ? rect.top <= yOffset + docTop : rect.bottom >= yOffset + docTop)) break;
			}
			let halfLine = view.viewState.heightOracle.textHeight / 2;
			yOffset = scanY > 0 ? block.bottom + halfLine : block.top - halfLine;
		}
		if (view.viewport.from >= block.to || view.viewport.to <= block.from) {
			if (precise) return null;
			if (block.type == BlockType.Text) {
				let pos = posAtCoordsImprecise(view, content, block, x, y);
				return new PosAssoc(pos, pos == block.from ? 1 : -1);
			}
		}
		if (block.type != BlockType.Text) return yOffset < (block.top + block.bottom) / 2 ? new PosAssoc(block.from, 1) : new PosAssoc(block.to, -1);
		let line = view.docView.lineAt(block.from, 2);
		if (!line || line.length != block.length) line = view.docView.lineAt(block.from, -2);
		return new InlineCoordsScan(view, x, y, view.textDirectionAt(block.from)).scanTile(line, block.from);
	}
	var InlineCoordsScan = class {
		constructor(view, x, y, baseDir) {
			this.view = view;
			this.x = x;
			this.y = y;
			this.baseDir = baseDir;
			this.line = null;
			this.spans = null;
		}
		bidiSpansAt(pos) {
			if (!this.line || this.line.from > pos || this.line.to < pos) {
				this.line = this.view.state.doc.lineAt(pos);
				this.spans = this.view.bidiSpans(this.line);
			}
			return this;
		}
		baseDirAt(pos, side) {
			let { line, spans } = this.bidiSpansAt(pos);
			return spans[BidiSpan.find(spans, pos - line.from, -1, side)].level == this.baseDir;
		}
		dirAt(pos, side) {
			let { line, spans } = this.bidiSpansAt(pos);
			return spans[BidiSpan.find(spans, pos - line.from, -1, side)].dir;
		}
		bidiIn(from, to) {
			let { spans, line } = this.bidiSpansAt(from);
			return spans.length > 1 || spans.length && (spans[0].level != this.baseDir || spans[0].to + line.from < to);
		}
		scan(positions, getRects, recursed = false) {
			let lo = 0, hi = positions.length - 1, seen = /* @__PURE__ */ new Set();
			let bidi = this.bidiIn(positions[0], positions[hi]);
			let above, below;
			let closestI = -1, closestDx = 1e9, closestRect;
			search: while (lo < hi) {
				let dist = hi - lo, mid = lo + hi >> 1;
				adjust: if (seen.has(mid)) {
					for (let i = 1; i < dist; i++) {
						let scan = mid + i;
						if (scan >= hi) scan -= dist;
						if (!seen.has(scan)) {
							mid = scan;
							break adjust;
						}
					}
					break search;
				}
				seen.add(mid);
				let rects = getRects(mid), side = 0;
				if (rects) for (let i = 0; i < rects.length; i++) {
					let rect = rects[i];
					if (rect.width == 0 && rects.length > 1) continue;
					if (rect.bottom < this.y) {
						if (!above || above.bottom < rect.bottom) above = rect;
						side = 1;
					} else if (rect.top > this.y) {
						if (!below || below.top > rect.top) below = rect;
						side = -1;
					} else {
						let off = rect.left > this.x ? this.x - rect.left : rect.right < this.x ? this.x - rect.right : 0;
						let dx = Math.abs(off);
						if (dx < closestDx) {
							closestI = mid;
							closestDx = dx;
							closestRect = rect;
						}
						if (off) side = off < 0 == (this.baseDir == Direction.LTR) ? -1 : 1;
					}
				}
				if (side == -1 && (!bidi || this.baseDirAt(positions[mid], 1))) hi = mid;
				else if (side == 1 && (!bidi || this.baseDirAt(positions[mid + 1], -1))) lo = mid + 1;
			}
			if (!closestRect) {
				if (!below && !above) return {
					i: 0,
					after: false
				};
				let side = above && (!below || this.y - above.bottom < below.top - this.y) ? above : below;
				this.y = (side.top + side.bottom) / 2;
				return this.scan(positions, getRects, true);
			}
			if (closestDx && !recursed) {
				let { top, bottom } = closestRect;
				if (above && above.bottom > (top + top + bottom) / 3) {
					this.y = above.bottom - 1;
					return this.scan(positions, getRects, true);
				}
				if (below && below.top < (top + bottom + bottom) / 3) {
					this.y = below.top + 1;
					return this.scan(positions, getRects, true);
				}
			}
			let ltr = (bidi ? this.dirAt(positions[closestI], 1) : this.baseDir) == Direction.LTR;
			return {
				i: closestI,
				after: this.x > (closestRect.left + closestRect.right) / 2 == ltr
			};
		}
		scanText(tile, offset) {
			let positions = [];
			for (let i = 0; i < tile.length; i = findClusterBreak(tile.text, i)) positions.push(offset + i);
			positions.push(offset + tile.length);
			let scan = this.scan(positions, (i) => {
				let off = positions[i] - offset, end = positions[i + 1] - offset;
				return textRange(tile.dom, off, end).getClientRects();
			});
			return scan.after ? new PosAssoc(positions[scan.i + 1], -1) : new PosAssoc(positions[scan.i], 1);
		}
		scanTile(tile, offset) {
			if (!tile.length) return new PosAssoc(offset, 1);
			if (tile.children.length == 1) {
				let child = tile.children[0];
				if (child.isText()) return this.scanText(child, offset);
				else if (child.isComposite()) return this.scanTile(child, offset);
			}
			let positions = [offset];
			for (let i = 0, pos = offset; i < tile.children.length; i++) positions.push(pos += tile.children[i].length);
			let scan = this.scan(positions, (i) => {
				let child = tile.children[i];
				if (child.flags & 48) return null;
				return (isElt(child.dom) ? child.dom : textRange(child.dom, 0, child.length)).getClientRects();
			});
			let child = tile.children[scan.i], pos = positions[scan.i];
			if (child.isText()) return this.scanText(child, pos);
			if (child.isComposite()) return this.scanTile(child, pos);
			return scan.after ? new PosAssoc(positions[scan.i + 1], -1) : new PosAssoc(pos, 1);
		}
	};
	const LineBreakPlaceholder = "￿";
	var DOMReader = class {
		constructor(points, view) {
			this.points = points;
			this.text = "";
			this.afterBreak = true;
			this.lineSeparator = view.state.facet(EditorState.lineSeparator);
		}
		append(text) {
			this.text += text;
			if (text.length) this.afterBreak = false;
		}
		lineBreak() {
			this.text += LineBreakPlaceholder;
			this.afterBreak = true;
		}
		readRange(start, after, end) {
			for (let cur = start; cur;) if (after) {
				let next = cur.nextSibling;
				if (!next) {
					cur = cur.parentNode;
					let tile = Tile.get(cur);
					if (tile && !tile.parent) break;
					this.findPointAtEnd(cur);
					if ((tile ? tile.breakAfter : isBlockElement(cur)) && !isEmptyToEnd(cur, end)) this.lineBreak();
				} else if (next == end) break;
				else {
					cur = next;
					after = false;
				}
			} else {
				this.findPointBefore(cur);
				let tile = Tile.get(cur), fromTile = tile && tile.overrideDOMText;
				if (fromTile != null) {
					this.findPointInside(cur, fromTile.length);
					for (let i = fromTile.iter(); !i.next().done;) if (i.lineBreak) this.lineBreak();
					else this.append(i.value);
				} else if (isText(cur)) this.readTextNode(cur);
				else if (cur.nodeName == "BR") {
					if (cur.nextSibling) this.lineBreak();
				} else if (isElt(cur)) {
					if ((tile ? tile.isBlock() : isBlockElement(cur)) && !this.afterBreak) this.lineBreak();
					let child = cur.firstChild;
					if (child) {
						if (child == end) break;
						cur = child;
						continue;
					} else if (tile ? tile.breakAfter : isBlockElement(cur) && !isEmptyToEnd(cur, end)) this.lineBreak();
				}
				after = true;
			}
			return this;
		}
		readTextNode(node) {
			let text = node.nodeValue;
			for (let point of this.points) if (point.node == node) point.pos = this.text.length + Math.min(point.offset, text.length);
			for (let off = 0, re = this.lineSeparator ? null : /\r\n?|\n/g;;) {
				let nextBreak = -1, breakSize = 1, m;
				if (this.lineSeparator) {
					nextBreak = text.indexOf(this.lineSeparator, off);
					breakSize = this.lineSeparator.length;
				} else if (m = re.exec(text)) {
					nextBreak = m.index;
					breakSize = m[0].length;
				}
				this.append(text.slice(off, nextBreak < 0 ? text.length : nextBreak));
				if (nextBreak < 0) break;
				this.lineBreak();
				if (breakSize > 1) {
					for (let point of this.points) if (point.node == node && point.pos > this.text.length) point.pos -= breakSize - 1;
				}
				off = nextBreak + breakSize;
			}
		}
		findPointBefore(node) {
			let parent = node.parentNode;
			for (let point of this.points) if (point.node == parent && parent.childNodes[point.offset] == node) point.pos = this.text.length;
		}
		findPointAtEnd(node) {
			for (let point of this.points) if (point.node == node && point.offset == node.childNodes.length) point.pos = this.text.length;
		}
		findPointInside(node, length) {
			for (let point of this.points) if (isText(node) ? point.node == node : node.contains(point.node)) point.pos = this.text.length + (isAtEnd(node, point.node, point.offset) ? length : 0);
		}
	};
	function isAtEnd(parent, node, offset) {
		for (;;) {
			if (!node || offset < maxOffset(node)) return false;
			if (node == parent) return true;
			offset = domIndex(node) + 1;
			node = node.parentNode;
		}
	}
	function isEmptyToEnd(node, end) {
		let widgets;
		for (let cur = node.nextSibling; cur && node != end; cur = cur.nextSibling) {
			let tile = Tile.get(node);
			if (!(tile === null || tile === void 0 ? void 0 : tile.isWidget())) return false;
			if (tile) (widgets || (widgets = [])).push(tile);
		}
		if (widgets) for (let w of widgets) {
			let override = w.overrideDOMText;
			if (override === null || override === void 0 ? void 0 : override.length) return false;
		}
		return true;
	}
	var DOMPoint = class {
		constructor(node, offset) {
			this.node = node;
			this.offset = offset;
			this.pos = -1;
		}
	};
	var DOMChange = class {
		constructor(view, start, end, typeOver) {
			this.typeOver = typeOver;
			this.bounds = null;
			this.text = "";
			this.domChanged = start > -1;
			let { impreciseHead: iHead, impreciseAnchor: iAnchor } = view.docView, curSel = view.state.selection;
			if (view.state.readOnly && start > -1) this.newSel = null;
			else if (start > -1 && (this.bounds = domBoundsFor(view.docView.tile, start, end))) {
				let selPoints = iHead || iAnchor ? [] : selectionPoints(view);
				let reader = new DOMReader(selPoints, view);
				if (this.bounds.startDOM) reader.readRange(this.bounds.startDOM, true, this.bounds.endDOM);
				else if (view.contentDOM.firstChild) reader.readRange(view.contentDOM.firstChild, false, this.bounds.endDOM);
				this.text = reader.text;
				this.newSel = selectionFromPoints(selPoints, this.bounds.from);
			} else {
				let domSel = view.observer.selectionRange;
				let head = iHead && iHead.node == domSel.focusNode && iHead.offset == domSel.focusOffset || !contains(view.contentDOM, domSel.focusNode) ? curSel.main.head : view.docView.posFromDOM(domSel.focusNode, domSel.focusOffset);
				let anchor = iAnchor && iAnchor.node == domSel.anchorNode && iAnchor.offset == domSel.anchorOffset || !contains(view.contentDOM, domSel.anchorNode) ? curSel.main.anchor : view.docView.posFromDOM(domSel.anchorNode, domSel.anchorOffset);
				let vp = view.viewport;
				if ((browser.ios || browser.chrome) && head != anchor && Math.min(head, anchor) <= curSel.main.from && Math.max(head, anchor) >= curSel.main.to && (vp.from > 0 || vp.to < view.state.doc.length)) {
					let from = Math.min(head, anchor), to = Math.max(head, anchor);
					let offFrom = vp.from - from, offTo = vp.to - to;
					if ((offFrom == 0 || offFrom == 1 || from == 0) && (offTo == 0 || offTo == -1 || to == view.state.doc.length)) {
						head = 0;
						anchor = view.state.doc.length;
					}
				}
				if (view.inputState.composing > -1 && curSel.ranges.length > 1) this.newSel = curSel.replaceRange(EditorSelection.range(anchor, head));
				else if (view.lineWrapping && anchor == head && !(curSel.main.empty && curSel.main.head == head) && view.inputState.lastTouchTime > Date.now() - 100) {
					let before = view.coordsAtPos(head, -1), assoc = 0;
					if (before) assoc = view.inputState.lastTouchY <= before.bottom ? -1 : 1;
					this.newSel = EditorSelection.create([EditorSelection.cursor(head, assoc)]);
				} else this.newSel = EditorSelection.single(anchor, head);
			}
		}
	};
	function domBoundsFor(docTile, from, to) {
		let before = null, after = null;
		let scan = (tile, off) => {
			for (let i = 0; i < tile.children.length && !after; i++) {
				let next = tile.children[i], end = off + next.length;
				if (next.dom.parentNode == tile.dom) {
					if (end < from) before = next;
					else if (off > to) after = next;
					else if (off < from || end > to) scan(next, off);
				}
				off = end + next.breakAfter;
			}
		};
		scan(docTile, 0);
		return {
			from: before ? before.posAtEnd + before.breakAfter : 0,
			to: after ? after.posAtStart : docTile.length,
			startDOM: before ? before.dom : null,
			endDOM: after ? after.dom : null
		};
	}
	function applyDOMChange(view, domChange) {
		let change;
		let { newSel } = domChange, { state } = view, sel = state.selection.main;
		let lastKey = view.inputState.lastKeyTime > Date.now() - 100 ? view.inputState.lastKeyCode : -1;
		if (domChange.bounds) {
			let { from, to } = domChange.bounds;
			let preferredPos = sel.from, preferredSide = null;
			if (lastKey === 8 || browser.android && domChange.text.length < to - from) {
				preferredPos = sel.to;
				preferredSide = "end";
			}
			let cmp = state.doc.sliceString(from, to, LineBreakPlaceholder), selEnd, diff;
			if (!sel.empty && sel.from >= from && sel.to <= to && (domChange.typeOver || cmp != domChange.text) && cmp.slice(0, sel.from - from) == domChange.text.slice(0, sel.from - from) && cmp.slice(sel.to - from) == domChange.text.slice(selEnd = domChange.text.length - (cmp.length - (sel.to - from)))) change = {
				from: sel.from,
				to: sel.to,
				insert: Text.of(domChange.text.slice(sel.from - from, selEnd).split(LineBreakPlaceholder))
			};
			else if (diff = findDiff(cmp, domChange.text, preferredPos - from, preferredSide)) {
				if (browser.chrome && lastKey == 13 && diff.toB == diff.from + 2 && domChange.text.slice(diff.from, diff.toB) == "￿￿") diff.toB--;
				change = {
					from: from + diff.from,
					to: from + diff.toA,
					insert: Text.of(domChange.text.slice(diff.from, diff.toB).split(LineBreakPlaceholder))
				};
			}
		} else if (newSel && (!view.hasFocus && state.facet(editable) || sameSelPos(newSel, sel))) newSel = null;
		if (!change && !newSel) return false;
		if ((browser.mac || browser.android) && change && change.from == change.to && change.from == sel.head - 1 && /^\. ?$/.test(change.insert.toString()) && view.contentDOM.getAttribute("autocorrect") == "off") {
			if (newSel && change.insert.length == 2) newSel = EditorSelection.single(newSel.main.anchor - 1, newSel.main.head - 1);
			change = {
				from: change.from,
				to: change.to,
				insert: Text.of([change.insert.toString().replace(".", " ")])
			};
		} else if (state.doc.lineAt(sel.from).to < sel.to && view.docView.lineHasWidget(sel.to) && view.inputState.insertingTextAt > Date.now() - 50) change = {
			from: sel.from,
			to: sel.to,
			insert: state.toText(view.inputState.insertingText)
		};
		else if (browser.chrome && change && change.from == change.to && change.from == sel.head && change.insert.toString() == "\n " && view.lineWrapping) {
			if (newSel) newSel = EditorSelection.single(newSel.main.anchor - 1, newSel.main.head - 1);
			change = {
				from: sel.from,
				to: sel.to,
				insert: Text.of([" "])
			};
		}
		if (change) return applyDOMChangeInner(view, change, newSel, lastKey);
		else if (newSel && !sameSelPos(newSel, sel)) {
			let scrollIntoView = false, userEvent = "select";
			if (view.inputState.lastSelectionTime > Date.now() - 50) {
				if (view.inputState.lastSelectionOrigin == "select") scrollIntoView = true;
				userEvent = view.inputState.lastSelectionOrigin;
				if (userEvent == "select.pointer") newSel = skipAtomsForSelection(state.facet(atomicRanges).map((f) => f(view)), newSel);
			}
			view.dispatch({
				selection: newSel,
				scrollIntoView,
				userEvent
			});
			return true;
		} else return false;
	}
	function applyDOMChangeInner(view, change, newSel, lastKey = -1) {
		if (browser.ios && view.inputState.flushIOSKey(change)) return true;
		let sel = view.state.selection.main;
		if (browser.android && (change.to == sel.to && (change.from == sel.from || change.from == sel.from - 1 && view.state.sliceDoc(change.from, sel.from) == " ") && change.insert.length == 1 && change.insert.lines == 2 && dispatchKey(view.contentDOM, "Enter", 13) || (change.from == sel.from - 1 && change.to == sel.to && change.insert.length == 0 || lastKey == 8 && change.insert.length < change.to - change.from && change.to > sel.head) && dispatchKey(view.contentDOM, "Backspace", 8) || change.from == sel.from && change.to == sel.to + 1 && change.insert.length == 0 && dispatchKey(view.contentDOM, "Delete", 46))) return true;
		let text = change.insert.toString();
		if (view.inputState.composing >= 0) view.inputState.composing++;
		let defaultTr;
		let defaultInsert = () => defaultTr || (defaultTr = applyDefaultInsert(view, change, newSel));
		if (!view.state.facet(inputHandler).some((h) => h(view, change.from, change.to, text, defaultInsert))) view.dispatch(defaultInsert());
		return true;
	}
	function applyDefaultInsert(view, change, newSel) {
		let tr, startState = view.state, sel = startState.selection.main, inAtomic = -1;
		if (change.from == change.to && change.from < sel.from || change.from > sel.to) {
			let side = change.from < sel.from ? -1 : 1, pos = side < 0 ? sel.from : sel.to;
			let moved = skipAtomicRanges(startState.facet(atomicRanges).map((f) => f(view)), pos, side);
			if (change.from == moved) inAtomic = moved;
		}
		if (inAtomic > -1) tr = {
			changes: change,
			selection: EditorSelection.cursor(change.from + change.insert.length, -1)
		};
		else if (change.from >= sel.from && change.to <= sel.to && change.to - change.from >= (sel.to - sel.from) / 3 && (!newSel || newSel.main.empty && newSel.main.from == change.from + change.insert.length) && view.inputState.composing < 0) {
			let before = sel.from < change.from ? startState.sliceDoc(sel.from, change.from) : "";
			let after = sel.to > change.to ? startState.sliceDoc(change.to, sel.to) : "";
			tr = startState.replaceSelection(view.state.toText(before + change.insert.sliceString(0, void 0, view.state.lineBreak) + after));
		} else {
			let changes = startState.changes(change);
			let mainSel = newSel && newSel.main.to <= changes.newLength ? newSel.main : void 0;
			if (startState.selection.ranges.length > 1 && (view.inputState.composing >= 0 || view.inputState.compositionPendingChange) && change.to <= sel.to + 10 && change.to >= sel.to - 10) {
				let replaced = view.state.sliceDoc(change.from, change.to);
				let compositionRange, composition = newSel && findCompositionNode(view, newSel.main.head);
				if (composition) {
					let dLen = change.insert.length - (change.to - change.from);
					compositionRange = {
						from: composition.from,
						to: composition.to - dLen
					};
				} else compositionRange = view.state.doc.lineAt(sel.head);
				let offset = sel.to - change.to;
				tr = startState.changeByRange((range) => {
					if (range.from == sel.from && range.to == sel.to) return {
						changes,
						range: mainSel || range.map(changes)
					};
					let to = range.to - offset, from = to - replaced.length;
					if (view.state.sliceDoc(from, to) != replaced || to >= compositionRange.from && from <= compositionRange.to) return { range };
					let rangeChanges = startState.changes({
						from,
						to,
						insert: change.insert
					}), selOff = range.to - sel.to;
					return {
						changes: rangeChanges,
						range: !mainSel ? range.map(rangeChanges) : EditorSelection.range(Math.max(0, mainSel.anchor + selOff), Math.max(0, mainSel.head + selOff))
					};
				});
			} else tr = {
				changes,
				selection: mainSel && startState.selection.replaceRange(mainSel)
			};
		}
		let userEvent = "input.type";
		if (view.composing || view.inputState.compositionPendingChange && view.inputState.compositionEndedAt > Date.now() - 50) {
			view.inputState.compositionPendingChange = false;
			userEvent += ".compose";
			if (view.inputState.compositionFirstChange) {
				userEvent += ".start";
				view.inputState.compositionFirstChange = false;
			}
		}
		return startState.update(tr, {
			userEvent,
			scrollIntoView: true
		});
	}
	function findDiff(a, b, preferredPos, preferredSide) {
		let minLen = Math.min(a.length, b.length);
		let from = 0;
		while (from < minLen && a.charCodeAt(from) == b.charCodeAt(from)) from++;
		if (from == minLen && a.length == b.length) return null;
		let toA = a.length, toB = b.length;
		while (toA > 0 && toB > 0 && a.charCodeAt(toA - 1) == b.charCodeAt(toB - 1)) {
			toA--;
			toB--;
		}
		if (preferredSide == "end") {
			let adjust = Math.max(0, from - Math.min(toA, toB));
			preferredPos -= toA + adjust - from;
		}
		if (toA < from && a.length < b.length) {
			let move = preferredPos <= from && preferredPos >= toA ? from - preferredPos : 0;
			from -= move;
			toB = from + (toB - toA);
			toA = from;
		} else if (toB < from) {
			let move = preferredPos <= from && preferredPos >= toB ? from - preferredPos : 0;
			from -= move;
			toA = from + (toA - toB);
			toB = from;
		}
		return {
			from,
			toA,
			toB
		};
	}
	function selectionPoints(view) {
		let result = [];
		if (view.root.activeElement != view.contentDOM) return result;
		let { anchorNode, anchorOffset, focusNode, focusOffset } = view.observer.selectionRange;
		if (anchorNode) {
			result.push(new DOMPoint(anchorNode, anchorOffset));
			if (focusNode != anchorNode || focusOffset != anchorOffset) result.push(new DOMPoint(focusNode, focusOffset));
		}
		return result;
	}
	function selectionFromPoints(points, base) {
		if (points.length == 0) return null;
		let anchor = points[0].pos, head = points.length == 2 ? points[1].pos : anchor;
		return anchor < 0 || head < 0 ? null : anchor == head ? EditorSelection.create([EditorSelection.cursor(head + base, -1)]) : EditorSelection.single(anchor + base, head + base);
	}
	function sameSelPos(selection, range) {
		return range.head == selection.main.head && range.anchor == selection.main.anchor;
	}
	var InputState = class {
		setSelectionOrigin(origin) {
			this.lastSelectionOrigin = origin;
			this.lastSelectionTime = Date.now();
		}
		constructor(view) {
			this.view = view;
			this.lastKeyCode = 0;
			this.lastKeyTime = 0;
			this.touchActive = false;
			this.lastTouchTime = 0;
			this.lastTouchX = 0;
			this.lastTouchY = 0;
			this.lastFocusTime = 0;
			this.lastScrollTop = 0;
			this.lastScrollLeft = 0;
			this.lastWheelEvent = 0;
			this.pendingIOSKey = void 0;
			this.lastIOSMomentumScroll = 0;
			this.tabFocusMode = -1;
			this.lastSelectionOrigin = null;
			this.lastSelectionTime = 0;
			this.lastContextMenu = 0;
			this.scrollHandlers = [];
			this.handlers = Object.create(null);
			this.composing = -1;
			this.compositionFirstChange = null;
			this.compositionEndedAt = 0;
			this.compositionPendingKey = false;
			this.compositionPendingChange = false;
			this.insertingText = "";
			this.insertingTextAt = 0;
			this.mouseSelection = null;
			this.draggedContent = null;
			this.androidSelection = -1;
			this.androidSelectionNeedsFlush = false;
			this.contentOffset = null;
			this.handleEvent = this.handleEvent.bind(this);
			this.notifiedFocused = view.hasFocus;
			if (browser.safari) view.contentDOM.addEventListener("input", () => null);
			if (browser.gecko) firefoxCopyCutHack(view.contentDOM.ownerDocument);
		}
		handleEvent(event) {
			if (!eventBelongsToEditor(this.view, event) || this.ignoreDuringComposition(event)) return;
			if (event.type == "keydown" && this.keydown(event)) return;
			if (this.view.updateState != 0) Promise.resolve().then(() => this.runHandlers(event.type, event));
			else this.runHandlers(event.type, event);
		}
		runHandlers(type, event) {
			let handlers = this.handlers[type];
			if (handlers) {
				for (let observer of handlers.observers) observer(this.view, event);
				for (let handler of handlers.handlers) {
					if (event.defaultPrevented) break;
					if (handler(this.view, event)) {
						event.preventDefault();
						break;
					}
				}
			}
		}
		ensureHandlers(plugins) {
			let handlers = computeHandlers(plugins), prev = this.handlers, dom = this.view.contentDOM;
			for (let type in handlers) if (type != "scroll") {
				let passive = !handlers[type].handlers.length;
				let exists = prev[type];
				if (exists && passive != !exists.handlers.length) {
					dom.removeEventListener(type, this.handleEvent);
					exists = null;
				}
				if (!exists) dom.addEventListener(type, this.handleEvent, { passive });
			}
			for (let type in prev) if (type != "scroll" && !handlers[type]) dom.removeEventListener(type, this.handleEvent);
			this.handlers = handlers;
		}
		keydown(event) {
			this.lastKeyCode = event.keyCode;
			this.lastKeyTime = Date.now();
			if (this.composing >= 0 && event.isComposing === false) compositionEnd(this.view);
			if (event.keyCode == 9 && this.tabFocusMode > -1 && (!this.tabFocusMode || Date.now() <= this.tabFocusMode)) return true;
			if (this.tabFocusMode > 0 && event.keyCode != 27 && modifierCodes.indexOf(event.keyCode) < 0) this.tabFocusMode = -1;
			if (browser.android && browser.chrome && !event.synthetic && (event.keyCode == 13 || event.keyCode == 8)) {
				this.view.observer.delayAndroidKey(event.key, event.keyCode);
				return true;
			}
			if (browser.ios && !event.synthetic && !event.altKey && !event.metaKey && (PendingKeys.some((key) => key.keyCode == event.keyCode) && !event.ctrlKey || EmacsyPendingKeys.indexOf(event.key) > -1 && event.ctrlKey)) {
				let mods = {
					ctrlKey: event.ctrlKey,
					altKey: event.altKey,
					metaKey: event.metaKey,
					shiftKey: event.shiftKey
				};
				if (mods.shiftKey && browser.ios && !/^(off|none)$/.test(this.view.contentDOM.autocapitalize) && iosVirtualKeyboardOpen(this.view.win)) mods.shiftKey = false;
				let pending = this.pendingIOSKey = {
					key: event.key,
					keyCode: event.keyCode,
					mods
				};
				setTimeout(() => {
					if (this.pendingIOSKey == pending) this.flushIOSKey();
				}, 50);
				return true;
			}
			if (event.keyCode != 229) this.view.observer.forceFlush();
			return false;
		}
		flushIOSKey(change) {
			let key = this.pendingIOSKey;
			if (!key || this.view.observer.pendingRecords().length) return false;
			if (key.key == "Enter" && change && change.from < change.to && /^\S+$/.test(change.insert.toString())) return false;
			this.pendingIOSKey = void 0;
			return dispatchKey(this.view.contentDOM, key.key, key.keyCode, key.mods);
		}
		offsetContentBy(offset, scroller) {
			if (this.contentOffset) this.contentOffset.offset += offset;
			else this.contentOffset = {
				offset,
				scroller,
				timeout: 0
			};
			this.view.scrollDOM.style.setProperty("--scroll-offset", -offset + "px");
			this.scheduleContentOffsetClear();
		}
		scheduleContentOffsetClear() {
			if (this.contentOffset) {
				this.view.win.clearTimeout(this.contentOffset.timeout);
				this.contentOffset.timeout = this.view.win.setTimeout(() => this.clearContentOffset(), 300);
			}
		}
		clearContentOffset() {
			let offset = this.contentOffset;
			if (offset) {
				this.contentOffset = null;
				this.view.win.clearTimeout(offset.timeout);
				this.view.scrollDOM.style.removeProperty("--scroll-offset");
				if (offset.scroller) offset.scroller.scrollTop += offset.offset;
				else this.view.win.scrollBy(0, offset.offset);
			}
		}
		ignoreDuringComposition(event) {
			if (!/^key/.test(event.type) || event.synthetic) return false;
			if (this.composing > 0) return true;
			if (browser.safari && !browser.ios && this.compositionPendingKey && Date.now() - this.compositionEndedAt < 100) {
				this.compositionPendingKey = false;
				return true;
			}
			return false;
		}
		startMouseSelection(mouseSelection) {
			if (this.mouseSelection) this.mouseSelection.destroy();
			this.mouseSelection = mouseSelection;
		}
		update(update) {
			this.view.observer.update(update);
			if (this.mouseSelection) this.mouseSelection.update(update);
			if (this.draggedContent && update.docChanged) this.draggedContent = this.draggedContent.map(update.changes);
			if (update.transactions.length) this.lastKeyCode = this.lastSelectionTime = 0;
		}
		destroy() {
			if (this.mouseSelection) this.mouseSelection.destroy();
			if (this.contentOffset) this.view.win.clearTimeout(this.contentOffset.timeout);
		}
		scheduleAndroidSelectionEnd() {
			this.view.win.clearTimeout(this.androidSelection);
			this.androidSelection = this.view.win.setTimeout(() => this.endAndroidSelection(), 1e3);
		}
		endAndroidSelection() {
			if (this.androidSelection > -1) {
				this.view.win.clearTimeout(this.androidSelection);
				this.androidSelection = -1;
				if (this.androidSelectionNeedsFlush) {
					this.androidSelectionNeedsFlush = false;
					this.view.docView.updateSelection(true);
				}
			}
		}
	};
	function iosVirtualKeyboardOpen(win) {
		if (!win.visualViewport) return false;
		return win.visualViewport.height * win.visualViewport.scale / win.document.documentElement.clientHeight < .85;
	}
	function bindHandler(plugin, handler) {
		return (view, event) => {
			try {
				return handler.call(plugin, event, view);
			} catch (e) {
				logException(view.state, e);
			}
		};
	}
	function computeHandlers(plugins) {
		let result = Object.create(null);
		function record(type) {
			return result[type] || (result[type] = {
				observers: [],
				handlers: []
			});
		}
		for (let plugin of plugins) {
			let spec = plugin.spec, handlers = spec && spec.plugin.domEventHandlers, observers = spec && spec.plugin.domEventObservers;
			if (handlers) for (let type in handlers) {
				let f = handlers[type];
				if (f) record(type).handlers.push(bindHandler(plugin.value, f));
			}
			if (observers) for (let type in observers) {
				let f = observers[type];
				if (f) record(type).observers.push(bindHandler(plugin.value, f));
			}
		}
		for (let type in handlers) record(type).handlers.push(handlers[type]);
		for (let type in observers) record(type).observers.push(observers[type]);
		return result;
	}
	const PendingKeys = [
		{
			key: "Backspace",
			keyCode: 8,
			inputType: "deleteContentBackward"
		},
		{
			key: "Enter",
			keyCode: 13,
			inputType: "insertParagraph"
		},
		{
			key: "Enter",
			keyCode: 13,
			inputType: "insertLineBreak"
		},
		{
			key: "Delete",
			keyCode: 46,
			inputType: "deleteContentForward"
		}
	];
	const EmacsyPendingKeys = "dthko";
	const modifierCodes = [
		16,
		17,
		18,
		20,
		91,
		92,
		224,
		225
	];
	const dragScrollMargin = 6;
	function dragScrollSpeed(dist) {
		return Math.max(0, dist) * .7 + 8;
	}
	function dist(a, b) {
		return Math.max(Math.abs(a.clientX - b.clientX), Math.abs(a.clientY - b.clientY));
	}
	var MouseSelection = class {
		constructor(view, startEvent, style, mustSelect) {
			this.view = view;
			this.startEvent = startEvent;
			this.style = style;
			this.mustSelect = mustSelect;
			this.scrollSpeed = {
				x: 0,
				y: 0
			};
			this.scrolling = -1;
			this.lastEvent = startEvent;
			this.scrollParents = scrollableParents(view.contentDOM);
			this.atoms = view.state.facet(atomicRanges).map((f) => f(view));
			let doc = view.contentDOM.ownerDocument;
			doc.addEventListener("mousemove", this.move = this.move.bind(this));
			doc.addEventListener("mouseup", this.up = this.up.bind(this));
			this.extend = startEvent.shiftKey;
			this.multiple = view.state.facet(EditorState.allowMultipleSelections) && addsSelectionRange(view, startEvent);
			this.dragging = isInPrimarySelection(view, startEvent) && getClickType(startEvent) == 1 ? null : false;
		}
		start(event) {
			if (this.dragging === false) this.select(event);
		}
		move(event) {
			if (event.buttons == 0) return this.destroy();
			if (this.dragging || this.dragging == null && dist(this.startEvent, event) < 10) return;
			this.select(this.lastEvent = event);
			let sx = 0, sy = 0;
			let left = 0, top = 0, right = this.view.win.innerWidth, bottom = this.view.win.innerHeight;
			if (this.scrollParents.x) ({left, right} = this.scrollParents.x.getBoundingClientRect());
			if (this.scrollParents.y) ({top, bottom} = this.scrollParents.y.getBoundingClientRect());
			let scrollRect = clipMargins({
				left,
				right,
				top,
				bottom
			}, getCoveredMargins(this.view));
			if (event.clientX <= scrollRect.left + dragScrollMargin) sx = -dragScrollSpeed(scrollRect.left - event.clientX);
			else if (event.clientX >= scrollRect.right - dragScrollMargin) sx = dragScrollSpeed(event.clientX - scrollRect.right);
			if (event.clientY <= scrollRect.top + dragScrollMargin) sy = -dragScrollSpeed(scrollRect.top - event.clientY);
			else if (event.clientY >= scrollRect.bottom - dragScrollMargin) sy = dragScrollSpeed(event.clientY - scrollRect.bottom);
			this.setScrollSpeed(sx, sy);
		}
		up(event) {
			if (this.dragging == null) this.select(this.lastEvent);
			if (!this.dragging) event.preventDefault();
			this.destroy();
		}
		destroy() {
			this.setScrollSpeed(0, 0);
			let doc = this.view.contentDOM.ownerDocument;
			doc.removeEventListener("mousemove", this.move);
			doc.removeEventListener("mouseup", this.up);
			this.view.inputState.mouseSelection = this.view.inputState.draggedContent = null;
		}
		setScrollSpeed(sx, sy) {
			this.scrollSpeed = {
				x: sx,
				y: sy
			};
			if (sx || sy) {
				if (this.scrolling < 0) this.scrolling = setInterval(() => this.scroll(), 50);
			} else if (this.scrolling > -1) {
				clearInterval(this.scrolling);
				this.scrolling = -1;
			}
		}
		scroll() {
			let { x, y } = this.scrollSpeed;
			if (x && this.scrollParents.x) {
				this.scrollParents.x.scrollLeft += x;
				x = 0;
			}
			if (y && this.scrollParents.y) {
				this.scrollParents.y.scrollTop += y;
				y = 0;
			}
			if (x || y) this.view.win.scrollBy(x, y);
			if (this.dragging === false) this.select(this.lastEvent);
		}
		select(event) {
			let { view } = this, selection = skipAtomsForSelection(this.atoms, this.style.get(event, this.extend, this.multiple));
			if (this.mustSelect || !selection.eq(view.state.selection, this.dragging === false)) this.view.dispatch({
				selection,
				userEvent: "select.pointer"
			});
			this.mustSelect = false;
		}
		update(update) {
			if (update.transactions.some((tr) => tr.isUserEvent("input.type"))) this.destroy();
			else if (this.style.update(update)) setTimeout(() => this.select(this.lastEvent), 20);
		}
	};
	function addsSelectionRange(view, event) {
		let facet = view.state.facet(clickAddsSelectionRange);
		return facet.length ? facet[0](event) : browser.mac ? event.metaKey : event.ctrlKey;
	}
	function dragMovesSelection(view, event) {
		let facet = view.state.facet(dragMovesSelection$1);
		return facet.length ? facet[0](event) : browser.mac ? !event.altKey : !event.ctrlKey;
	}
	function isInPrimarySelection(view, event) {
		let { main } = view.state.selection;
		if (main.empty) return false;
		let sel = getSelection(view.root);
		if (!sel || sel.rangeCount == 0) return true;
		let rects = sel.getRangeAt(0).getClientRects();
		for (let i = 0; i < rects.length; i++) {
			let rect = rects[i];
			if (rect.left <= event.clientX && rect.right >= event.clientX && rect.top <= event.clientY && rect.bottom >= event.clientY) return true;
		}
		return false;
	}
	function eventBelongsToEditor(view, event) {
		if (!event.bubbles) return true;
		if (event.defaultPrevented) return false;
		for (let node = event.target, tile; node != view.contentDOM; node = node.parentNode) if (!node || node.nodeType == 11 || (tile = Tile.get(node)) && tile.isWidget() && !tile.isHidden && tile.widget.ignoreEvent(event)) return false;
		return true;
	}
	const handlers = /*@__PURE__*/ Object.create(null);
	const observers = /*@__PURE__*/ Object.create(null);
	const brokenClipboardAPI = browser.ie && browser.ie_version < 15 || browser.ios && browser.webkit_version < 604;
	function capturePaste(view) {
		let parent = view.dom.parentNode;
		if (!parent) return;
		let target = parent.appendChild(document.createElement("textarea"));
		target.style.cssText = "position: fixed; left: -10000px; top: 10px";
		target.focus();
		setTimeout(() => {
			view.focus();
			target.remove();
			doPaste(view, target.value);
		}, 50);
	}
	function textFilter(state, facet, text) {
		for (let filter of state.facet(facet)) text = filter(text, state);
		return text;
	}
	function doPaste(view, input) {
		input = textFilter(view.state, clipboardInputFilter, input);
		let { state } = view, changes, i = 1, text = state.toText(input);
		let byLine = text.lines == state.selection.ranges.length;
		if (lastLinewiseCopy != null && state.selection.ranges.every((r) => r.empty) && lastLinewiseCopy == text.toString()) {
			let lastLine = -1;
			changes = state.changeByRange((range) => {
				let line = state.doc.lineAt(range.from);
				if (line.from == lastLine) return { range };
				lastLine = line.from;
				let insert = state.toText((byLine ? text.line(i++).text : input) + state.lineBreak);
				return {
					changes: {
						from: line.from,
						insert
					},
					range: EditorSelection.cursor(range.from + insert.length, -1)
				};
			});
		} else if (byLine) changes = state.changeByRange((range) => {
			let line = text.line(i++);
			return {
				changes: {
					from: range.from,
					to: range.to,
					insert: line.text
				},
				range: EditorSelection.cursor(range.from + line.length, -1)
			};
		});
		else changes = state.replaceSelection(text);
		view.dispatch(changes, {
			userEvent: "input.paste",
			scrollIntoView: true
		});
	}
	observers.scroll = (view) => {
		let iState = view.inputState;
		iState.lastScrollTop = view.scrollDOM.scrollTop;
		iState.lastScrollLeft = view.scrollDOM.scrollLeft;
		if (browser.ios) {
			if (!iState.touchActive) iState.lastIOSMomentumScroll = Date.now();
			view.inputState.scheduleContentOffsetClear();
		}
	};
	observers.wheel = observers.mousewheel = (view) => {
		view.inputState.lastWheelEvent = Date.now();
	};
	handlers.keydown = (view, event) => {
		view.inputState.setSelectionOrigin("select");
		if (event.keyCode == 27 && view.inputState.tabFocusMode != 0) view.inputState.tabFocusMode = Date.now() + 2e3;
		return false;
	};
	observers.touchstart = (view, e) => {
		let iState = view.inputState, touch = e.targetTouches[0];
		iState.touchActive = true;
		iState.lastTouchTime = Date.now();
		if (touch) {
			iState.lastTouchX = touch.clientX;
			iState.lastTouchY = touch.clientY;
		}
		iState.setSelectionOrigin("select.pointer");
	};
	observers.touchmove = (view) => {
		view.inputState.setSelectionOrigin("select.pointer");
	};
	observers.touchend = observers.touchcancel = (view, e) => {
		view.inputState.touchActive = false;
	};
	handlers.mousedown = (view, event) => {
		view.observer.flush();
		if (view.inputState.lastTouchTime > Date.now() - 2e3) return false;
		let style = null;
		for (let makeStyle of view.state.facet(mouseSelectionStyle)) {
			style = makeStyle(view, event);
			if (style) break;
		}
		if (!style && event.button == 0) style = basicMouseSelection(view, event);
		if (style) {
			let mustFocus = !view.hasFocus;
			view.inputState.startMouseSelection(new MouseSelection(view, event, style, mustFocus));
			if (mustFocus) view.observer.ignore(() => {
				focusPreventScroll(view.contentDOM);
				let active = view.root.activeElement;
				if (active && !active.contains(view.contentDOM)) active.blur();
			});
			let mouseSel = view.inputState.mouseSelection;
			if (mouseSel) {
				mouseSel.start(event);
				return mouseSel.dragging === false;
			}
		} else view.inputState.setSelectionOrigin("select.pointer");
		return false;
	};
	function rangeForClick(view, pos, bias, type) {
		if (type == 1) return EditorSelection.cursor(pos, bias);
		else if (type == 2) return groupAt(view.state, pos, bias);
		else {
			let visual = view.docView.lineAt(pos, bias), line = view.state.doc.lineAt(visual ? visual.posAtEnd : pos);
			let from = visual ? visual.posAtStart : line.from, to = visual ? visual.posAtEnd : line.to;
			if (to < view.state.doc.length && to == line.to) to++;
			return EditorSelection.undirectionalRange(from, to);
		}
	}
	const BadMouseDetail = browser.ie && browser.ie_version <= 11;
	let lastMouseDown = null;
	let lastMouseDownCount = 0;
	let lastMouseDownTime = 0;
	function getClickType(event) {
		if (!BadMouseDetail) return event.detail;
		let last = lastMouseDown, lastTime = lastMouseDownTime;
		lastMouseDown = event;
		lastMouseDownTime = Date.now();
		return lastMouseDownCount = !last || lastTime > Date.now() - 400 && Math.abs(last.clientX - event.clientX) < 2 && Math.abs(last.clientY - event.clientY) < 2 ? (lastMouseDownCount + 1) % 3 : 1;
	}
	function basicMouseSelection(view, event) {
		let start = view.posAndSideAtCoords({
			x: event.clientX,
			y: event.clientY
		}, false), type = getClickType(event);
		let startSel = view.state.selection;
		return {
			update(update) {
				if (update.docChanged) {
					start.pos = update.changes.mapPos(start.pos);
					startSel = startSel.map(update.changes);
				}
			},
			get(event, extend, multiple) {
				let cur = view.posAndSideAtCoords({
					x: event.clientX,
					y: event.clientY
				}, false), removed;
				let range = rangeForClick(view, cur.pos, cur.assoc, type);
				if (start.pos != cur.pos && !extend) {
					let startRange = rangeForClick(view, start.pos, start.assoc, type);
					let from = Math.min(startRange.from, range.from), to = Math.max(startRange.to, range.to);
					range = from < range.from ? EditorSelection.range(from, to, range.assoc) : EditorSelection.range(to, from, range.assoc);
				}
				if (extend) return startSel.replaceRange(startSel.main.extend(range.from, range.to, range.assoc));
				else if (multiple && type == 1 && startSel.ranges.length > 1 && (removed = removeRangeAround(startSel, cur.pos))) return removed;
				else if (multiple) return startSel.addRange(range);
				else return EditorSelection.create([range]);
			}
		};
	}
	function removeRangeAround(sel, pos) {
		for (let i = 0; i < sel.ranges.length; i++) {
			let { from, to } = sel.ranges[i];
			if (from <= pos && to >= pos) return EditorSelection.create(sel.ranges.slice(0, i).concat(sel.ranges.slice(i + 1)), sel.mainIndex == i ? 0 : sel.mainIndex - (sel.mainIndex > i ? 1 : 0));
		}
		return null;
	}
	handlers.dragstart = (view, event) => {
		let { selection: { main: range } } = view.state;
		if (event.target.draggable) {
			let tile = view.docView.tile.nearest(event.target);
			if (tile && tile.isWidget()) {
				let from = tile.posAtStart, to = from + tile.length;
				if (from >= range.to || to <= range.from) range = EditorSelection.undirectionalRange(from, to);
			}
		}
		let { inputState } = view;
		if (inputState.mouseSelection) inputState.mouseSelection.dragging = true;
		inputState.draggedContent = range;
		if (event.dataTransfer) {
			event.dataTransfer.setData("Text", textFilter(view.state, clipboardOutputFilter, view.state.sliceDoc(range.from, range.to)));
			event.dataTransfer.effectAllowed = "copyMove";
		}
		return false;
	};
	handlers.dragend = (view) => {
		view.inputState.draggedContent = null;
		return false;
	};
	function dropText(view, event, text, direct) {
		text = textFilter(view.state, clipboardInputFilter, text);
		if (!text) return;
		let dropPos = view.posAtCoords({
			x: event.clientX,
			y: event.clientY
		}, false);
		let { draggedContent } = view.inputState;
		let del = direct && draggedContent && dragMovesSelection(view, event) ? {
			from: draggedContent.from,
			to: draggedContent.to
		} : null;
		let ins = {
			from: dropPos,
			insert: text
		};
		let changes = view.state.changes(del ? [del, ins] : ins);
		view.focus();
		view.dispatch({
			changes,
			selection: {
				anchor: changes.mapPos(dropPos, -1),
				head: changes.mapPos(dropPos, 1)
			},
			userEvent: del ? "move.drop" : "input.drop"
		});
		view.inputState.draggedContent = null;
	}
	handlers.drop = (view, event) => {
		if (!event.dataTransfer) return false;
		if (view.state.readOnly) return true;
		let files = event.dataTransfer.files;
		if (files && files.length) {
			let text = Array(files.length), read = 0;
			let finishFile = () => {
				if (++read == files.length) dropText(view, event, text.filter((s) => s != null).join(view.state.lineBreak), false);
			};
			for (let i = 0; i < files.length; i++) {
				let reader = new FileReader();
				reader.onerror = finishFile;
				reader.onload = () => {
					if (!/[\x00-\x08\x0e-\x1f]{2}/.test(reader.result)) text[i] = reader.result;
					finishFile();
				};
				reader.readAsText(files[i]);
			}
			return true;
		} else {
			let text = event.dataTransfer.getData("Text");
			if (text) {
				dropText(view, event, text, true);
				return true;
			}
		}
		return false;
	};
	handlers.paste = (view, event) => {
		if (view.state.readOnly) return true;
		view.observer.flush();
		let data = brokenClipboardAPI ? null : event.clipboardData;
		if (data) {
			doPaste(view, data.getData("text/plain") || data.getData("text/uri-list"));
			return true;
		} else {
			capturePaste(view);
			return false;
		}
	};
	function captureCopy(view, text) {
		let parent = view.dom.parentNode;
		if (!parent) return;
		let target = parent.appendChild(document.createElement("textarea"));
		target.style.cssText = "position: fixed; left: -10000px; top: 10px";
		target.value = text;
		target.focus();
		target.selectionEnd = text.length;
		target.selectionStart = 0;
		setTimeout(() => {
			target.remove();
			view.focus();
		}, 50);
	}
	function copiedRange(state) {
		let content = [], ranges = [], linewise = false;
		for (let range of state.selection.ranges) if (!range.empty) {
			content.push(state.sliceDoc(range.from, range.to));
			ranges.push(range);
		}
		if (!content.length) {
			let upto = -1;
			for (let { from } of state.selection.ranges) {
				let line = state.doc.lineAt(from);
				if (line.number > upto) {
					content.push(line.text);
					ranges.push({
						from: line.from,
						to: Math.min(state.doc.length, line.to + 1)
					});
				}
				upto = line.number;
			}
			linewise = true;
		}
		return {
			text: textFilter(state, clipboardOutputFilter, content.join(state.lineBreak)),
			ranges,
			linewise
		};
	}
	let lastLinewiseCopy = null;
	handlers.copy = handlers.cut = (view, event) => {
		if (!hasSelection(view.contentDOM, view.observer.selectionRange)) return false;
		let { text, ranges, linewise } = copiedRange(view.state);
		if (!text && !linewise) return false;
		lastLinewiseCopy = linewise ? text : null;
		if (event.type == "cut" && !view.state.readOnly) view.dispatch({
			changes: ranges,
			scrollIntoView: true,
			userEvent: "delete.cut"
		});
		let data = brokenClipboardAPI ? null : event.clipboardData;
		if (data) {
			data.clearData();
			data.setData("text/plain", text);
			return true;
		} else {
			captureCopy(view, text);
			return false;
		}
	};
	const isFocusChange = /*@__PURE__*/ Annotation.define();
	function focusChangeTransaction(state, focus) {
		let effects = [];
		for (let getEffect of state.facet(focusChangeEffect)) {
			let effect = getEffect(state, focus);
			if (effect) effects.push(effect);
		}
		return effects.length ? state.update({
			effects,
			annotations: isFocusChange.of(true)
		}) : null;
	}
	function updateForFocusChange(view) {
		setTimeout(() => {
			let focus = view.hasFocus;
			if (focus != view.inputState.notifiedFocused) {
				let tr = focusChangeTransaction(view.state, focus);
				if (tr) view.dispatch(tr);
				else view.update([]);
			}
		}, 10);
	}
	observers.focus = (view) => {
		view.inputState.lastFocusTime = Date.now();
		if (!view.scrollDOM.scrollTop && (view.inputState.lastScrollTop || view.inputState.lastScrollLeft)) {
			view.scrollDOM.scrollTop = view.inputState.lastScrollTop;
			view.scrollDOM.scrollLeft = view.inputState.lastScrollLeft;
		}
		updateForFocusChange(view);
	};
	observers.blur = (view) => {
		view.observer.clearSelectionRange();
		updateForFocusChange(view);
	};
	observers.compositionstart = observers.compositionupdate = (view, event) => {
		if (view.observer.editContext) return;
		if (view.inputState.compositionFirstChange == null) view.inputState.compositionFirstChange = true;
		if (view.inputState.composing < 0) {
			let { main } = view.state.selection;
			if (!main.empty && view.lineBlockAt(main.from).from != view.lineBlockAt(main.to).from && !view.state.readOnly) view.dispatch({
				changes: view.state.selection.ranges.filter((r) => !r.empty).map((r) => ({
					from: r.from,
					to: r.to
				})),
				userEvent: "input"
			});
			view.inputState.composing = 0;
		}
	};
	const compositionEnd = observers.compositionend = (view) => {
		if (view.observer.editContext) return;
		view.inputState.composing = -1;
		view.inputState.compositionEndedAt = Date.now();
		view.inputState.compositionPendingKey = true;
		view.inputState.compositionPendingChange = view.observer.pendingRecords().length > 0;
		view.inputState.compositionFirstChange = null;
		if (browser.chrome && browser.android) view.observer.flushSoon();
		else if (view.inputState.compositionPendingChange) Promise.resolve().then(() => view.observer.flush());
		else setTimeout(() => {
			if (view.inputState.composing < 0 && view.docView.hasComposition) view.update([]);
		}, 50);
	};
	observers.contextmenu = (view) => {
		view.inputState.endAndroidSelection();
		view.inputState.lastContextMenu = Date.now();
	};
	handlers.beforeinput = (view, event) => {
		var _a, _b;
		if (view.inputState.composing >= 0 && event.isComposing === false) compositionEnd(view);
		if (event.inputType == "insertText" || event.inputType == "insertCompositionText") {
			view.inputState.insertingText = event.data;
			view.inputState.insertingTextAt = Date.now();
		}
		if (event.inputType == "insertReplacementText" && view.observer.editContext) {
			let text = (_a = event.dataTransfer) === null || _a === void 0 ? void 0 : _a.getData("text/plain"), ranges = event.getTargetRanges();
			if (text && ranges.length) {
				let r = ranges[0];
				applyDOMChangeInner(view, {
					from: view.posAtDOM(r.startContainer, r.startOffset),
					to: view.posAtDOM(r.endContainer, r.endOffset),
					insert: view.state.toText(text)
				}, null);
				return true;
			}
		}
		let pending;
		if (browser.chrome && browser.android && (pending = PendingKeys.find((key) => key.inputType == event.inputType))) {
			view.observer.delayAndroidKey(pending.key, pending.keyCode);
			if (pending.key == "Backspace" || pending.key == "Delete") {
				let startViewHeight = ((_b = window.visualViewport) === null || _b === void 0 ? void 0 : _b.height) || 0;
				setTimeout(() => {
					var _a;
					if ((((_a = window.visualViewport) === null || _a === void 0 ? void 0 : _a.height) || 0) > startViewHeight + 10 && view.hasFocus) {
						view.contentDOM.blur();
						view.focus();
					}
				}, 100);
			}
		}
		if (browser.ios && event.inputType == "deleteContentForward") view.observer.flushSoon();
		if (browser.safari && event.inputType == "insertText" && view.inputState.composing >= 0) setTimeout(() => observers.compositionend(view, event), 20);
		return false;
	};
	const appliedFirefoxHack = /*@__PURE__*/ new Set();
	function firefoxCopyCutHack(doc) {
		if (!appliedFirefoxHack.has(doc)) {
			appliedFirefoxHack.add(doc);
			doc.addEventListener("copy", () => {});
			doc.addEventListener("cut", () => {});
		}
	}
	const wrappingWhiteSpace = [
		"pre-wrap",
		"normal",
		"pre-line",
		"break-spaces"
	];
	let heightChangeFlag = false;
	function clearHeightChangeFlag() {
		heightChangeFlag = false;
	}
	var HeightOracle = class {
		constructor(lineWrapping) {
			this.lineWrapping = lineWrapping;
			this.doc = Text.empty;
			this.heightSamples = {};
			this.lineHeight = 14;
			this.charWidth = 7;
			this.textHeight = 14;
			this.lineLength = 30;
		}
		heightForGap(from, to) {
			let lines = this.doc.lineAt(to).number - this.doc.lineAt(from).number + 1;
			if (this.lineWrapping) lines += Math.max(0, Math.ceil((to - from - lines * this.lineLength * .5) / this.lineLength));
			return this.lineHeight * lines;
		}
		heightForLine(length) {
			if (!this.lineWrapping) return this.lineHeight;
			return (1 + Math.max(0, Math.ceil((length - this.lineLength) / Math.max(1, this.lineLength - 5)))) * this.lineHeight;
		}
		setDoc(doc) {
			this.doc = doc;
			return this;
		}
		mustRefreshForWrapping(whiteSpace) {
			return wrappingWhiteSpace.indexOf(whiteSpace) > -1 != this.lineWrapping;
		}
		mustRefreshForHeights(lineHeights) {
			let newHeight = false;
			for (let i = 0; i < lineHeights.length; i++) {
				let h = lineHeights[i];
				if (h < 0) i++;
				else if (!this.heightSamples[Math.floor(h * 10)]) {
					newHeight = true;
					this.heightSamples[Math.floor(h * 10)] = true;
				}
			}
			return newHeight;
		}
		refresh(whiteSpace, lineHeight, charWidth, textHeight, lineLength, knownHeights) {
			let lineWrapping = wrappingWhiteSpace.indexOf(whiteSpace) > -1;
			let changed = Math.abs(lineHeight - this.lineHeight) > .3 || this.lineWrapping != lineWrapping;
			this.lineWrapping = lineWrapping;
			this.lineHeight = lineHeight;
			this.charWidth = charWidth;
			this.textHeight = textHeight;
			this.lineLength = lineLength;
			if (changed) {
				this.heightSamples = {};
				for (let i = 0; i < knownHeights.length; i++) {
					let h = knownHeights[i];
					if (h < 0) i++;
					else this.heightSamples[Math.floor(h * 10)] = true;
				}
			}
			return changed;
		}
	};
	var MeasuredHeights = class {
		constructor(from, heights, gaps) {
			this.from = from;
			this.heights = heights;
			this.gaps = gaps;
			this.index = 0;
		}
		get more() {
			return this.index < this.heights.length;
		}
		hasGap(from, to) {
			if (this.gaps) {
				for (let g of this.gaps) if (g.from < to && g.to > from) return true;
			}
			return false;
		}
	};
	/**
	Record used to represent information about a block-level element
	in the editor view.
	*/
	var BlockInfo = class BlockInfo {
		/**
		@internal
		*/
		constructor(from, length, top, height, _content) {
			this.from = from;
			this.length = length;
			this.top = top;
			this.height = height;
			this._content = _content;
		}
		/**
		The type of element this is. When querying lines, this may be
		an array of all the blocks that make up the line.
		*/
		get type() {
			return typeof this._content == "number" ? BlockType.Text : Array.isArray(this._content) ? this._content : this._content.type;
		}
		/**
		The end of the element as a document position.
		*/
		get to() {
			return this.from + this.length;
		}
		/**
		The bottom position of the element.
		*/
		get bottom() {
			return this.top + this.height;
		}
		/**
		If this is a widget block, this will return the widget
		associated with it.
		*/
		get widget() {
			return this._content instanceof PointDecoration ? this._content.widget : null;
		}
		/**
		If this is a textblock, this holds the number of line breaks
		that appear in widgets inside the block.
		*/
		get widgetLineBreaks() {
			return typeof this._content == "number" ? this._content : 0;
		}
		/**
		@internal
		*/
		join(other) {
			let content = (Array.isArray(this._content) ? this._content : [this]).concat(Array.isArray(other._content) ? other._content : [other]);
			return new BlockInfo(this.from, this.length + other.length, this.top, this.height + other.height, content);
		}
	};
	var QueryType = /*@__PURE__*/ (function(QueryType) {
		QueryType[QueryType["ByPos"] = 0] = "ByPos";
		QueryType[QueryType["ByHeight"] = 1] = "ByHeight";
		QueryType[QueryType["ByPosNoHeight"] = 2] = "ByPosNoHeight";
		return QueryType;
	})(QueryType || (QueryType = {}));
	const Epsilon = .001;
	var HeightMap = class HeightMap {
		constructor(length, height, flags = 2) {
			this.length = length;
			this.height = height;
			this.flags = flags;
		}
		get outdated() {
			return (this.flags & 2) > 0;
		}
		set outdated(value) {
			this.flags = (value ? 2 : 0) | this.flags & -3;
		}
		setHeight(height) {
			if (this.height != height) {
				if (Math.abs(this.height - height) > Epsilon) heightChangeFlag = true;
				this.height = height;
			}
		}
		replace(_from, _to, nodes) {
			return HeightMap.of(nodes);
		}
		decomposeLeft(_to, result) {
			result.push(this);
		}
		decomposeRight(_from, result) {
			result.push(this);
		}
		applyChanges(decorations, oldDoc, oracle, changes) {
			let me = this, doc = oracle.doc;
			for (let i = changes.length - 1; i >= 0; i--) {
				let { fromA, toA, fromB, toB } = changes[i];
				let start = me.lineAt(fromA, QueryType.ByPosNoHeight, oracle.setDoc(oldDoc), 0, 0);
				let end = start.to >= toA ? start : me.lineAt(toA, QueryType.ByPosNoHeight, oracle, 0, 0);
				toB += end.to - toA;
				toA = end.to;
				while (i > 0 && start.from <= changes[i - 1].toA) {
					fromA = changes[i - 1].fromA;
					fromB = changes[i - 1].fromB;
					i--;
					if (fromA < start.from) start = me.lineAt(fromA, QueryType.ByPosNoHeight, oracle, 0, 0);
				}
				fromB += start.from - fromA;
				fromA = start.from;
				let nodes = NodeBuilder.build(oracle.setDoc(doc), decorations, fromB, toB);
				me = replace(me, me.replace(fromA, toA, nodes));
			}
			return me.updateHeight(oracle, 0);
		}
		static empty() {
			return new HeightMapText(0, 0, 0);
		}
		static of(nodes) {
			if (nodes.length == 1) return nodes[0];
			let i = 0, j = nodes.length, before = 0, after = 0;
			for (;;) if (i == j) {
				if (before > after * 2) {
					let split = nodes[i - 1];
					if (split.break) nodes.splice(--i, 1, split.left, null, split.right);
					else nodes.splice(--i, 1, split.left, split.right);
					j += 1 + split.break;
					before -= split.size;
				} else if (after > before * 2) {
					let split = nodes[j];
					if (split.break) nodes.splice(j, 1, split.left, null, split.right);
					else nodes.splice(j, 1, split.left, split.right);
					j += 2 + split.break;
					after -= split.size;
				} else break;
			} else if (before < after) {
				let next = nodes[i++];
				if (next) before += next.size;
			} else {
				let next = nodes[--j];
				if (next) after += next.size;
			}
			let brk = false;
			if (nodes[i - 1] == null) {
				brk = true;
				i--;
			} else if (nodes[i] == null) {
				brk = true;
				j++;
			}
			return new HeightMapBranch(HeightMap.of(nodes.slice(0, i)), brk, HeightMap.of(nodes.slice(j)));
		}
	};
	function replace(old, val) {
		if (old == val) return old;
		if (old.constructor != val.constructor) heightChangeFlag = true;
		return val;
	}
	HeightMap.prototype.size = 1;
	const SpaceDeco = /*@__PURE__*/ Decoration.replace({});
	var HeightMapBlock = class extends HeightMap {
		constructor(length, height, deco) {
			super(length, height);
			this.deco = deco;
			this.spaceAbove = 0;
		}
		mainBlock(top, offset) {
			return new BlockInfo(offset, this.length, top + this.spaceAbove, this.height - this.spaceAbove, this.deco || 0);
		}
		blockAt(height, _oracle, top, offset) {
			return this.spaceAbove && height < top + this.spaceAbove ? new BlockInfo(offset, 0, top, this.spaceAbove, SpaceDeco) : this.mainBlock(top, offset);
		}
		lineAt(_value, _type, oracle, top, offset) {
			let main = this.mainBlock(top, offset);
			return this.spaceAbove ? this.blockAt(0, oracle, top, offset).join(main) : main;
		}
		forEachLine(from, to, oracle, top, offset, f) {
			if (from <= offset + this.length && to >= offset) f(this.lineAt(0, QueryType.ByPos, oracle, top, offset));
		}
		setMeasuredHeight(measured) {
			let next = measured.heights[measured.index++];
			if (next < 0) {
				this.spaceAbove = -next;
				next = measured.heights[measured.index++];
			} else this.spaceAbove = 0;
			this.setHeight(next);
		}
		updateHeight(oracle, offset = 0, _force = false, measured) {
			if (measured && measured.from <= offset && measured.more) this.setMeasuredHeight(measured);
			this.outdated = false;
			return this;
		}
		toString() {
			return `block(${this.length})`;
		}
	};
	var HeightMapText = class HeightMapText extends HeightMapBlock {
		constructor(length, height, above) {
			super(length, height, null);
			this.collapsed = 0;
			this.widgetHeight = 0;
			this.breaks = 0;
			this.spaceAbove = above;
		}
		mainBlock(top, offset) {
			return new BlockInfo(offset, this.length, top + this.spaceAbove, this.height - this.spaceAbove, this.breaks);
		}
		replace(_from, _to, nodes) {
			let node = nodes[0];
			if (nodes.length == 1 && (node instanceof HeightMapText || node instanceof HeightMapGap && node.flags & 4) && Math.abs(this.length - node.length) < 10) {
				if (node instanceof HeightMapGap) node = new HeightMapText(node.length, this.height, this.spaceAbove);
				else node.height = this.height;
				if (!this.outdated) node.outdated = false;
				return node;
			} else return HeightMap.of(nodes);
		}
		updateHeight(oracle, offset = 0, force = false, measured) {
			let estimate = false;
			if (measured && measured.from <= offset && measured.more) {
				this.setMeasuredHeight(measured);
				estimate = measured.hasGap(offset, offset + this.length);
			} else if (force || this.outdated) estimate = true;
			if (estimate) {
				this.spaceAbove = 0;
				this.setHeight(Math.max(this.widgetHeight, oracle.heightForLine(this.length - this.collapsed)) + this.breaks * oracle.lineHeight);
			}
			this.outdated = false;
			return this;
		}
		toString() {
			return `line(${this.length}${this.collapsed ? -this.collapsed : ""}${this.widgetHeight ? ":" + this.widgetHeight : ""})`;
		}
	};
	var HeightMapGap = class HeightMapGap extends HeightMap {
		constructor(length) {
			super(length, 0);
		}
		heightMetrics(oracle, offset) {
			let firstLine = oracle.doc.lineAt(offset).number, lastLine = oracle.doc.lineAt(offset + this.length).number;
			let lines = lastLine - firstLine + 1;
			let perLine, perChar = 0;
			if (oracle.lineWrapping) {
				let totalPerLine = Math.min(this.height, oracle.lineHeight * lines);
				perLine = totalPerLine / lines;
				if (this.length > lines + 1) perChar = (this.height - totalPerLine) / (this.length - lines - 1);
			} else perLine = this.height / lines;
			return {
				firstLine,
				lastLine,
				perLine,
				perChar
			};
		}
		blockAt(height, oracle, top, offset) {
			let { firstLine, lastLine, perLine, perChar } = this.heightMetrics(oracle, offset);
			if (oracle.lineWrapping) {
				let guess = offset + (height < oracle.lineHeight ? 0 : Math.round(Math.max(0, Math.min(1, (height - top) / this.height)) * this.length));
				let line = oracle.doc.lineAt(guess), lineHeight = perLine + line.length * perChar;
				let lineTop = Math.max(top, height - lineHeight / 2);
				return new BlockInfo(line.from, line.length, lineTop, lineHeight, 0);
			} else {
				let line = Math.max(0, Math.min(lastLine - firstLine, Math.floor((height - top) / perLine)));
				let { from, length } = oracle.doc.line(firstLine + line);
				return new BlockInfo(from, length, top + perLine * line, perLine, 0);
			}
		}
		lineAt(value, type, oracle, top, offset) {
			if (type == QueryType.ByHeight) return this.blockAt(value, oracle, top, offset);
			if (type == QueryType.ByPosNoHeight) {
				let { from, to } = oracle.doc.lineAt(value);
				return new BlockInfo(from, to - from, 0, 0, 0);
			}
			let { firstLine, perLine, perChar } = this.heightMetrics(oracle, offset);
			let line = oracle.doc.lineAt(value), lineHeight = perLine + line.length * perChar;
			let linesAbove = line.number - firstLine;
			let lineTop = top + perLine * linesAbove + perChar * (line.from - offset - linesAbove);
			return new BlockInfo(line.from, line.length, Math.max(top, Math.min(lineTop, top + this.height - lineHeight)), lineHeight, 0);
		}
		forEachLine(from, to, oracle, top, offset, f) {
			from = Math.max(from, offset);
			to = Math.min(to, offset + this.length);
			let { firstLine, perLine, perChar } = this.heightMetrics(oracle, offset);
			for (let pos = from, lineTop = top; pos <= to;) {
				let line = oracle.doc.lineAt(pos);
				if (pos == from) {
					let linesAbove = line.number - firstLine;
					lineTop += perLine * linesAbove + perChar * (from - offset - linesAbove);
				}
				let lineHeight = perLine + perChar * line.length;
				f(new BlockInfo(line.from, line.length, lineTop, lineHeight, 0));
				lineTop += lineHeight;
				pos = line.to + 1;
			}
		}
		replace(from, to, nodes) {
			let after = this.length - to;
			if (after > 0) {
				let last = nodes[nodes.length - 1];
				if (last instanceof HeightMapGap) nodes[nodes.length - 1] = new HeightMapGap(last.length + after);
				else nodes.push(null, new HeightMapGap(after - 1));
			}
			if (from > 0) {
				let first = nodes[0];
				if (first instanceof HeightMapGap) nodes[0] = new HeightMapGap(from + first.length);
				else nodes.unshift(new HeightMapGap(from - 1), null);
			}
			return HeightMap.of(nodes);
		}
		decomposeLeft(to, result) {
			result.push(new HeightMapGap(to - 1), null);
		}
		decomposeRight(from, result) {
			result.push(null, new HeightMapGap(this.length - from - 1));
		}
		updateHeight(oracle, offset = 0, force = false, measured) {
			let end = offset + this.length;
			if (measured && measured.from <= offset + this.length && measured.more) {
				let nodes = [], pos = Math.max(offset, measured.from), singleHeight = -1;
				if (measured.from > offset) nodes.push(new HeightMapGap(measured.from - offset - 1).updateHeight(oracle, offset));
				while (pos <= end && measured.more) {
					let len = oracle.doc.lineAt(pos).length;
					if (nodes.length) nodes.push(null);
					let height = measured.heights[measured.index++], above = 0;
					if (height < 0) {
						above = -height;
						height = measured.heights[measured.index++];
					}
					if (singleHeight == -1) singleHeight = height;
					else if (Math.abs(height - singleHeight) >= Epsilon) singleHeight = -2;
					let line = new HeightMapText(len, height, above);
					line.outdated = false;
					nodes.push(line);
					pos += len + 1;
				}
				if (pos <= end) nodes.push(null, new HeightMapGap(end - pos).updateHeight(oracle, pos));
				let result = HeightMap.of(nodes);
				if (singleHeight < 0 || Math.abs(result.height - this.height) >= Epsilon || Math.abs(singleHeight - this.heightMetrics(oracle, offset).perLine) >= Epsilon) heightChangeFlag = true;
				return replace(this, result);
			} else if (force || this.outdated) {
				this.setHeight(oracle.heightForGap(offset, offset + this.length));
				this.outdated = false;
			}
			return this;
		}
		toString() {
			return `gap(${this.length})`;
		}
	};
	var HeightMapBranch = class extends HeightMap {
		constructor(left, brk, right) {
			super(left.length + (brk ? 1 : 0) + right.length, left.height + right.height, (brk ? 1 : 0) | (left.outdated || right.outdated ? 2 : 0));
			this.left = left;
			this.right = right;
			this.size = left.size + right.size;
		}
		get break() {
			return this.flags & 1;
		}
		blockAt(height, oracle, top, offset) {
			let mid = top + this.left.height;
			return height < mid ? this.left.blockAt(height, oracle, top, offset) : this.right.blockAt(height, oracle, mid, offset + this.left.length + this.break);
		}
		lineAt(value, type, oracle, top, offset) {
			let rightTop = top + this.left.height, rightOffset = offset + this.left.length + this.break;
			let left = type == QueryType.ByHeight ? value < rightTop : value < rightOffset;
			let base = left ? this.left.lineAt(value, type, oracle, top, offset) : this.right.lineAt(value, type, oracle, rightTop, rightOffset);
			if (this.break || (left ? base.to < rightOffset : base.from > rightOffset)) return base;
			let subQuery = type == QueryType.ByPosNoHeight ? QueryType.ByPosNoHeight : QueryType.ByPos;
			if (left) return base.join(this.right.lineAt(rightOffset, subQuery, oracle, rightTop, rightOffset));
			else return this.left.lineAt(rightOffset, subQuery, oracle, top, offset).join(base);
		}
		forEachLine(from, to, oracle, top, offset, f) {
			let rightTop = top + this.left.height, rightOffset = offset + this.left.length + this.break;
			if (this.break) {
				if (from < rightOffset) this.left.forEachLine(from, to, oracle, top, offset, f);
				if (to >= rightOffset) this.right.forEachLine(from, to, oracle, rightTop, rightOffset, f);
			} else {
				let mid = this.lineAt(rightOffset, QueryType.ByPos, oracle, top, offset);
				if (from < mid.from) this.left.forEachLine(from, Math.min(to, mid.from - 1), oracle, top, offset, f);
				if (mid.to >= from && mid.from <= to) f(mid);
				if (to > mid.to) this.right.forEachLine(Math.max(from, mid.to + 1), to, oracle, rightTop, rightOffset, f);
			}
		}
		replace(from, to, nodes) {
			let rightStart = this.left.length + this.break;
			if (to < rightStart) return this.balanced(this.left.replace(from, to, nodes), this.right);
			if (from > this.left.length) return this.balanced(this.left, this.right.replace(from - rightStart, to - rightStart, nodes));
			let result = [];
			if (from > 0) this.decomposeLeft(from, result);
			let left = result.length;
			for (let node of nodes) result.push(node);
			if (from > 0) mergeGaps(result, left - 1);
			if (to < this.length) {
				let right = result.length;
				this.decomposeRight(to, result);
				mergeGaps(result, right);
			}
			return HeightMap.of(result);
		}
		decomposeLeft(to, result) {
			let left = this.left.length;
			if (to <= left) return this.left.decomposeLeft(to, result);
			result.push(this.left);
			if (this.break) {
				left++;
				if (to >= left) result.push(null);
			}
			if (to > left) this.right.decomposeLeft(to - left, result);
		}
		decomposeRight(from, result) {
			let left = this.left.length, right = left + this.break;
			if (from >= right) return this.right.decomposeRight(from - right, result);
			if (from < left) this.left.decomposeRight(from, result);
			if (this.break && from < right) result.push(null);
			result.push(this.right);
		}
		balanced(left, right) {
			if (left.size > 2 * right.size || right.size > 2 * left.size) return HeightMap.of(this.break ? [
				left,
				null,
				right
			] : [left, right]);
			this.left = replace(this.left, left);
			this.right = replace(this.right, right);
			this.setHeight(left.height + right.height);
			this.outdated = left.outdated || right.outdated;
			this.size = left.size + right.size;
			this.length = left.length + this.break + right.length;
			return this;
		}
		updateHeight(oracle, offset = 0, force = false, measured) {
			let { left, right } = this, rightStart = offset + left.length + this.break, rebalance = null;
			if (measured && measured.from <= offset + left.length && measured.more) rebalance = left = left.updateHeight(oracle, offset, force, measured);
			else left.updateHeight(oracle, offset, force);
			if (measured && measured.from <= rightStart + right.length && measured.more) rebalance = right = right.updateHeight(oracle, rightStart, force, measured);
			else right.updateHeight(oracle, rightStart, force);
			if (rebalance) return this.balanced(left, right);
			this.height = this.left.height + this.right.height;
			this.outdated = false;
			return this;
		}
		toString() {
			return this.left + (this.break ? " " : "-") + this.right;
		}
	};
	function mergeGaps(nodes, around) {
		let before, after;
		if (nodes[around] == null && (before = nodes[around - 1]) instanceof HeightMapGap && (after = nodes[around + 1]) instanceof HeightMapGap) nodes.splice(around - 1, 3, new HeightMapGap(before.length + 1 + after.length));
	}
	const relevantWidgetHeight = 5;
	var NodeBuilder = class NodeBuilder {
		constructor(pos, oracle) {
			this.pos = pos;
			this.oracle = oracle;
			this.nodes = [];
			this.lineStart = -1;
			this.lineEnd = -1;
			this.covering = null;
			this.writtenTo = pos;
		}
		get isCovered() {
			return this.covering && this.nodes[this.nodes.length - 1] == this.covering;
		}
		span(_from, to) {
			if (this.lineStart > -1) {
				let end = Math.min(to, this.lineEnd), last = this.nodes[this.nodes.length - 1];
				if (last instanceof HeightMapText) last.length += end - this.pos;
				else if (end > this.pos || !this.isCovered) this.nodes.push(new HeightMapText(end - this.pos, -1, 0));
				this.writtenTo = end;
				if (to > end) {
					this.nodes.push(null);
					this.writtenTo++;
					this.lineStart = -1;
				}
			}
			this.pos = to;
		}
		point(from, to, deco) {
			if (from < to || deco.heightRelevant) {
				let height = deco.widget ? deco.widget.estimatedHeight : 0;
				let breaks = deco.widget ? deco.widget.lineBreaks : 0;
				if (height < 0) height = this.oracle.lineHeight;
				let len = to - from;
				if (deco.block) this.addBlock(new HeightMapBlock(len, height, deco));
				else if (len || breaks || height >= relevantWidgetHeight) this.addLineDeco(height, breaks, len);
			} else if (to > from) this.span(from, to);
			if (this.lineEnd > -1 && this.lineEnd < this.pos) this.lineEnd = this.oracle.doc.lineAt(this.pos).to;
		}
		enterLine() {
			if (this.lineStart > -1) return;
			let { from, to } = this.oracle.doc.lineAt(this.pos);
			this.lineStart = from;
			this.lineEnd = to;
			if (this.writtenTo < from) {
				if (this.writtenTo < from - 1 || this.nodes[this.nodes.length - 1] == null) this.nodes.push(this.blankContent(this.writtenTo, from - 1));
				this.nodes.push(null);
			}
			if (this.pos > from) this.nodes.push(new HeightMapText(this.pos - from, -1, 0));
			this.writtenTo = this.pos;
		}
		blankContent(from, to) {
			let gap = new HeightMapGap(to - from);
			if (this.oracle.doc.lineAt(from).to == to) gap.flags |= 4;
			return gap;
		}
		ensureLine() {
			this.enterLine();
			let last = this.nodes.length ? this.nodes[this.nodes.length - 1] : null;
			if (last instanceof HeightMapText) return last;
			let line = new HeightMapText(0, -1, 0);
			this.nodes.push(line);
			return line;
		}
		addBlock(block) {
			this.enterLine();
			let deco = block.deco;
			if (deco && deco.startSide > 0 && !this.isCovered) this.ensureLine();
			this.nodes.push(block);
			this.writtenTo = this.pos = this.pos + block.length;
			if (deco && deco.endSide > 0) this.covering = block;
		}
		addLineDeco(height, breaks, length) {
			let line = this.ensureLine();
			line.length += length;
			line.collapsed += length;
			line.widgetHeight = Math.max(line.widgetHeight, height);
			line.breaks += breaks;
			this.writtenTo = this.pos = this.pos + length;
		}
		finish(from) {
			let last = this.nodes.length == 0 ? null : this.nodes[this.nodes.length - 1];
			if (this.lineStart > -1 && !(last instanceof HeightMapText) && !this.isCovered) this.nodes.push(new HeightMapText(0, -1, 0));
			else if (this.writtenTo < this.pos || last == null) this.nodes.push(this.blankContent(this.writtenTo, this.pos));
			let pos = from;
			for (let node of this.nodes) {
				if (node instanceof HeightMapText) node.updateHeight(this.oracle, pos);
				pos += node ? node.length : 1;
			}
			return this.nodes;
		}
		static build(oracle, decorations, from, to) {
			let builder = new NodeBuilder(from, oracle);
			RangeSet.spans(decorations, from, to, builder, 0);
			return builder.finish(from);
		}
	};
	function heightRelevantDecoChanges(a, b, diff) {
		let comp = new DecorationComparator();
		RangeSet.compare(a, b, diff, comp, 0);
		return comp.changes;
	}
	var DecorationComparator = class {
		constructor() {
			this.changes = [];
		}
		compareRange() {}
		comparePoint(from, to, a, b) {
			if (from < to || a && a.heightRelevant || b && b.heightRelevant) addRange(from, to, this.changes, 5);
		}
	};
	function visiblePixelRange(dom, paddingTop) {
		let rect = dom.getBoundingClientRect();
		let doc = dom.ownerDocument, win = doc.defaultView || window;
		let left = Math.max(0, rect.left), right = Math.min(win.innerWidth, rect.right);
		let top = Math.max(0, rect.top), bottom = Math.min(win.innerHeight, rect.bottom);
		for (let parent = dom.parentNode; parent && parent != doc.body;) if (isElt(parent)) {
			let style = window.getComputedStyle(parent);
			if ((parent.scrollHeight > parent.clientHeight || parent.scrollWidth > parent.clientWidth) && style.overflow != "visible") {
				let parentRect = parent.getBoundingClientRect();
				left = Math.max(left, parentRect.left);
				right = Math.min(right, parentRect.right);
				top = Math.max(top, parentRect.top);
				bottom = Math.min(parent == dom.parentNode ? win.innerHeight : bottom, parentRect.bottom);
			}
			parent = style.position == "absolute" || style.position == "fixed" ? parent.offsetParent : parent.parentNode;
		} else if (parent.nodeType == 11) parent = parent.host;
		else break;
		return {
			left: left - rect.left,
			right: Math.max(left, right) - rect.left,
			top: top - (rect.top + paddingTop),
			bottom: Math.max(top, bottom) - (rect.top + paddingTop)
		};
	}
	function inWindow(elt) {
		let rect = elt.getBoundingClientRect(), win = elt.ownerDocument.defaultView || window;
		return rect.left < win.innerWidth && rect.right > 0 && rect.top < win.innerHeight && rect.bottom > 0;
	}
	function fullPixelRange(dom, paddingTop) {
		let rect = dom.getBoundingClientRect();
		return {
			left: 0,
			right: rect.right - rect.left,
			top: paddingTop,
			bottom: rect.bottom - (rect.top + paddingTop)
		};
	}
	var LineGap = class {
		constructor(from, to, size, displaySize) {
			this.from = from;
			this.to = to;
			this.size = size;
			this.displaySize = displaySize;
		}
		static same(a, b) {
			if (a.length != b.length) return false;
			for (let i = 0; i < a.length; i++) {
				let gA = a[i], gB = b[i];
				if (gA.from != gB.from || gA.to != gB.to || gA.size != gB.size) return false;
			}
			return true;
		}
		draw(viewState, wrapping) {
			return Decoration.replace({ widget: new LineGapWidget(this.displaySize * (wrapping ? viewState.scaleY : viewState.scaleX), wrapping) }).range(this.from, this.to);
		}
	};
	var LineGapWidget = class extends WidgetType {
		constructor(size, vertical) {
			super();
			this.size = size;
			this.vertical = vertical;
		}
		eq(other) {
			return other.size == this.size && other.vertical == this.vertical;
		}
		toDOM() {
			let elt = document.createElement("div");
			if (this.vertical) elt.style.height = this.size + "px";
			else {
				elt.style.width = this.size + "px";
				elt.style.height = "2px";
				elt.style.display = "inline-block";
			}
			return elt;
		}
		get estimatedHeight() {
			return this.vertical ? this.size : -1;
		}
	};
	var ViewState = class {
		constructor(view, state) {
			this.view = view;
			this.state = state;
			this.pixelViewport = {
				left: 0,
				right: window.innerWidth,
				top: 0,
				bottom: 0
			};
			this.inView = true;
			this.paddingTop = 0;
			this.paddingBottom = 0;
			this.contentDOMWidth = 0;
			this.contentDOMHeight = 0;
			this.editorHeight = 0;
			this.editorWidth = 0;
			this.scaleX = 1;
			this.scaleY = 1;
			this.scrollOffset = 0;
			this.scrolledToBottom = false;
			this.scrollAnchorPos = 0;
			this.scrollAnchorHeight = -1;
			this.scaler = IdScaler;
			this.scrollTarget = null;
			this.printing = false;
			this.mustMeasureContent = true;
			this.defaultTextDirection = Direction.LTR;
			this.visibleRanges = [];
			this.mustEnforceCursorAssoc = false;
			let guessWrapping = state.facet(contentAttributes).some((v) => typeof v != "function" && v.class == "cm-lineWrapping");
			this.heightOracle = new HeightOracle(guessWrapping);
			this.stateDeco = staticDeco(state);
			this.heightMap = HeightMap.empty().applyChanges(this.stateDeco, Text.empty, this.heightOracle.setDoc(state.doc), [new ChangedRange(0, 0, 0, state.doc.length)]);
			for (let i = 0; i < 2; i++) {
				this.viewport = this.getViewport(0, null);
				if (!this.updateForViewport()) break;
			}
			this.updateViewportLines();
			this.lineGaps = this.ensureLineGaps([]);
			this.lineGapDeco = Decoration.set(this.lineGaps.map((gap) => gap.draw(this, guessWrapping)));
			this.scrollParent = view.scrollDOM;
			this.computeVisibleRanges();
		}
		updateForViewport() {
			let viewports = [this.viewport], { main } = this.state.selection;
			for (let i = 0; i <= 1; i++) {
				let pos = i ? main.head : main.anchor;
				if (!viewports.some(({ from, to }) => pos >= from && pos <= to)) {
					let { from, to } = this.lineBlockAt(pos);
					viewports.push(new Viewport(from, to));
				}
			}
			this.viewports = viewports.sort((a, b) => a.from - b.from);
			return this.updateScaler();
		}
		updateScaler() {
			let scaler = this.scaler;
			this.scaler = this.heightMap.height <= 7e6 ? IdScaler : BigScaler.get(this.heightOracle, this.heightMap, this.viewports);
			return scaler.eq(this.scaler) ? 0 : 2;
		}
		updateViewportLines() {
			this.viewportLines = [];
			this.heightMap.forEachLine(this.viewport.from, this.viewport.to, this.heightOracle.setDoc(this.state.doc), 0, 0, (block) => {
				this.viewportLines.push(scaleBlock(block, this.scaler));
			});
		}
		update(update, scrollTarget = null) {
			this.state = update.state;
			let prevDeco = this.stateDeco;
			this.stateDeco = staticDeco(this.state);
			let contentChanges = update.changedRanges;
			let heightChanges = ChangedRange.extendWithRanges(contentChanges, heightRelevantDecoChanges(prevDeco, this.stateDeco, update ? update.changes : ChangeSet.empty(this.state.doc.length)));
			let prevHeight = this.heightMap.height;
			let scrollAnchor = this.scrolledToBottom ? null : this.scrollAnchorAt(this.scrollOffset);
			clearHeightChangeFlag();
			this.heightMap = this.heightMap.applyChanges(this.stateDeco, update.startState.doc, this.heightOracle.setDoc(this.state.doc), heightChanges);
			if (this.heightMap.height != prevHeight || heightChangeFlag) update.flags |= 2;
			if (scrollAnchor) {
				this.scrollAnchorPos = update.changes.mapPos(scrollAnchor.from, -1);
				this.scrollAnchorHeight = scrollAnchor.top;
			} else {
				this.scrollAnchorPos = -1;
				this.scrollAnchorHeight = prevHeight;
			}
			let viewport = heightChanges.length ? this.mapViewport(this.viewport, update.changes) : this.viewport;
			if (scrollTarget && (scrollTarget.range.head < viewport.from || scrollTarget.range.head > viewport.to) || !this.viewportIsAppropriate(viewport)) viewport = this.getViewport(0, scrollTarget);
			let viewportChange = viewport.from != this.viewport.from || viewport.to != this.viewport.to;
			this.viewport = viewport;
			update.flags |= this.updateForViewport();
			if (viewportChange || !update.changes.empty || update.flags & 2) this.updateViewportLines();
			if (this.lineGaps.length || this.viewport.to - this.viewport.from > 4e3) this.updateLineGaps(this.ensureLineGaps(this.mapLineGaps(this.lineGaps, update.changes)));
			update.flags |= this.computeVisibleRanges(update.changes);
			if (scrollTarget) this.scrollTarget = scrollTarget;
			if (!this.mustEnforceCursorAssoc && (update.selectionSet || update.focusChanged) && update.view.lineWrapping && update.state.selection.main.empty && update.state.selection.main.assoc && !update.state.facet(nativeSelectionHidden)) this.mustEnforceCursorAssoc = true;
		}
		measure() {
			let { view } = this, dom = view.contentDOM, style = window.getComputedStyle(dom);
			let oracle = this.heightOracle;
			let whiteSpace = style.whiteSpace;
			this.defaultTextDirection = style.direction == "rtl" ? Direction.RTL : Direction.LTR;
			let refresh = this.heightOracle.mustRefreshForWrapping(whiteSpace) || this.mustMeasureContent === "refresh";
			let domRect = dom.getBoundingClientRect();
			let measureContent = refresh || this.mustMeasureContent || this.contentDOMHeight != domRect.height;
			this.contentDOMHeight = domRect.height;
			this.mustMeasureContent = false;
			let result = 0, bias = 0;
			if (domRect.width && domRect.height) {
				let { scaleX, scaleY } = getScale(dom, domRect);
				if (scaleX > .005 && Math.abs(this.scaleX - scaleX) > .005 || scaleY > .005 && Math.abs(this.scaleY - scaleY) > .005) {
					this.scaleX = scaleX;
					this.scaleY = scaleY;
					result |= 16;
					refresh = measureContent = true;
				}
			}
			let paddingTop = (parseInt(style.paddingTop) || 0) * this.scaleY;
			let paddingBottom = (parseInt(style.paddingBottom) || 0) * this.scaleY;
			if (this.paddingTop != paddingTop || this.paddingBottom != paddingBottom) {
				this.paddingTop = paddingTop;
				this.paddingBottom = paddingBottom;
				result |= 18;
			}
			if (this.editorWidth != view.scrollDOM.clientWidth) {
				if (oracle.lineWrapping) measureContent = true;
				this.editorWidth = view.scrollDOM.clientWidth;
				result |= 16;
			}
			let scrollParent = scrollableParents(this.view.contentDOM, false).y;
			if (scrollParent != this.scrollParent) {
				this.scrollParent = scrollParent;
				this.scrollAnchorHeight = -1;
				this.scrollOffset = 0;
			}
			let scrollOffset = this.getScrollOffset();
			if (this.scrollOffset != scrollOffset) {
				this.scrollAnchorHeight = -1;
				this.scrollOffset = scrollOffset;
			}
			this.scrolledToBottom = isScrolledToBottom(this.scrollParent || view.win);
			let pixelViewport = (this.printing ? fullPixelRange : visiblePixelRange)(dom, this.paddingTop);
			let dTop = pixelViewport.top - this.pixelViewport.top, dBottom = pixelViewport.bottom - this.pixelViewport.bottom;
			this.pixelViewport = pixelViewport;
			let inView = this.pixelViewport.bottom > this.pixelViewport.top && this.pixelViewport.right > this.pixelViewport.left;
			if (inView != this.inView) {
				this.inView = inView;
				if (inView) measureContent = true;
			}
			if (!this.inView && !this.scrollTarget && !inWindow(view.dom)) return 0;
			let contentWidth = domRect.width, oldContentWidth = this.contentDOMWidth;
			if (oldContentWidth != contentWidth || this.editorHeight != view.scrollDOM.clientHeight) {
				this.contentDOMWidth = domRect.width;
				this.editorHeight = view.scrollDOM.clientHeight;
				result |= 16;
			}
			if (measureContent) {
				let lineHeights = view.docView.measureVisibleLineHeights(this.viewport);
				if (oracle.mustRefreshForHeights(lineHeights)) refresh = true;
				if (refresh || oracle.lineWrapping && Math.abs(contentWidth - oldContentWidth) > oracle.charWidth) {
					let { lineHeight, charWidth, textHeight } = view.docView.measureTextSize();
					refresh = lineHeight > 0 && oracle.refresh(whiteSpace, lineHeight, charWidth, textHeight, Math.max(5, contentWidth / charWidth), lineHeights);
					if (refresh) {
						view.docView.minWidth = 0;
						result |= 16;
					}
				}
				if (dTop > 0 && dBottom > 0) bias = Math.max(dTop, dBottom);
				else if (dTop < 0 && dBottom < 0) bias = Math.min(dTop, dBottom);
				clearHeightChangeFlag();
				for (let vp of this.viewports) {
					let heights = vp.from == this.viewport.from ? lineHeights : view.docView.measureVisibleLineHeights(vp);
					let wrapGaps = this.lineGaps.length && this.heightOracle.lineWrapping ? this.lineGaps : null;
					this.heightMap = (refresh ? HeightMap.empty().applyChanges(this.stateDeco, Text.empty, this.heightOracle, [new ChangedRange(0, 0, 0, view.state.doc.length)]) : this.heightMap).updateHeight(oracle, 0, refresh, new MeasuredHeights(vp.from, heights, wrapGaps));
				}
				if (heightChangeFlag) result |= 2;
			}
			let viewportChange = !this.viewportIsAppropriate(this.viewport, bias) || this.scrollTarget && (this.scrollTarget.range.head < this.viewport.from || this.scrollTarget.range.head > this.viewport.to);
			if (viewportChange) {
				if (result & 2) result |= this.updateScaler();
				this.viewport = this.getViewport(bias, this.scrollTarget);
				result |= this.updateForViewport();
			}
			if (result & 2 || viewportChange) this.updateViewportLines();
			if (this.lineGaps.length || this.viewport.to - this.viewport.from > 4e3) this.updateLineGaps(this.ensureLineGaps(refresh ? [] : this.lineGaps, view));
			result |= this.computeVisibleRanges();
			if (this.mustEnforceCursorAssoc && this.view.hasFocus) {
				this.mustEnforceCursorAssoc = false;
				view.docView.enforceCursorAssoc();
			}
			return result;
		}
		setMustMeasure() {
			if (!this.mustMeasureContent) this.mustMeasureContent = true;
		}
		get visibleTop() {
			return this.scaler.fromDOM(this.pixelViewport.top);
		}
		get visibleBottom() {
			return this.scaler.fromDOM(this.pixelViewport.bottom);
		}
		getViewport(bias, scrollTarget) {
			let marginTop = .5 - Math.max(-.5, Math.min(.5, bias / 1e3 / 2));
			let map = this.heightMap, oracle = this.heightOracle;
			let { visibleTop, visibleBottom } = this;
			let viewport = new Viewport(map.lineAt(visibleTop - marginTop * 1e3, QueryType.ByHeight, oracle, 0, 0).from, map.lineAt(visibleBottom + (1 - marginTop) * 1e3, QueryType.ByHeight, oracle, 0, 0).to);
			if (scrollTarget) {
				let { head } = scrollTarget.range;
				if (head < viewport.from || head > viewport.to) {
					let viewHeight = Math.min(this.editorHeight, this.pixelViewport.bottom - this.pixelViewport.top);
					let block = map.lineAt(head, QueryType.ByPos, oracle, 0, 0), topPos;
					if (scrollTarget.y == "center") topPos = (block.top + block.bottom) / 2 - viewHeight / 2;
					else if (scrollTarget.y == "start" || scrollTarget.y == "nearest" && head < viewport.from) topPos = block.top;
					else topPos = block.bottom - viewHeight;
					viewport = new Viewport(map.lineAt(topPos - 500, QueryType.ByHeight, oracle, 0, 0).from, map.lineAt(topPos + viewHeight + 500, QueryType.ByHeight, oracle, 0, 0).to);
				}
			}
			return viewport;
		}
		mapViewport(viewport, changes) {
			let from = changes.mapPos(viewport.from, -1), to = changes.mapPos(viewport.to, 1);
			return new Viewport(this.heightMap.lineAt(from, QueryType.ByPos, this.heightOracle, 0, 0).from, this.heightMap.lineAt(to, QueryType.ByPos, this.heightOracle, 0, 0).to);
		}
		viewportIsAppropriate({ from, to }, bias = 0) {
			if (!this.inView) return true;
			let { top } = this.heightMap.lineAt(from, QueryType.ByPos, this.heightOracle, 0, 0);
			let { bottom } = this.heightMap.lineAt(to, QueryType.ByPos, this.heightOracle, 0, 0);
			let { visibleTop, visibleBottom } = this;
			return (from == 0 || top <= visibleTop - Math.max(10, Math.min(-bias, 250))) && (to == this.state.doc.length || bottom >= visibleBottom + Math.max(10, Math.min(bias, 250))) && top > visibleTop - 2e3 && bottom < visibleBottom + 2e3;
		}
		mapLineGaps(gaps, changes) {
			if (!gaps.length || changes.empty) return gaps;
			let mapped = [];
			for (let gap of gaps) if (!changes.touchesRange(gap.from, gap.to)) mapped.push(new LineGap(changes.mapPos(gap.from), changes.mapPos(gap.to), gap.size, gap.displaySize));
			return mapped;
		}
		ensureLineGaps(current, mayMeasure) {
			let wrapping = this.heightOracle.lineWrapping;
			let margin = wrapping ? 1e4 : 2e3, halfMargin = margin >> 1, doubleMargin = margin << 1;
			if (this.defaultTextDirection != Direction.LTR && !wrapping) return [];
			let gaps = [];
			let addGap = (from, to, line, structure) => {
				if (to - from < halfMargin) return;
				let sel = this.state.selection.main, avoid = [sel.from];
				if (!sel.empty) avoid.push(sel.to);
				for (let pos of avoid) if (pos > from && pos < to) {
					addGap(from, pos - 10, line, structure);
					addGap(pos + 10, to, line, structure);
					return;
				}
				let gap = find(current, (gap) => gap.from >= line.from && gap.to <= line.to && Math.abs(gap.from - from) < halfMargin && Math.abs(gap.to - to) < halfMargin && !avoid.some((pos) => gap.from < pos && gap.to > pos));
				if (!gap) {
					if (to < line.to && mayMeasure && wrapping && mayMeasure.visibleRanges.some((r) => r.from <= to && r.to >= to)) {
						let lineStart = mayMeasure.moveToLineBoundary(EditorSelection.cursor(to), false, true).head;
						if (lineStart > from) to = lineStart;
					}
					let size = this.gapSize(line, from, to, structure);
					gap = new LineGap(from, to, size, wrapping || size < 2e6 ? size : 2e6);
				}
				gaps.push(gap);
			};
			let checkLine = (line) => {
				if (line.length < doubleMargin || line.type != BlockType.Text) return;
				let structure = lineStructure(line.from, line.to, this.stateDeco);
				if (structure.total < doubleMargin) return;
				let target = this.scrollTarget ? this.scrollTarget.range.head : null;
				let viewFrom, viewTo;
				if (wrapping) {
					let marginHeight = margin / this.heightOracle.lineLength * this.heightOracle.lineHeight;
					let top, bot;
					if (target != null) {
						let targetFrac = findFraction(structure, target);
						let spaceFrac = ((this.visibleBottom - this.visibleTop) / 2 + marginHeight) / line.height;
						top = targetFrac - spaceFrac;
						bot = targetFrac + spaceFrac;
					} else {
						top = (this.visibleTop - line.top - marginHeight) / line.height;
						bot = (this.visibleBottom - line.top + marginHeight) / line.height;
					}
					viewFrom = findPosition(structure, top);
					viewTo = findPosition(structure, bot);
				} else {
					let totalWidth = structure.total * this.heightOracle.charWidth;
					let marginWidth = margin * this.heightOracle.charWidth;
					let horizOffset = 0;
					if (totalWidth > 2e6) {
						for (let old of current) if (old.from >= line.from && old.from < line.to && old.size != old.displaySize && old.from * this.heightOracle.charWidth + horizOffset < this.pixelViewport.left) horizOffset = old.size - old.displaySize;
					}
					let pxLeft = this.pixelViewport.left + horizOffset, pxRight = this.pixelViewport.right + horizOffset;
					let left, right;
					if (target != null) {
						let targetFrac = findFraction(structure, target);
						let spaceFrac = ((pxRight - pxLeft) / 2 + marginWidth) / totalWidth;
						left = targetFrac - spaceFrac;
						right = targetFrac + spaceFrac;
					} else {
						left = (pxLeft - marginWidth) / totalWidth;
						right = (pxRight + marginWidth) / totalWidth;
					}
					viewFrom = findPosition(structure, left);
					viewTo = findPosition(structure, right);
				}
				if (viewFrom > line.from) addGap(line.from, viewFrom, line, structure);
				if (viewTo < line.to) addGap(viewTo, line.to, line, structure);
			};
			for (let line of this.viewportLines) if (Array.isArray(line.type)) line.type.forEach(checkLine);
			else checkLine(line);
			return gaps;
		}
		gapSize(line, from, to, structure) {
			let fraction = findFraction(structure, to) - findFraction(structure, from);
			if (this.heightOracle.lineWrapping) return line.height * fraction;
			else return structure.total * this.heightOracle.charWidth * fraction;
		}
		updateLineGaps(gaps) {
			if (!LineGap.same(gaps, this.lineGaps)) {
				this.lineGaps = gaps;
				this.lineGapDeco = Decoration.set(gaps.map((gap) => gap.draw(this, this.heightOracle.lineWrapping)));
			}
		}
		computeVisibleRanges(changes) {
			let deco = this.stateDeco;
			if (this.lineGaps.length) deco = deco.concat(this.lineGapDeco);
			let ranges = [];
			RangeSet.spans(deco, this.viewport.from, this.viewport.to, {
				span(from, to) {
					ranges.push({
						from,
						to
					});
				},
				point() {}
			}, 20);
			let changed = 0;
			if (ranges.length != this.visibleRanges.length) changed = 12;
			else for (let i = 0; i < ranges.length && !(changed & 8); i++) {
				let old = this.visibleRanges[i], nw = ranges[i];
				if (old.from != nw.from || old.to != nw.to) {
					changed |= 4;
					if (!(changes && changes.mapPos(old.from, -1) == nw.from && changes.mapPos(old.to, 1) == nw.to)) changed |= 8;
				}
			}
			this.visibleRanges = ranges;
			return changed;
		}
		lineBlockAt(pos) {
			return pos >= this.viewport.from && pos <= this.viewport.to && this.viewportLines.find((b) => b.from <= pos && b.to >= pos) || scaleBlock(this.heightMap.lineAt(pos, QueryType.ByPos, this.heightOracle, 0, 0), this.scaler);
		}
		lineBlockAtHeight(height) {
			return height >= this.viewportLines[0].top && height <= this.viewportLines[this.viewportLines.length - 1].bottom && this.viewportLines.find((l) => l.top <= height && l.bottom >= height) || scaleBlock(this.heightMap.lineAt(this.scaler.fromDOM(height), QueryType.ByHeight, this.heightOracle, 0, 0), this.scaler);
		}
		getScrollOffset() {
			return this.scrollParent == this.view.scrollDOM ? this.scrollParent.scrollTop * this.scaleY : (this.scrollParent ? this.scrollParent.getBoundingClientRect().top : 0) - this.view.contentDOM.getBoundingClientRect().top;
		}
		scrollAnchorAt(scrollOffset) {
			let block = this.lineBlockAtHeight(scrollOffset + 12 - this.paddingTop);
			return block.from >= this.viewport.from || this.viewportLines[0].top - scrollOffset > 200 ? block : this.viewportLines[0];
		}
		elementAtHeight(height) {
			return scaleBlock(this.heightMap.blockAt(this.scaler.fromDOM(height), this.heightOracle, 0, 0), this.scaler);
		}
		get docHeight() {
			return this.scaler.toDOM(this.heightMap.height);
		}
		get contentHeight() {
			return this.docHeight + this.paddingTop + this.paddingBottom;
		}
	};
	var Viewport = class {
		constructor(from, to) {
			this.from = from;
			this.to = to;
		}
	};
	function lineStructure(from, to, stateDeco) {
		let ranges = [], pos = from, total = 0;
		RangeSet.spans(stateDeco, from, to, {
			span() {},
			point(from, to) {
				if (from > pos) {
					ranges.push({
						from: pos,
						to: from
					});
					total += from - pos;
				}
				pos = to;
			}
		}, 20);
		if (pos < to) {
			ranges.push({
				from: pos,
				to
			});
			total += to - pos;
		}
		return {
			total,
			ranges
		};
	}
	function findPosition({ total, ranges }, ratio) {
		if (ratio <= 0) return ranges[0].from;
		if (ratio >= 1) return ranges[ranges.length - 1].to;
		let dist = Math.floor(total * ratio);
		for (let i = 0;; i++) {
			let { from, to } = ranges[i], size = to - from;
			if (dist <= size) return from + dist;
			dist -= size;
		}
	}
	function findFraction(structure, pos) {
		let counted = 0;
		for (let { from, to } of structure.ranges) {
			if (pos <= to) {
				counted += pos - from;
				break;
			}
			counted += to - from;
		}
		return counted / structure.total;
	}
	function find(array, f) {
		for (let val of array) if (f(val)) return val;
	}
	const IdScaler = {
		toDOM(n) {
			return n;
		},
		fromDOM(n) {
			return n;
		},
		scale: 1,
		eq(other) {
			return other == this;
		}
	};
	function staticDeco(state) {
		let deco = state.facet(decorations).filter((d) => typeof d != "function");
		let outer = state.facet(outerDecorations).filter((d) => typeof d != "function");
		if (outer.length) deco.push(RangeSet.join(outer));
		return deco;
	}
	var BigScaler = class BigScaler {
		constructor(scale, viewports) {
			this.scale = scale;
			this.viewports = viewports;
		}
		static get(oracle, heightMap, viewports) {
			let vpHeight = 0, base = 0, domBase = 0;
			let vps = viewports.map(({ from, to }) => {
				let top = heightMap.lineAt(from, QueryType.ByPos, oracle, 0, 0).top;
				let bottom = heightMap.lineAt(to, QueryType.ByPos, oracle, 0, 0).bottom;
				vpHeight += bottom - top;
				return {
					from,
					to,
					top,
					bottom,
					domTop: 0,
					domBottom: 0
				};
			});
			if (heightMap.height - vpHeight < 10) return IdScaler;
			let scale = (7e6 - vpHeight) / (heightMap.height - vpHeight);
			for (let obj of vps) {
				obj.domTop = domBase + (obj.top - base) * scale;
				domBase = obj.domBottom = obj.domTop + (obj.bottom - obj.top);
				base = obj.bottom;
			}
			return new BigScaler(scale, vps);
		}
		toDOM(n) {
			for (let i = 0, base = 0, domBase = 0;; i++) {
				let vp = i < this.viewports.length ? this.viewports[i] : null;
				if (!vp || n < vp.top) return domBase + (n - base) * this.scale;
				if (n <= vp.bottom) return vp.domTop + (n - vp.top);
				base = vp.bottom;
				domBase = vp.domBottom;
			}
		}
		fromDOM(n) {
			for (let i = 0, base = 0, domBase = 0;; i++) {
				let vp = i < this.viewports.length ? this.viewports[i] : null;
				if (!vp || n < vp.domTop) return base + (n - domBase) / this.scale;
				if (n <= vp.domBottom) return vp.top + (n - vp.domTop);
				base = vp.bottom;
				domBase = vp.domBottom;
			}
		}
		eq(other) {
			if (!(other instanceof BigScaler)) return false;
			return this.scale == other.scale && this.viewports.length == other.viewports.length && this.viewports.every((vp, i) => vp.from == other.viewports[i].from && vp.to == other.viewports[i].to);
		}
	};
	function scaleBlock(block, scaler) {
		if (scaler.scale == 1) return block;
		let bTop = scaler.toDOM(block.top), bBottom = scaler.toDOM(block.bottom);
		return new BlockInfo(block.from, block.length, bTop, bBottom - bTop, Array.isArray(block._content) ? block._content.map((b) => scaleBlock(b, scaler)) : block._content);
	}
	const theme = /*@__PURE__*/ Facet.define({ combine: (strs) => strs.join(" ") });
	const darkTheme = /*@__PURE__*/ Facet.define({ combine: (values) => values.indexOf(true) > -1 });
	const baseThemeID = /*@__PURE__*/ StyleModule.newName();
	const baseLightID = /*@__PURE__*/ StyleModule.newName();
	const baseDarkID = /*@__PURE__*/ StyleModule.newName();
	const lightDarkIDs = {
		"&light": "." + baseLightID,
		"&dark": "." + baseDarkID
	};
	function buildTheme(main, spec, scopes) {
		return new StyleModule(spec, { finish(sel) {
			return /&/.test(sel) ? sel.replace(/&\w*/, (m) => {
				if (m == "&") return main;
				if (!scopes || !scopes[m]) throw new RangeError(`Unsupported selector: ${m}`);
				return scopes[m];
			}) : main + " " + sel;
		} });
	}
	const baseTheme$1 = /*@__PURE__*/ buildTheme("." + baseThemeID, {
		"&": {
			position: "relative !important",
			boxSizing: "border-box",
			"&.cm-focused": { outline: "1px dotted #212121" },
			display: "flex !important",
			flexDirection: "column"
		},
		".cm-scroller": {
			display: "flex !important",
			alignItems: "flex-start !important",
			fontFamily: "monospace",
			lineHeight: 1.4,
			height: "100%",
			overflowX: "auto",
			position: "relative",
			zIndex: 0,
			overflowAnchor: "none",
			"--scroll-offset": "",
			"& > *": { transform: "translateY(var(--scroll-offset))" }
		},
		".cm-content": {
			margin: 0,
			flexGrow: 2,
			flexShrink: 0,
			display: "block",
			whiteSpace: "pre",
			wordWrap: "normal",
			boxSizing: "border-box",
			minHeight: "100%",
			padding: "4px 0",
			outline: "none",
			"&[contenteditable=true]": { WebkitUserModify: "read-write-plaintext-only" }
		},
		".cm-lineWrapping": {
			whiteSpace_fallback: "pre-wrap",
			whiteSpace: "break-spaces",
			wordBreak: "break-word",
			overflowWrap: "anywhere",
			flexShrink: 1
		},
		"&light .cm-content": { caretColor: "black" },
		"&dark .cm-content": { caretColor: "white" },
		".cm-line": {
			display: "block",
			padding: "0 2px 0 6px"
		},
		".cm-wrapper-partial-top": {
			borderTopWidth: "0 !important",
			paddingTop: "0 !important"
		},
		".cm-layer": {
			userSelect: "none",
			position: "absolute",
			left: 0,
			top: 0,
			contain: "size style",
			"& > *": { position: "absolute" }
		},
		"&light .cm-selectionBackground": { background: "#d9d9d9" },
		"&dark .cm-selectionBackground": { background: "#222" },
		"&light.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground": { background: "#d7d4f0" },
		"&dark.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground": { background: "#233" },
		".cm-cursorLayer": { pointerEvents: "none" },
		"&.cm-focused > .cm-scroller > .cm-cursorLayer": { animation: "steps(1) cm-blink 1.2s infinite" },
		"@keyframes cm-blink": {
			"0%": {},
			"50%": { opacity: 0 },
			"100%": {}
		},
		"@keyframes cm-blink2": {
			"0%": {},
			"50%": { opacity: 0 },
			"100%": {}
		},
		".cm-cursor, .cm-dropCursor": {
			borderLeft: "1.2px solid black",
			marginLeft: "-0.6px",
			pointerEvents: "none"
		},
		".cm-cursor": { display: "none" },
		"&dark .cm-cursor": { borderLeftColor: "#ddd" },
		".cm-selectionHandle": {
			backgroundColor: "currentColor",
			width: "1.5px",
			display: "none"
		},
		".cm-selectionHandle-start::before, .cm-selectionHandle-end::before": {
			content: "\"\"",
			backgroundColor: "inherit",
			borderRadius: "50%",
			width: "8px",
			height: "8px",
			position: "absolute",
			left: "-3.25px"
		},
		".cm-selectionHandle-start::before": { top: "-8px" },
		".cm-selectionHandle-end::before": { bottom: "-8px" },
		".cm-dropCursor": { position: "absolute" },
		"&.cm-focused > .cm-scroller > .cm-cursorLayer .cm-cursor": { display: "block" },
		"&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionHandle": { display: "block" },
		".cm-iso": { unicodeBidi: "isolate" },
		".cm-announced": {
			position: "fixed",
			top: "-10000px"
		},
		"@media print": { ".cm-announced": { display: "none" } },
		"&light .cm-activeLine": { backgroundColor: "#cceeff44" },
		"&dark .cm-activeLine": { backgroundColor: "#99eeff33" },
		"&light .cm-specialChar": { color: "red" },
		"&dark .cm-specialChar": { color: "#f78" },
		".cm-gutters": {
			flexShrink: 0,
			display: "flex",
			height: "100%",
			boxSizing: "border-box",
			zIndex: 200
		},
		".cm-gutters-before": { insetInlineStart: 0 },
		".cm-gutters-after": { insetInlineEnd: 0 },
		"&light .cm-gutters": {
			backgroundColor: "#f5f5f5",
			color: "#6c6c6c",
			border: "0px solid #ddd",
			"&.cm-gutters-before": { borderRightWidth: "1px" },
			"&.cm-gutters-after": { borderLeftWidth: "1px" }
		},
		"&dark .cm-gutters": {
			backgroundColor: "#333338",
			color: "#ccc"
		},
		".cm-gutter": {
			display: "flex !important",
			flexDirection: "column",
			flexShrink: 0,
			boxSizing: "border-box",
			minHeight: "100%",
			overflow: "hidden"
		},
		".cm-gutterElement": { boxSizing: "border-box" },
		".cm-lineNumbers .cm-gutterElement": {
			padding: "0 3px 0 5px",
			minWidth: "20px",
			textAlign: "right",
			whiteSpace: "nowrap"
		},
		"&light .cm-activeLineGutter": { backgroundColor: "#e2f2ff" },
		"&dark .cm-activeLineGutter": { backgroundColor: "#222227" },
		".cm-panels": {
			boxSizing: "border-box",
			position: "sticky",
			left: 0,
			right: 0,
			zIndex: 300
		},
		"&light .cm-panels": {
			backgroundColor: "#f5f5f5",
			color: "black"
		},
		".cm-panels-top": { top: "0" },
		".cm-panels-bottom": { bottom: "0" },
		"&light .cm-panels-top": { borderBottom: "1px solid #ddd" },
		"&light .cm-panels-bottom": { borderTop: "1px solid #ddd" },
		"&dark .cm-panels": {
			backgroundColor: "#333338",
			color: "white"
		},
		".cm-dialog": {
			padding: "2px 19px 4px 6px",
			position: "relative",
			"& label": { fontSize: "80%" }
		},
		".cm-dialog-close": {
			position: "absolute",
			top: "3px",
			right: "4px",
			backgroundColor: "inherit",
			border: "none",
			font: "inherit",
			fontSize: "14px",
			padding: "0"
		},
		".cm-tab": {
			display: "inline-block",
			overflow: "hidden",
			verticalAlign: "bottom"
		},
		".cm-widgetBuffer": {
			verticalAlign: "baseline",
			height: "1em",
			width: 0,
			display: "inline"
		},
		".cm-placeholder": {
			color: "#888",
			display: "inline-block",
			verticalAlign: "top",
			userSelect: "none"
		},
		".cm-highlightSpace": {
			background: "radial-gradient(circle at 50% 55%, #aaa 20%, transparent 0) no-repeat",
			backgroundSize: ".4em",
			backgroundPosition: "calc(min(50%, 0px)) center"
		},
		".cm-highlightTab": {
			backgroundImage: `url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="20"><path stroke="%23888" stroke-width="1" fill="none" d="M1 10H196L190 5M190 15L196 10M197 4L197 16"/></svg>')`,
			backgroundSize: "auto 100%",
			backgroundPosition: "right 90%",
			backgroundRepeat: "no-repeat"
		},
		".cm-trailingSpace": { backgroundColor: "#ff332255" },
		".cm-button": {
			verticalAlign: "middle",
			color: "inherit",
			fontSize: "70%",
			padding: ".2em 1em",
			borderRadius: "1px"
		},
		"&light .cm-button": {
			backgroundImage: "linear-gradient(#eff1f5, #d9d9df)",
			border: "1px solid #888",
			"&:active": { backgroundImage: "linear-gradient(#b4b4b4, #d0d3d6)" }
		},
		"&dark .cm-button": {
			backgroundImage: "linear-gradient(#393939, #111)",
			border: "1px solid #888",
			"&:active": { backgroundImage: "linear-gradient(#111, #333)" }
		},
		".cm-textfield": {
			verticalAlign: "middle",
			color: "inherit",
			fontSize: "70%",
			border: "1px solid silver",
			padding: ".2em .5em"
		},
		"&light .cm-textfield": { backgroundColor: "white" },
		"&dark .cm-textfield": {
			border: "1px solid #555",
			backgroundColor: "inherit"
		}
	}, lightDarkIDs);
	const observeOptions = {
		childList: true,
		characterData: true,
		subtree: true,
		attributes: true,
		characterDataOldValue: true
	};
	const useCharData = browser.ie && browser.ie_version <= 11;
	var DOMObserver = class {
		constructor(view) {
			this.view = view;
			this.active = false;
			this.editContext = null;
			this.selectionRange = new DOMSelectionState();
			this.selectionChanged = false;
			this.delayedFlush = -1;
			this.resizeTimeout = -1;
			this.queue = [];
			this.delayedAndroidKey = null;
			this.flushingAndroidKey = -1;
			this.lastChange = 0;
			this.scrollTargets = [];
			this.intersection = null;
			this.resizeScroll = null;
			this.intersecting = false;
			this.gapIntersection = null;
			this.gaps = [];
			this.printQuery = null;
			this.parentCheck = -1;
			this.dom = view.contentDOM;
			this.observer = new MutationObserver((mutations) => {
				for (let mut of mutations) this.queue.push(mut);
				if ((browser.ie && browser.ie_version <= 11 || browser.ios && view.composing) && mutations.some((m) => m.type == "childList" && m.removedNodes.length || m.type == "characterData" && m.oldValue.length > m.target.nodeValue.length)) this.flushSoon();
				else if (browser.ios && mutations.some((m) => m.type == "childList" && Array.prototype.some.call(m.addedNodes, isBlockElement))) this.flushSoon();
				else this.flush();
			});
			if (window.EditContext && browser.android && view.constructor.EDIT_CONTEXT !== false && !(browser.chrome && browser.chrome_version < 126)) {
				this.editContext = new EditContextManager(view);
				if (view.state.facet(editable)) view.contentDOM.editContext = this.editContext.editContext;
			}
			if (useCharData) this.onCharData = (event) => {
				this.queue.push({
					target: event.target,
					type: "characterData",
					oldValue: event.prevValue
				});
				this.flushSoon();
			};
			this.onSelectionChange = this.onSelectionChange.bind(this);
			this.onResize = this.onResize.bind(this);
			this.onPrint = this.onPrint.bind(this);
			this.onScroll = this.onScroll.bind(this);
			this.onScrollEnd = this.onScrollEnd.bind(this);
			if (window.matchMedia) this.printQuery = window.matchMedia("print");
			if (typeof ResizeObserver == "function") {
				this.resizeScroll = new ResizeObserver(() => {
					var _a;
					if (((_a = this.view.docView) === null || _a === void 0 ? void 0 : _a.lastUpdate) < Date.now() - 75) this.onResize();
				});
				this.resizeScroll.observe(view.scrollDOM);
			}
			this.addWindowListeners(this.win = view.win);
			this.start();
			if (typeof IntersectionObserver == "function") {
				this.intersection = new IntersectionObserver((entries) => {
					if (this.parentCheck < 0) this.parentCheck = setTimeout(this.listenForScroll.bind(this), 1e3);
					if (entries.length > 0 && entries[entries.length - 1].intersectionRatio > 0 != this.intersecting) {
						this.intersecting = !this.intersecting;
						if (this.intersecting != this.view.inView) this.onScrollChanged(document.createEvent("Event"));
					}
				}, { threshold: [0, .001] });
				this.intersection.observe(this.dom);
				this.gapIntersection = new IntersectionObserver((entries) => {
					if (entries.length > 0 && entries[entries.length - 1].intersectionRatio > 0) this.onScrollChanged(document.createEvent("Event"));
				}, {});
			}
			this.listenForScroll();
			this.readSelectionRange();
		}
		onScrollChanged(e) {
			this.view.inputState.runHandlers("scroll", e);
			if (this.intersecting) this.view.measure();
		}
		onScroll(e) {
			if (this.intersecting) this.flush(this.pendingRecords().length > 0);
			if (this.editContext) this.view.requestMeasure(this.editContext.measureReq);
			this.onScrollChanged(e);
		}
		onScrollEnd(e) {
			if (browser.ios) this.view.inputState.clearContentOffset();
		}
		onResize() {
			if (this.resizeTimeout < 0) this.resizeTimeout = setTimeout(() => {
				this.resizeTimeout = -1;
				this.view.requestMeasure();
			}, 50);
		}
		onPrint(event) {
			if ((event.type == "change" || !event.type) && !event.matches) return;
			this.view.viewState.printing = true;
			this.view.measure();
			setTimeout(() => {
				this.view.viewState.printing = false;
				this.view.requestMeasure();
			}, 500);
		}
		updateGaps(gaps) {
			if (this.gapIntersection && (gaps.length != this.gaps.length || this.gaps.some((g, i) => g != gaps[i]))) {
				this.gapIntersection.disconnect();
				for (let gap of gaps) this.gapIntersection.observe(gap);
				this.gaps = gaps;
			}
		}
		onSelectionChange(event) {
			let wasChanged = this.selectionChanged;
			if (!this.readSelectionRange() || this.delayedAndroidKey) return;
			let { view } = this, sel = this.selectionRange;
			if (view.state.facet(editable) ? view.root.activeElement != this.dom : !hasSelection(this.dom, sel)) return;
			let context = sel.anchorNode && view.docView.tile.nearest(sel.anchorNode);
			if (context && context.isWidget() && context.widget.ignoreEvent(event)) {
				if (!wasChanged) this.selectionChanged = false;
				return;
			}
			if ((browser.ie && browser.ie_version <= 11 || browser.android && browser.chrome) && !view.state.selection.main.empty && sel.focusNode && isEquivalentPosition(sel.focusNode, sel.focusOffset, sel.anchorNode, sel.anchorOffset)) this.flushSoon();
			else this.flush(false);
		}
		readSelectionRange() {
			let { view } = this;
			let selection = view.dom.isConnected ? getSelection(view.root) : null;
			if (!selection) return false;
			let range = browser.safari && view.root.nodeType == 11 && view.root.activeElement == this.dom && safariSelectionRangeHack(this.view, selection) || selection;
			if (!range || this.selectionRange.eq(range)) return false;
			let local = hasSelection(this.dom, range);
			if (local && !this.selectionChanged && view.inputState.lastFocusTime > Date.now() - 200 && view.inputState.lastTouchTime < Date.now() - 300 && atElementStart(this.dom, range) && this.view.updateState == 0) {
				this.view.inputState.lastFocusTime = 0;
				view.docView.updateSelection();
				return false;
			}
			this.selectionRange.setRange(range);
			if (local) this.selectionChanged = true;
			return true;
		}
		setSelectionRange(anchor, head) {
			this.selectionRange.set(anchor.node, anchor.offset, head.node, head.offset);
			this.selectionChanged = false;
		}
		clearSelectionRange() {
			this.selectionRange.set(null, 0, null, 0);
		}
		listenForScroll() {
			this.parentCheck = -1;
			let i = 0, changed = null;
			for (let dom = this.dom; dom;) if (isElt(dom)) {
				if (!changed && i < this.scrollTargets.length && this.scrollTargets[i] == dom) i++;
				else if (!changed) changed = this.scrollTargets.slice(0, i);
				if (changed) changed.push(dom);
				dom = dom.assignedSlot || dom.parentNode;
			} else if (dom.nodeType == 11) dom = dom.host;
			else break;
			if (i < this.scrollTargets.length && !changed) changed = this.scrollTargets.slice(0, i);
			if (changed) {
				for (let dom of this.scrollTargets) {
					dom.removeEventListener("scroll", this.onScroll);
					dom.removeEventListener("scrollend", this.onScrollEnd);
				}
				for (let dom of this.scrollTargets = changed) {
					dom.addEventListener("scroll", this.onScroll);
					dom.addEventListener("scrollend", this.onScrollEnd);
				}
			}
		}
		ignore(f) {
			if (!this.active) return f();
			try {
				this.stop();
				return f();
			} finally {
				this.start();
				this.clear();
			}
		}
		start() {
			if (this.active) return;
			this.observer.observe(this.dom, observeOptions);
			if (useCharData) this.dom.addEventListener("DOMCharacterDataModified", this.onCharData);
			this.active = true;
		}
		stop() {
			if (!this.active) return;
			this.active = false;
			this.observer.disconnect();
			if (useCharData) this.dom.removeEventListener("DOMCharacterDataModified", this.onCharData);
		}
		clear() {
			this.processRecords();
			this.queue.length = 0;
			this.selectionChanged = false;
		}
		delayAndroidKey(key, keyCode) {
			var _a;
			if (!this.delayedAndroidKey) {
				let flush = () => {
					let key = this.delayedAndroidKey;
					if (key) {
						this.clearDelayedAndroidKey();
						this.view.inputState.lastKeyCode = key.keyCode;
						this.view.inputState.lastKeyTime = Date.now();
						if (!this.flush() && key.force) dispatchKey(this.dom, key.key, key.keyCode);
					}
				};
				this.flushingAndroidKey = this.view.win.requestAnimationFrame(flush);
			}
			if (!this.delayedAndroidKey || key == "Enter") this.delayedAndroidKey = {
				key,
				keyCode,
				force: this.lastChange < Date.now() - 50 || !!((_a = this.delayedAndroidKey) === null || _a === void 0 ? void 0 : _a.force)
			};
		}
		clearDelayedAndroidKey() {
			this.win.cancelAnimationFrame(this.flushingAndroidKey);
			this.delayedAndroidKey = null;
			this.flushingAndroidKey = -1;
		}
		flushSoon() {
			if (this.delayedFlush < 0) this.delayedFlush = this.view.win.requestAnimationFrame(() => {
				this.delayedFlush = -1;
				this.flush();
			});
		}
		clearDelayedFlush() {
			if (this.delayedFlush >= 0) {
				this.view.win.cancelAnimationFrame(this.delayedFlush);
				this.delayedFlush = -1;
			}
		}
		forceFlush() {
			this.clearDelayedFlush();
			this.flush();
		}
		pendingRecords() {
			for (let mut of this.observer.takeRecords()) this.queue.push(mut);
			return this.queue;
		}
		processRecords() {
			let records = this.pendingRecords();
			if (records.length) {
				this.queue = [];
				this.view.viewState.setMustMeasure();
			}
			let from = -1, to = -1, typeOver = false;
			for (let record of records) {
				let range = this.readMutation(record);
				if (!range) continue;
				if (range.typeOver) typeOver = true;
				if (from == -1) ({from, to} = range);
				else {
					from = Math.min(range.from, from);
					to = Math.max(range.to, to);
				}
			}
			return {
				from,
				to,
				typeOver
			};
		}
		readChange() {
			let { from, to, typeOver } = this.processRecords();
			let newSel = this.selectionChanged && hasSelection(this.dom, this.selectionRange);
			if (from < 0 && !newSel) return null;
			if (from > -1) this.lastChange = Date.now();
			this.view.inputState.lastFocusTime = 0;
			this.selectionChanged = false;
			let change = new DOMChange(this.view, from, to, typeOver);
			this.view.docView.domChanged = { newSel: change.newSel ? change.newSel.main : null };
			return change;
		}
		flush(readSelection = true) {
			if (this.delayedFlush >= 0 || this.delayedAndroidKey) return false;
			if (readSelection) this.readSelectionRange();
			let selChange = this.selectionChanged, domChange = this.readChange();
			if (!domChange) {
				this.view.requestMeasure();
				return false;
			}
			let startState = this.view.state;
			if (browser.android && browser.chrome && !domChange.domChanged && domChange.newSel && (domChange.newSel.main.from == startState.selection.main.from || domChange.newSel.main.to == startState.selection.main.to)) this.view.inputState.scheduleAndroidSelectionEnd();
			let handled = applyDOMChange(this.view, domChange);
			if (this.view.state == startState && (domChange.domChanged || selChange)) this.view.update([]);
			return handled;
		}
		readMutation(rec) {
			let tile = this.view.docView.tile.nearest(rec.target);
			if (!tile || tile.isWidget()) return null;
			tile.markDirty(rec.type == "attributes");
			if (rec.type == "childList") {
				let childBefore = findChild(tile, rec.previousSibling || rec.target.previousSibling, -1);
				let childAfter = findChild(tile, rec.nextSibling || rec.target.nextSibling, 1);
				return {
					from: childBefore ? tile.posAfter(childBefore) : tile.posAtStart,
					to: childAfter ? tile.posBefore(childAfter) : tile.posAtEnd,
					typeOver: false
				};
			} else if (rec.type == "characterData") return {
				from: tile.posAtStart,
				to: tile.posAtEnd,
				typeOver: rec.target.nodeValue == rec.oldValue
			};
			else return null;
		}
		setWindow(win) {
			if (win != this.win) {
				this.removeWindowListeners(this.win);
				this.win = win;
				this.addWindowListeners(this.win);
			}
		}
		addWindowListeners(win) {
			win.addEventListener("resize", this.onResize);
			if (this.printQuery) {
				if (this.printQuery.addEventListener) this.printQuery.addEventListener("change", this.onPrint);
				else this.printQuery.addListener(this.onPrint);
			} else win.addEventListener("beforeprint", this.onPrint);
			win.addEventListener("scroll", this.onScroll);
			win.addEventListener("scrollend", this.onScrollEnd);
			win.document.addEventListener("selectionchange", this.onSelectionChange);
		}
		removeWindowListeners(win) {
			win.removeEventListener("scroll", this.onScroll);
			win.removeEventListener("scrollend", this.onScrollEnd);
			win.removeEventListener("resize", this.onResize);
			if (this.printQuery) {
				if (this.printQuery.removeEventListener) this.printQuery.removeEventListener("change", this.onPrint);
				else this.printQuery.removeListener(this.onPrint);
			} else win.removeEventListener("beforeprint", this.onPrint);
			win.document.removeEventListener("selectionchange", this.onSelectionChange);
		}
		update(update) {
			if (this.editContext) {
				this.editContext.update(update);
				if (update.startState.facet(editable) != update.state.facet(editable)) update.view.contentDOM.editContext = update.state.facet(editable) ? this.editContext.editContext : null;
			}
		}
		destroy() {
			var _a, _b, _c;
			this.stop();
			(_a = this.intersection) === null || _a === void 0 || _a.disconnect();
			(_b = this.gapIntersection) === null || _b === void 0 || _b.disconnect();
			(_c = this.resizeScroll) === null || _c === void 0 || _c.disconnect();
			for (let dom of this.scrollTargets) {
				dom.removeEventListener("scroll", this.onScroll);
				dom.removeEventListener("scrollend", this.onScrollEnd);
			}
			this.removeWindowListeners(this.win);
			clearTimeout(this.parentCheck);
			clearTimeout(this.resizeTimeout);
			this.win.cancelAnimationFrame(this.delayedFlush);
			this.win.cancelAnimationFrame(this.flushingAndroidKey);
			if (this.editContext) {
				this.view.contentDOM.editContext = null;
				this.editContext.destroy();
			}
		}
	};
	function findChild(tile, dom, dir) {
		while (dom) {
			let curTile = Tile.get(dom);
			if (curTile && curTile.parent == tile) return curTile;
			let parent = dom.parentNode;
			dom = parent != tile.dom ? parent : dir > 0 ? dom.nextSibling : dom.previousSibling;
		}
		return null;
	}
	function buildSelectionRangeFromRange(view, range) {
		let anchorNode = range.startContainer, anchorOffset = range.startOffset;
		let focusNode = range.endContainer, focusOffset = range.endOffset;
		let curAnchor = view.docView.domAtPos(view.state.selection.main.anchor, 1);
		if (isEquivalentPosition(curAnchor.node, curAnchor.offset, focusNode, focusOffset)) [anchorNode, anchorOffset, focusNode, focusOffset] = [
			focusNode,
			focusOffset,
			anchorNode,
			anchorOffset
		];
		return {
			anchorNode,
			anchorOffset,
			focusNode,
			focusOffset
		};
	}
	function safariSelectionRangeHack(view, selection) {
		if (selection.getComposedRanges) {
			let range = selection.getComposedRanges(view.root)[0];
			if (range) return buildSelectionRangeFromRange(view, range);
		}
		let found = null;
		function read(event) {
			event.preventDefault();
			event.stopImmediatePropagation();
			found = event.getTargetRanges()[0];
		}
		view.contentDOM.addEventListener("beforeinput", read, true);
		view.dom.ownerDocument.execCommand("indent");
		view.contentDOM.removeEventListener("beforeinput", read, true);
		return found ? buildSelectionRangeFromRange(view, found) : null;
	}
	var EditContextManager = class {
		constructor(view) {
			this.from = 0;
			this.to = 0;
			this.pendingContextChange = null;
			this.handlers = Object.create(null);
			this.composing = null;
			this.resetRange(view.state);
			let context = this.editContext = new window.EditContext({
				text: view.state.doc.sliceString(this.from, this.to),
				selectionStart: this.toContextPos(Math.max(this.from, Math.min(this.to, view.state.selection.main.anchor))),
				selectionEnd: this.toContextPos(view.state.selection.main.head)
			});
			this.handlers.textupdate = (e) => {
				let main = view.state.selection.main, { anchor, head } = main;
				let from = this.toEditorPos(e.updateRangeStart), to = this.toEditorPos(e.updateRangeEnd);
				if (view.inputState.composing >= 0 && !this.composing) this.composing = {
					contextBase: e.updateRangeStart,
					editorBase: from,
					drifted: false
				};
				let deletes = to - from > e.text.length;
				if (from == this.from && anchor < this.from) from = anchor;
				else if (to == this.to && anchor > this.to) to = anchor;
				let diff = findDiff(view.state.sliceDoc(from, to), e.text, (deletes ? main.from : main.to) - from, deletes ? "end" : null);
				if (!diff) {
					let newSel = EditorSelection.single(this.toEditorPos(e.selectionStart), this.toEditorPos(e.selectionEnd));
					if (!sameSelPos(newSel, main)) view.dispatch({
						selection: newSel,
						userEvent: "select"
					});
					return;
				}
				let change = {
					from: diff.from + from,
					to: diff.toA + from,
					insert: Text.of(e.text.slice(diff.from, diff.toB).split("\n"))
				};
				if ((browser.mac || browser.android) && change.from == head - 1 && /^\. ?$/.test(e.text) && view.contentDOM.getAttribute("autocorrect") == "off") change = {
					from,
					to,
					insert: Text.of([e.text.replace(".", " ")])
				};
				this.pendingContextChange = change;
				if (!view.state.readOnly) {
					let newLen = this.to - this.from + (change.to - change.from + change.insert.length);
					applyDOMChangeInner(view, change, EditorSelection.single(this.toEditorPos(e.selectionStart, newLen), this.toEditorPos(e.selectionEnd, newLen)));
				}
				if (this.pendingContextChange) {
					this.revertPending(view.state);
					this.setSelection(view.state);
				}
				if (change.from < change.to && !change.insert.length && view.inputState.composing >= 0 && !/[\\p{Alphabetic}\\p{Number}_]/.test(context.text.slice(Math.max(0, e.updateRangeStart - 1), Math.min(context.text.length, e.updateRangeStart + 1)))) this.handlers.compositionend(e);
			};
			this.handlers.characterboundsupdate = (e) => {
				let rects = [], prev = null;
				for (let i = this.toEditorPos(e.rangeStart), end = this.toEditorPos(e.rangeEnd); i < end; i++) {
					let rect = view.coordsForChar(i);
					prev = rect && new DOMRect(rect.left, rect.top, rect.right - rect.left, rect.bottom - rect.top) || prev || new DOMRect();
					rects.push(prev);
				}
				context.updateCharacterBounds(e.rangeStart, rects);
			};
			this.handlers.textformatupdate = (e) => {
				let deco = [];
				for (let format of e.getTextFormats()) {
					let lineStyle = format.underlineStyle, thickness = format.underlineThickness;
					if (!/none/i.test(lineStyle) && !/none/i.test(thickness)) {
						let from = this.toEditorPos(format.rangeStart), to = this.toEditorPos(format.rangeEnd);
						if (from < to) {
							let style = `text-decoration: underline ${/^[a-z]/.test(lineStyle) ? lineStyle + " " : lineStyle == "Dashed" ? "dashed " : lineStyle == "Squiggle" ? "wavy " : ""}${/thin/i.test(thickness) ? 1 : 2}px`;
							deco.push(Decoration.mark({ attributes: { style } }).range(from, to));
						}
					}
				}
				view.dispatch({ effects: setEditContextFormatting.of(Decoration.set(deco)) });
			};
			this.handlers.compositionstart = () => {
				if (view.inputState.composing < 0) {
					view.inputState.composing = 0;
					view.inputState.compositionFirstChange = true;
				}
			};
			this.handlers.compositionend = () => {
				view.inputState.composing = -1;
				view.inputState.compositionFirstChange = null;
				if (this.composing) {
					let { drifted } = this.composing;
					this.composing = null;
					if (drifted) this.reset(view.state);
				}
			};
			for (let event in this.handlers) context.addEventListener(event, this.handlers[event]);
			this.measureReq = { read: (view) => {
				let sel = getSelection(view.root);
				if (sel && sel.rangeCount) this.editContext.updateSelectionBounds(sel.getRangeAt(0).getBoundingClientRect());
			} };
		}
		applyEdits(update) {
			let off = 0, abort = false, pending = this.pendingContextChange;
			update.changes.iterChanges((fromA, toA, _fromB, _toB, insert) => {
				if (abort) return;
				let dLen = insert.length - (toA - fromA);
				if (pending && toA >= pending.to) {
					if (pending.from == fromA && pending.to == toA && pending.insert.eq(insert)) {
						pending = this.pendingContextChange = null;
						off += dLen;
						this.to += dLen;
						return;
					} else {
						pending = null;
						this.revertPending(update.state);
					}
				}
				fromA += off;
				toA += off;
				if (toA <= this.from) {
					this.from += dLen;
					this.to += dLen;
				} else if (fromA < this.to) {
					if (fromA < this.from || toA > this.to || this.to - this.from + insert.length > 3e4) {
						abort = true;
						return;
					}
					this.editContext.updateText(this.toContextPos(fromA), this.toContextPos(toA), insert.toString());
					this.to += dLen;
				}
				off += dLen;
			});
			if (pending && !abort) this.revertPending(update.state);
			return !abort;
		}
		update(update) {
			let reverted = this.pendingContextChange, startSel = update.startState.selection.main;
			if (this.composing && (this.composing.drifted || !update.changes.touchesRange(startSel.from, startSel.to) && update.transactions.some((tr) => !tr.isUserEvent("input.type") && tr.changes.touchesRange(this.from, this.to)))) {
				this.composing.drifted = true;
				this.composing.editorBase = update.changes.mapPos(this.composing.editorBase);
			} else if (!this.applyEdits(update) || !this.rangeIsValid(update.state)) {
				this.pendingContextChange = null;
				this.reset(update.state);
			} else if (update.docChanged || update.selectionSet || reverted) this.setSelection(update.state);
			if (update.geometryChanged || update.docChanged || update.selectionSet) update.view.requestMeasure(this.measureReq);
		}
		resetRange(state) {
			let { head } = state.selection.main;
			this.from = Math.max(0, head - 1e4);
			this.to = Math.min(state.doc.length, head + 1e4);
		}
		reset(state) {
			this.resetRange(state);
			this.editContext.updateText(0, this.editContext.text.length, state.doc.sliceString(this.from, this.to));
			this.setSelection(state);
		}
		revertPending(state) {
			let pending = this.pendingContextChange;
			this.pendingContextChange = null;
			this.editContext.updateText(this.toContextPos(pending.from), this.toContextPos(pending.from + pending.insert.length), state.doc.sliceString(pending.from, pending.to));
		}
		setSelection(state) {
			let { main } = state.selection;
			let start = this.toContextPos(Math.max(this.from, Math.min(this.to, main.anchor)));
			let end = this.toContextPos(main.head);
			if (this.editContext.selectionStart != start || this.editContext.selectionEnd != end) this.editContext.updateSelection(start, end);
		}
		rangeIsValid(state) {
			let { head } = state.selection.main;
			return !(this.from > 0 && head - this.from < 500 || this.to < state.doc.length && this.to - head < 500 || this.to - this.from > 3e4);
		}
		toEditorPos(contextPos, clipLen = this.to - this.from) {
			contextPos = Math.min(contextPos, clipLen);
			let c = this.composing;
			return c && c.drifted ? c.editorBase + (contextPos - c.contextBase) : contextPos + this.from;
		}
		toContextPos(editorPos) {
			let c = this.composing;
			return c && c.drifted ? c.contextBase + (editorPos - c.editorBase) : editorPos - this.from;
		}
		destroy() {
			for (let event in this.handlers) this.editContext.removeEventListener(event, this.handlers[event]);
		}
	};
	/**
	An editor view represents the editor's user interface. It holds
	the editable DOM surface, and possibly other elements such as the
	line number gutter. It handles events and dispatches state
	transactions for editing actions.
	*/
	var EditorView = class EditorView {
		/**
		The current editor state.
		*/
		get state() {
			return this.viewState.state;
		}
		/**
		To be able to display large documents without consuming too much
		memory or overloading the browser, CodeMirror only draws the
		code that is visible (plus a margin around it) to the DOM. This
		property tells you the extent of the current drawn viewport, in
		document positions.
		*/
		get viewport() {
			return this.viewState.viewport;
		}
		/**
		When there are, for example, large collapsed ranges in the
		viewport, its size can be a lot bigger than the actual visible
		content. Thus, if you are doing something like styling the
		content in the viewport, it is preferable to only do so for
		these ranges, which are the subset of the viewport that is
		actually drawn.
		*/
		get visibleRanges() {
			return this.viewState.visibleRanges;
		}
		/**
		Returns false when the editor is entirely scrolled out of view
		or otherwise hidden.
		*/
		get inView() {
			return this.viewState.inView;
		}
		/**
		Indicates whether the user is currently composing text via
		[IME](https://en.wikipedia.org/wiki/Input_method), and at least
		one change has been made in the current composition.
		*/
		get composing() {
			return !!this.inputState && this.inputState.composing > 0;
		}
		/**
		Indicates whether the user is currently in composing state. Note
		that on some platforms, like Android, this will be the case a
		lot, since just putting the cursor on a word starts a
		composition there.
		*/
		get compositionStarted() {
			return !!this.inputState && this.inputState.composing >= 0;
		}
		/**
		The document or shadow root that the view lives in.
		*/
		get root() {
			return this._root;
		}
		/**
		@internal
		*/
		get win() {
			return this.dom.ownerDocument.defaultView || window;
		}
		/**
		Construct a new view. You'll want to either provide a `parent`
		option, or put `view.dom` into your document after creating a
		view, so that the user can see the editor.
		*/
		constructor(config = {}) {
			var _a;
			this.plugins = [];
			this.pluginMap = /* @__PURE__ */ new Map();
			this.editorAttrs = {};
			this.contentAttrs = {};
			this.bidiCache = [];
			this.destroyed = false;
			/**
			@internal
			*/
			this.updateState = 2;
			/**
			@internal
			*/
			this.measureScheduled = -1;
			/**
			@internal
			*/
			this.measureRequests = [];
			this.clearAnnouncement = -1;
			this.contentDOM = document.createElement("div");
			this.scrollDOM = document.createElement("div");
			this.scrollDOM.tabIndex = -1;
			this.scrollDOM.className = "cm-scroller";
			this.scrollDOM.appendChild(this.contentDOM);
			this.announceDOM = document.createElement("div");
			this.announceDOM.className = "cm-announced";
			this.announceDOM.setAttribute("aria-live", "polite");
			this.dom = document.createElement("div");
			this.dom.appendChild(this.announceDOM);
			this.dom.appendChild(this.scrollDOM);
			if (config.parent) config.parent.appendChild(this.dom);
			let { dispatch } = config;
			this.dispatchTransactions = config.dispatchTransactions || dispatch && ((trs) => trs.forEach((tr) => dispatch(tr, this))) || ((trs) => this.update(trs));
			this.dispatch = this.dispatch.bind(this);
			this._root = config.root || getRoot(config.parent) || document;
			this.viewState = new ViewState(this, config.state || EditorState.create(config));
			if (config.scrollTo && config.scrollTo.is(scrollIntoView)) this.viewState.scrollTarget = config.scrollTo.value.clip(this.viewState.state);
			this.plugins = this.state.facet(viewPlugin).map((spec) => new PluginInstance(spec));
			for (let plugin of this.plugins) plugin.update(this);
			this.observer = new DOMObserver(this);
			this.inputState = new InputState(this);
			this.inputState.ensureHandlers(this.plugins);
			this.docView = new DocView(this);
			this.mountStyles();
			this.updateAttrs();
			this.updateState = 0;
			this.requestMeasure();
			if ((_a = document.fonts) === null || _a === void 0 ? void 0 : _a.ready) document.fonts.ready.then(() => {
				this.viewState.mustMeasureContent = "refresh";
				this.requestMeasure();
			});
		}
		dispatch(...input) {
			let trs = input.length == 1 && input[0] instanceof Transaction ? input : input.length == 1 && Array.isArray(input[0]) ? input[0] : [this.state.update(...input)];
			this.dispatchTransactions(trs, this);
		}
		/**
		Update the view for the given array of transactions. This will
		update the visible document and selection to match the state
		produced by the transactions, and notify view plugins of the
		change. You should usually call
		[`dispatch`](https://codemirror.net/6/docs/ref/#view.EditorView.dispatch) instead, which uses this
		as a primitive.
		*/
		update(transactions) {
			if (this.updateState != 0) throw new Error("Calls to EditorView.update are not allowed while an update is in progress");
			let redrawn = false, attrsChanged = false, update;
			let state = this.state;
			for (let tr of transactions) {
				if (tr.startState != state) throw new RangeError("Trying to update state with a transaction that doesn't start from the previous state.");
				state = tr.state;
			}
			if (this.destroyed) {
				this.viewState.state = state;
				return;
			}
			let focus = this.hasFocus, focusFlag = 0, dispatchFocus = null;
			if (transactions.some((tr) => tr.annotation(isFocusChange))) {
				this.inputState.notifiedFocused = focus;
				focusFlag = 1;
			} else if (focus != this.inputState.notifiedFocused) {
				this.inputState.notifiedFocused = focus;
				dispatchFocus = focusChangeTransaction(state, focus);
				if (!dispatchFocus) focusFlag = 1;
			}
			let pendingKey = this.observer.delayedAndroidKey, domChange = null;
			if (pendingKey) {
				this.observer.clearDelayedAndroidKey();
				domChange = this.observer.readChange();
			} else if (this.observer.delayedFlush > -1) {
				this.observer.clearDelayedFlush();
				domChange = this.observer.readChange();
			} else this.observer.clear();
			if (domChange && !this.state.doc.eq(state.doc) || !this.state.selection.eq(state.selection)) domChange = null;
			if (state.facet(EditorState.phrases) != this.state.facet(EditorState.phrases)) return this.setState(state);
			update = ViewUpdate.create(this, state, transactions);
			update.flags |= focusFlag;
			let scrollTarget = this.viewState.scrollTarget;
			try {
				this.updateState = 2;
				for (let tr of transactions) {
					if (scrollTarget) scrollTarget = scrollTarget.map(tr.changes);
					if (tr.scrollIntoView) {
						let { main } = tr.state.selection;
						let { x, y } = this.state.facet(EditorView.cursorScrollMargin);
						scrollTarget = new ScrollTarget(main.empty ? main : EditorSelection.cursor(main.head, main.head > main.anchor ? -1 : 1), "nearest", "nearest", y, x);
					}
					for (let e of tr.effects) if (e.is(scrollIntoView)) scrollTarget = e.value.clip(this.state);
				}
				this.viewState.update(update, scrollTarget);
				this.bidiCache = CachedOrder.update(this.bidiCache, update.changes);
				if (!update.empty) {
					this.updatePlugins(update);
					this.inputState.update(update);
				}
				redrawn = this.docView.update(update);
				if (this.state.facet(styleModule) != this.styleModules) this.mountStyles();
				attrsChanged = this.updateAttrs();
				this.showAnnouncements(transactions);
				this.docView.updateSelection(redrawn, transactions.some((tr) => tr.isUserEvent("select.pointer")));
			} finally {
				this.updateState = 0;
			}
			if (update.startState.facet(theme) != update.state.facet(theme)) this.viewState.setMustMeasure();
			if (redrawn || attrsChanged || scrollTarget || this.viewState.mustEnforceCursorAssoc || this.viewState.mustMeasureContent) this.requestMeasure();
			if (redrawn) this.docViewUpdate();
			if (!update.empty) for (let listener of this.state.facet(updateListener)) try {
				listener(update);
			} catch (e) {
				logException(this.state, e, "update listener");
			}
			if (dispatchFocus || domChange) Promise.resolve().then(() => {
				if (dispatchFocus && this.state == dispatchFocus.startState) this.dispatch(dispatchFocus);
				if (domChange) {
					if (!applyDOMChange(this, domChange) && pendingKey.force) dispatchKey(this.contentDOM, pendingKey.key, pendingKey.keyCode);
				}
			});
		}
		/**
		Reset the view to the given state. (This will cause the entire
		document to be redrawn and all view plugins to be reinitialized,
		so you should probably only use it when the new state isn't
		derived from the old state. Otherwise, use
		[`dispatch`](https://codemirror.net/6/docs/ref/#view.EditorView.dispatch) instead.)
		*/
		setState(newState) {
			var _a;
			if (this.updateState != 0) throw new Error("Calls to EditorView.setState are not allowed while an update is in progress");
			if (this.destroyed) {
				this.viewState.state = newState;
				return;
			}
			this.updateState = 2;
			let hadFocus = this.hasFocus;
			try {
				for (let plugin of this.plugins) plugin.destroy(this);
				this.measureRequests = [];
				this.viewState = new ViewState(this, newState);
				this.plugins = newState.facet(viewPlugin).map((spec) => new PluginInstance(spec));
				this.pluginMap.clear();
				for (let plugin of this.plugins) plugin.update(this);
				this.docView.destroy();
				this.docView = new DocView(this);
				this.inputState.ensureHandlers(this.plugins);
				(_a = this.inputState.mouseSelection) === null || _a === void 0 || _a.destroy();
				this.inputState.draggedContent = null;
				this.mountStyles();
				this.updateAttrs();
				this.bidiCache = [];
			} finally {
				this.updateState = 0;
			}
			if (hadFocus) this.focus();
			this.requestMeasure();
		}
		updatePlugins(update) {
			let prevSpecs = update.startState.facet(viewPlugin), specs = update.state.facet(viewPlugin);
			if (prevSpecs != specs) {
				let newPlugins = [];
				for (let spec of specs) {
					let found = prevSpecs.indexOf(spec);
					if (found < 0) newPlugins.push(new PluginInstance(spec));
					else {
						let plugin = this.plugins[found];
						plugin.mustUpdate = update;
						newPlugins.push(plugin);
					}
				}
				for (let plugin of this.plugins) if (plugin.mustUpdate != update) plugin.destroy(this);
				this.plugins = newPlugins;
				this.pluginMap.clear();
			} else for (let p of this.plugins) p.mustUpdate = update;
			for (let i = 0; i < this.plugins.length; i++) this.plugins[i].update(this);
			if (prevSpecs != specs) this.inputState.ensureHandlers(this.plugins);
		}
		docViewUpdate() {
			for (let plugin of this.plugins) {
				let val = plugin.value;
				if (val && val.docViewUpdate) try {
					val.docViewUpdate(this);
				} catch (e) {
					logException(this.state, e, "doc view update listener");
				}
			}
		}
		/**
		@internal
		*/
		measure(flush = true) {
			if (this.destroyed) return;
			if (this.measureScheduled > -1) this.win.cancelAnimationFrame(this.measureScheduled);
			if (this.observer.delayedAndroidKey) {
				this.measureScheduled = -1;
				this.requestMeasure();
				return;
			}
			this.measureScheduled = 0;
			if (flush) this.observer.forceFlush();
			let updated = null;
			let scroll = this.viewState.scrollParent, scrollOffset = this.viewState.getScrollOffset();
			let { scrollAnchorPos, scrollAnchorHeight, scaleY: scrollScale } = this.viewState;
			if (Math.abs(scrollOffset - this.viewState.scrollOffset) > 1) scrollAnchorHeight = -1;
			this.viewState.scrollAnchorHeight = -1;
			try {
				for (let i = 0;; i++) {
					if (scrollAnchorHeight < 0) {
						if (isScrolledToBottom(scroll || this.win)) {
							scrollAnchorPos = -1;
							scrollAnchorHeight = this.viewState.heightMap.height / this.viewState.scaleY;
						} else {
							let block = this.viewState.scrollAnchorAt(scrollOffset);
							scrollAnchorPos = block.from;
							scrollAnchorHeight = block.top;
						}
						scrollScale = this.viewState.scaleY;
					}
					this.updateState = 1;
					let changed = this.viewState.measure();
					if (!changed && !this.measureRequests.length && this.viewState.scrollTarget == null) break;
					if (i > 5) {
						console.warn(this.measureRequests.length ? "Measure loop restarted more than 5 times" : "Viewport failed to stabilize");
						break;
					}
					let measuring = [];
					if (!(changed & 4)) [this.measureRequests, measuring] = [measuring, this.measureRequests];
					let measured = measuring.map((m) => {
						try {
							return m.read(this);
						} catch (e) {
							logException(this.state, e);
							return BadMeasure;
						}
					});
					let update = ViewUpdate.create(this, this.state, []), redrawn = false;
					update.flags |= changed;
					if (!updated) updated = update;
					else updated.flags |= changed;
					this.updateState = 2;
					if (!update.empty) {
						this.updatePlugins(update);
						this.inputState.update(update);
						this.updateAttrs();
						redrawn = this.docView.update(update);
						if (redrawn) this.docViewUpdate();
					}
					for (let i = 0; i < measuring.length; i++) if (measured[i] != BadMeasure) try {
						let m = measuring[i];
						if (m.write) m.write(measured[i], this);
					} catch (e) {
						logException(this.state, e);
					}
					if (redrawn) this.docView.updateSelection(true);
					if (!update.viewportChanged && this.measureRequests.length == 0) {
						if (this.viewState.editorHeight) {
							if (this.viewState.scrollTarget) {
								this.docView.scrollIntoView(this.viewState.scrollTarget);
								this.viewState.scrollTarget = null;
								scrollAnchorHeight = -1;
								continue;
							} else {
								let diff = (scrollAnchorPos < 0 ? this.viewState.heightMap.height : this.viewState.lineBlockAt(scrollAnchorPos).top) / this.viewState.scaleY - scrollAnchorHeight / scrollScale;
								if ((diff > 1 || diff < -1) && (scroll == this.scrollDOM || this.hasFocus || Math.max(this.inputState.lastWheelEvent, this.inputState.lastTouchTime) > Date.now() - 100)) {
									scrollOffset = scrollOffset + diff;
									if (browser.ios && this.inputState.lastIOSMomentumScroll > Date.now() - 100) this.inputState.offsetContentBy(diff, scroll);
									else if (!scroll) this.win.scrollBy(0, diff);
									else if (scrollAnchorPos < 0) scroll.scrollTop = scroll.scrollHeight;
									else scroll.scrollTop += diff;
									scrollAnchorHeight = -1;
									continue;
								}
							}
						}
						break;
					}
				}
			} finally {
				this.updateState = 0;
				this.measureScheduled = -1;
			}
			if (updated && !updated.empty) for (let listener of this.state.facet(updateListener)) listener(updated);
		}
		/**
		Get the CSS classes for the currently active editor themes.
		*/
		get themeClasses() {
			return baseThemeID + " " + (this.state.facet(darkTheme) ? baseDarkID : baseLightID) + " " + this.state.facet(theme);
		}
		updateAttrs() {
			let editorAttrs = attrsFromFacet(this, editorAttributes, { class: "cm-editor" + (this.hasFocus ? " cm-focused " : " ") + this.themeClasses });
			let contentAttrs = {
				spellcheck: "false",
				autocorrect: "off",
				autocapitalize: "off",
				writingsuggestions: "false",
				translate: "no",
				contenteditable: !this.state.facet(editable) ? "false" : "true",
				class: "cm-content",
				style: `${browser.tabSize}: ${this.state.tabSize}`,
				role: "textbox",
				"aria-multiline": "true"
			};
			if (this.state.readOnly) contentAttrs["aria-readonly"] = "true";
			attrsFromFacet(this, contentAttributes, contentAttrs);
			let changed = this.observer.ignore(() => {
				let changedContent = updateAttrs(this.contentDOM, this.contentAttrs, contentAttrs);
				let changedEditor = updateAttrs(this.dom, this.editorAttrs, editorAttrs);
				return changedContent || changedEditor;
			});
			this.editorAttrs = editorAttrs;
			this.contentAttrs = contentAttrs;
			return changed;
		}
		showAnnouncements(trs) {
			let first = true;
			for (let tr of trs) for (let effect of tr.effects) if (effect.is(EditorView.announce)) {
				if (first) {
					this.announceDOM.textContent = "";
					this.win.clearTimeout(this.clearAnnouncement);
					this.clearAnnouncement = this.win.setTimeout(() => {
						this.announceDOM.textContent = "\xA0";
					}, 200);
					first = false;
				}
				let div = this.announceDOM.appendChild(document.createElement("div"));
				div.textContent = effect.value;
			}
		}
		mountStyles() {
			this.styleModules = this.state.facet(styleModule);
			let nonce = this.state.facet(EditorView.cspNonce);
			StyleModule.mount(this.root, this.styleModules.concat(baseTheme$1).reverse(), nonce ? { nonce } : void 0);
		}
		readMeasured() {
			if (this.updateState == 2) throw new Error("Reading the editor layout isn't allowed during an update");
			if (this.updateState == 0 && this.measureScheduled > -1) this.measure(false);
		}
		/**
		Schedule a layout measurement, optionally providing callbacks to
		do custom DOM measuring followed by a DOM write phase. Using
		this is preferable to reading DOM layout directly from, for
		example, an event handler, because it'll make sure measuring and
		drawing done by other components is synchronized, avoiding
		unnecessary DOM layout computations.
		*/
		requestMeasure(request) {
			if (this.measureScheduled < 0) this.measureScheduled = this.win.requestAnimationFrame(() => this.measure());
			if (request) {
				if (this.measureRequests.indexOf(request) > -1) return;
				if (request.key != null) {
					for (let i = 0; i < this.measureRequests.length; i++) if (this.measureRequests[i].key === request.key) {
						this.measureRequests[i] = request;
						return;
					}
				}
				this.measureRequests.push(request);
			}
		}
		/**
		Get the value of a specific plugin, if present. Note that
		plugins that crash can be dropped from a view, so even when you
		know you registered a given plugin, it is recommended to check
		the return value of this method.
		*/
		plugin(plugin) {
			let known = this.pluginMap.get(plugin);
			if (known === void 0 || known && known.plugin != plugin) this.pluginMap.set(plugin, known = this.plugins.find((p) => p.plugin == plugin) || null);
			return known && known.update(this).value;
		}
		/**
		The top position of the document, in screen coordinates. This
		may be negative when the editor is scrolled down. Points
		directly to the top of the first line, not above the padding.
		*/
		get documentTop() {
			return this.contentDOM.getBoundingClientRect().top + this.viewState.paddingTop;
		}
		/**
		Reports the padding above and below the document.
		*/
		get documentPadding() {
			return {
				top: this.viewState.paddingTop,
				bottom: this.viewState.paddingBottom
			};
		}
		/**
		If the editor is transformed with CSS, this provides the scale
		along the X axis. Otherwise, it will just be 1. Note that
		transforms other than translation and scaling are not supported.
		*/
		get scaleX() {
			return this.viewState.scaleX;
		}
		/**
		Provide the CSS transformed scale along the Y axis.
		*/
		get scaleY() {
			return this.viewState.scaleY;
		}
		/**
		Find the text line or block widget at the given vertical
		position (which is interpreted as relative to the [top of the
		document](https://codemirror.net/6/docs/ref/#view.EditorView.documentTop)).
		*/
		elementAtHeight(height) {
			this.readMeasured();
			return this.viewState.elementAtHeight(height);
		}
		/**
		Find the line block (see
		[`lineBlockAt`](https://codemirror.net/6/docs/ref/#view.EditorView.lineBlockAt)) at the given
		height, again interpreted relative to the [top of the
		document](https://codemirror.net/6/docs/ref/#view.EditorView.documentTop).
		*/
		lineBlockAtHeight(height) {
			this.readMeasured();
			return this.viewState.lineBlockAtHeight(height);
		}
		/**
		Get the extent and vertical position of all [line
		blocks](https://codemirror.net/6/docs/ref/#view.EditorView.lineBlockAt) in the viewport. Positions
		are relative to the [top of the
		document](https://codemirror.net/6/docs/ref/#view.EditorView.documentTop);
		*/
		get viewportLineBlocks() {
			return this.viewState.viewportLines;
		}
		/**
		Find the line block around the given document position. A line
		block is a range delimited on both sides by either a
		non-[hidden](https://codemirror.net/6/docs/ref/#view.Decoration^replace) line break, or the
		start/end of the document. It will usually just hold a line of
		text, but may be broken into multiple textblocks by block
		widgets.
		*/
		lineBlockAt(pos) {
			return this.viewState.lineBlockAt(pos);
		}
		/**
		The editor's total content height.
		*/
		get contentHeight() {
			return this.viewState.contentHeight;
		}
		/**
		Move a cursor position by [grapheme
		cluster](https://codemirror.net/6/docs/ref/#state.findClusterBreak). `forward` determines whether
		the motion is away from the line start, or towards it. In
		bidirectional text, the line is traversed in visual order, using
		the editor's [text direction](https://codemirror.net/6/docs/ref/#view.EditorView.textDirection).
		When the start position was the last one on the line, the
		returned position will be across the line break. If there is no
		further line, the original position is returned.
		
		By default, this method moves over a single cluster. The
		optional `by` argument can be used to move across more. It will
		be called with the first cluster as argument, and should return
		a predicate that determines, for each subsequent cluster,
		whether it should also be moved over.
		*/
		moveByChar(start, forward, by) {
			return skipAtoms(this, start, moveByChar(this, start, forward, by));
		}
		/**
		Move a cursor position across the next group of either
		[letters](https://codemirror.net/6/docs/ref/#state.EditorState.charCategorizer) or non-letter
		non-whitespace characters.
		*/
		moveByGroup(start, forward) {
			return skipAtoms(this, start, moveByChar(this, start, forward, (initial) => byGroup(this, start.head, initial)));
		}
		/**
		**\[DEPRECATED]** Get the cursor position visually at the start
		or end of a line.
		*/
		visualLineSide(line, end) {
			return end ? EditorSelection.cursor(line.to, 1) : EditorSelection.cursor(line.from, -1);
		}
		/**
		Move to the next line boundary in the given direction. If
		`includeWrap` is true, line wrapping is on, and there is a
		further wrap point on the current line, the wrap point will be
		returned. Otherwise this function will return the start or end
		of the line.
		*/
		moveToLineBoundary(start, forward, includeWrap = true) {
			return moveToLineBoundary(this, start, forward, includeWrap);
		}
		/**
		Move a cursor position vertically. When `distance` isn't given,
		it defaults to moving to the next line (including wrapped
		lines). Otherwise, `distance` should provide a positive distance
		in pixels.
		
		When `start` has a
		[`goalColumn`](https://codemirror.net/6/docs/ref/#state.SelectionRange.goalColumn), the vertical
		motion will use that as a target horizontal position. Otherwise,
		the cursor's own horizontal position is used. The returned
		cursor will have its goal column set to whichever column was
		used.
		*/
		moveVertically(start, forward, distance) {
			return skipAtoms(this, start, moveVertically(this, start, forward, distance));
		}
		/**
		Find the DOM parent node and offset (child offset if `node` is
		an element, character offset when it is a text node) at the
		given document position.
		
		Note that for positions that aren't currently in
		`visibleRanges`, the resulting DOM position isn't necessarily
		meaningful (it may just point before or after a placeholder
		element).
		*/
		domAtPos(pos, side = 1) {
			return this.docView.domAtPos(pos, side);
		}
		/**
		Find the document position at the given DOM node. Can be useful
		for associating positions with DOM events. Will raise an error
		when `node` isn't part of the editor content.
		*/
		posAtDOM(node, offset = 0) {
			return this.docView.posFromDOM(node, offset);
		}
		posAtCoords(coords, precise = true) {
			this.readMeasured();
			let found = posAtCoords(this, coords, precise);
			return found && found.pos;
		}
		posAndSideAtCoords(coords, precise = true) {
			this.readMeasured();
			return posAtCoords(this, coords, precise);
		}
		/**
		Get the screen coordinates at the given document position.
		`side` determines whether the coordinates are based on the
		element before (-1) or after (1) the position (if no element is
		available on the given side, the method will transparently use
		another strategy to get reasonable coordinates).
		*/
		coordsAtPos(pos, side = 1) {
			this.readMeasured();
			let line = this.state.doc.lineAt(pos), order = this.bidiSpans(line);
			let span = order[BidiSpan.find(order, pos - line.from, -1, side)];
			if (line.length && (pos == line.from && side < 0 || pos == line.to && side > 0) && span.dir != this.textDirectionAt(line.from)) {
				if (pos == line.to) {
					pos = line.from + span.from;
					side = 1;
				} else {
					pos = line.from + span.to;
					side = -1;
				}
			}
			return this.docView.coordsAt(pos, side, span.dir == Direction.RTL);
		}
		/**
		Return the rectangle around a given character. If `pos` does not
		point in front of a character that is in the viewport and
		rendered (i.e. not replaced, not a line break), this will return
		null. For space characters that are a line wrap point, this will
		return the position before the line break.
		*/
		coordsForChar(pos) {
			this.readMeasured();
			return this.docView.coordsForChar(pos);
		}
		/**
		The default width of a character in the editor. May not
		accurately reflect the width of all characters (given variable
		width fonts or styling of invididual ranges).
		*/
		get defaultCharacterWidth() {
			return this.viewState.heightOracle.charWidth;
		}
		/**
		The default height of a line in the editor. May not be accurate
		for all lines.
		*/
		get defaultLineHeight() {
			return this.viewState.heightOracle.lineHeight;
		}
		/**
		The text direction
		([`direction`](https://developer.mozilla.org/en-US/docs/Web/CSS/direction)
		CSS property) of the editor's content element.
		*/
		get textDirection() {
			return this.viewState.defaultTextDirection;
		}
		/**
		Find the text direction of the block at the given position, as
		assigned by CSS. If
		[`perLineTextDirection`](https://codemirror.net/6/docs/ref/#view.EditorView^perLineTextDirection)
		isn't enabled, or the given position is outside of the viewport,
		this will always return the same as
		[`textDirection`](https://codemirror.net/6/docs/ref/#view.EditorView.textDirection). Note that
		this may trigger a DOM layout.
		*/
		textDirectionAt(pos) {
			if (!this.state.facet(perLineTextDirection) || pos < this.viewport.from || pos > this.viewport.to) return this.textDirection;
			this.readMeasured();
			return this.docView.textDirectionAt(pos);
		}
		/**
		Whether this editor [wraps lines](https://codemirror.net/6/docs/ref/#view.EditorView.lineWrapping)
		(as determined by the
		[`white-space`](https://developer.mozilla.org/en-US/docs/Web/CSS/white-space)
		CSS property of its content element).
		*/
		get lineWrapping() {
			return this.viewState.heightOracle.lineWrapping;
		}
		/**
		Returns the bidirectional text structure of the given line
		(which should be in the current document) as an array of span
		objects. The order of these spans matches the [text
		direction](https://codemirror.net/6/docs/ref/#view.EditorView.textDirection)—if that is
		left-to-right, the leftmost spans come first, otherwise the
		rightmost spans come first.
		*/
		bidiSpans(line) {
			if (line.length > MaxBidiLine) return trivialOrder(line.length);
			let dir = this.textDirectionAt(line.from), isolates;
			for (let entry of this.bidiCache) if (entry.from == line.from && entry.dir == dir && (entry.fresh || isolatesEq(entry.isolates, isolates = getIsolatedRanges(this, line)))) return entry.order;
			if (!isolates) isolates = getIsolatedRanges(this, line);
			let order = computeOrder(line.text, dir, isolates);
			this.bidiCache.push(new CachedOrder(line.from, line.to, dir, isolates, true, order));
			return order;
		}
		/**
		Check whether the editor has focus.
		*/
		get hasFocus() {
			var _a;
			return (this.dom.ownerDocument.hasFocus() || browser.safari && ((_a = this.inputState) === null || _a === void 0 ? void 0 : _a.lastContextMenu) > Date.now() - 3e4) && this.root.activeElement == this.contentDOM;
		}
		/**
		Put focus on the editor.
		*/
		focus() {
			this.observer.ignore(() => {
				focusPreventScroll(this.contentDOM);
				this.docView.updateSelection();
			});
		}
		/**
		Update the [root](https://codemirror.net/6/docs/ref/##view.EditorViewConfig.root) in which the editor lives. This is only
		necessary when moving the editor's existing DOM to a new window or shadow root.
		*/
		setRoot(root) {
			if (this._root != root) {
				this._root = root;
				this.observer.setWindow((root.nodeType == 9 ? root : root.ownerDocument).defaultView || window);
				this.mountStyles();
			}
		}
		/**
		Clean up this editor view, removing its element from the
		document, unregistering event handlers, and notifying
		plugins. The view instance can no longer be used after
		calling this.
		*/
		destroy() {
			if (this.root.activeElement == this.contentDOM) this.contentDOM.blur();
			for (let plugin of this.plugins) plugin.destroy(this);
			this.plugins = [];
			this.inputState.destroy();
			this.docView.destroy();
			this.dom.remove();
			this.observer.destroy();
			this.win.clearTimeout(this.clearAnnouncement);
			if (this.measureScheduled > -1) this.win.cancelAnimationFrame(this.measureScheduled);
			this.destroyed = true;
		}
		/**
		Returns an effect that can be
		[added](https://codemirror.net/6/docs/ref/#state.TransactionSpec.effects) to a transaction to
		cause it to scroll the given position or range into view.
		*/
		static scrollIntoView(pos, options = {}) {
			var _a, _b, _c, _d;
			return scrollIntoView.of(new ScrollTarget(typeof pos == "number" ? EditorSelection.cursor(pos) : pos, (_a = options.y) !== null && _a !== void 0 ? _a : "nearest", (_b = options.x) !== null && _b !== void 0 ? _b : "nearest", (_c = options.yMargin) !== null && _c !== void 0 ? _c : 5, (_d = options.xMargin) !== null && _d !== void 0 ? _d : 5));
		}
		/**
		Return an effect that resets the editor to its current (at the
		time this method was called) scroll position. Note that this
		only affects the editor's own scrollable element, not parents.
		See also
		[`EditorViewConfig.scrollTo`](https://codemirror.net/6/docs/ref/#view.EditorViewConfig.scrollTo).
		
		The effect should be used with a document identical to the one
		it was created for. Failing to do so is not an error, but may
		not scroll to the expected position. You can
		[map](https://codemirror.net/6/docs/ref/#state.StateEffect.map) the effect to account for changes.
		*/
		scrollSnapshot() {
			let { scrollTop, scrollLeft } = this.scrollDOM;
			let ref = this.viewState.scrollAnchorAt(scrollTop);
			return scrollIntoView.of(new ScrollTarget(EditorSelection.cursor(ref.from), "start", "start", ref.top - scrollTop, scrollLeft, true));
		}
		/**
		Enable or disable tab-focus mode, which disables key bindings
		for Tab and Shift-Tab, letting the browser's default
		focus-changing behavior go through instead. This is useful to
		prevent trapping keyboard users in your editor.
		
		Without argument, this toggles the mode. With a boolean, it
		enables (true) or disables it (false). Given a number, it
		temporarily enables the mode until that number of milliseconds
		have passed or another non-Tab key is pressed.
		*/
		setTabFocusMode(to) {
			if (to == null) this.inputState.tabFocusMode = this.inputState.tabFocusMode < 0 ? 0 : -1;
			else if (typeof to == "boolean") this.inputState.tabFocusMode = to ? 0 : -1;
			else if (this.inputState.tabFocusMode != 0) this.inputState.tabFocusMode = Date.now() + to;
		}
		/**
		Returns an extension that can be used to add DOM event handlers.
		The value should be an object mapping event names to handler
		functions. For any given event, such functions are ordered by
		extension precedence, and the first handler to return true will
		be assumed to have handled that event, and no other handlers or
		built-in behavior will be activated for it. These are registered
		on the [content element](https://codemirror.net/6/docs/ref/#view.EditorView.contentDOM), except
		for `scroll` handlers, which will be called any time the
		editor's [scroll element](https://codemirror.net/6/docs/ref/#view.EditorView.scrollDOM) or one of
		its parent nodes is scrolled.
		*/
		static domEventHandlers(handlers) {
			return ViewPlugin.define(() => ({}), { eventHandlers: handlers });
		}
		/**
		Create an extension that registers DOM event observers. Contrary
		to event [handlers](https://codemirror.net/6/docs/ref/#view.EditorView^domEventHandlers),
		observers can't be prevented from running by a higher-precedence
		handler returning true. They also don't prevent other handlers
		and observers from running when they return true, and should not
		call `preventDefault`.
		*/
		static domEventObservers(observers) {
			return ViewPlugin.define(() => ({}), { eventObservers: observers });
		}
		/**
		Create a theme extension. The first argument can be a
		[`style-mod`](https://code.haverbeke.berlin/marijn/style-mod#documentation)
		style spec providing the styles for the theme. These will be
		prefixed with a generated class for the style.
		
		Because the selectors will be prefixed with a scope class, rule
		that directly match the editor's [wrapper
		element](https://codemirror.net/6/docs/ref/#view.EditorView.dom)—to which the scope class will be
		added—need to be explicitly differentiated by adding an `&` to
		the selector for that element—for example
		`&.cm-focused`.
		
		When `dark` is set to true, the theme will be marked as dark,
		which will cause the `&dark` rules from [base
		themes](https://codemirror.net/6/docs/ref/#view.EditorView^baseTheme) to be used (as opposed to
		`&light` when a light theme is active).
		*/
		static theme(spec, options) {
			let prefix = StyleModule.newName();
			let result = [theme.of(prefix), styleModule.of(buildTheme(`.${prefix}`, spec))];
			if (options && options.dark) result.push(darkTheme.of(true));
			return result;
		}
		/**
		Create an extension that adds styles to the base theme. Like
		with [`theme`](https://codemirror.net/6/docs/ref/#view.EditorView^theme), use `&` to indicate the
		place of the editor wrapper element when directly targeting
		that. You can also use `&dark` or `&light` instead to only
		target editors with a dark or light theme.
		*/
		static baseTheme(spec) {
			return Prec.lowest(styleModule.of(buildTheme("." + baseThemeID, spec, lightDarkIDs)));
		}
		/**
		Retrieve an editor view instance from the view's DOM
		representation.
		*/
		static findFromDOM(dom) {
			var _a;
			let content = dom.querySelector(".cm-content");
			let tile = content && Tile.get(content) || Tile.get(dom);
			return ((_a = tile === null || tile === void 0 ? void 0 : tile.root) === null || _a === void 0 ? void 0 : _a.view) || null;
		}
	};
	/**
	Facet to add a [style
	module](https://code.haverbeke.berlin/marijn/style-mod#documentation) to
	an editor view. The view will ensure that the module is
	mounted in its [document
	root](https://codemirror.net/6/docs/ref/#view.EditorView.constructor^config.root).
	*/
	EditorView.styleModule = styleModule;
	/**
	An input handler can override the way changes to the editable
	DOM content are handled. Handlers are passed the document
	positions between which the change was found, and the new
	content. When one returns true, no further input handlers are
	called and the default behavior is prevented.
	
	The `insert` argument can be used to get the default transaction
	that would be applied for this input. This can be useful when
	dispatching the custom behavior as a separate transaction.
	*/
	EditorView.inputHandler = inputHandler;
	/**
	Functions provided in this facet will be used to transform text
	pasted or dropped into the editor.
	*/
	EditorView.clipboardInputFilter = clipboardInputFilter;
	/**
	Transform text copied or dragged from the editor.
	*/
	EditorView.clipboardOutputFilter = clipboardOutputFilter;
	/**
	Scroll handlers can override how things are scrolled into view.
	If they return `true`, no further handling happens for the
	scrolling. If they return false, the default scroll behavior is
	applied. Scroll handlers should never initiate editor updates.
	*/
	EditorView.scrollHandler = scrollHandler;
	/**
	This facet can be used to provide functions that create effects
	to be dispatched when the editor's focus state changes.
	*/
	EditorView.focusChangeEffect = focusChangeEffect;
	/**
	By default, the editor assumes all its content has the same
	[text direction](https://codemirror.net/6/docs/ref/#view.Direction). Configure this with a `true`
	value to make it read the text direction of every (rendered)
	line separately.
	*/
	EditorView.perLineTextDirection = perLineTextDirection;
	/**
	Allows you to provide a function that should be called when the
	library catches an exception from an extension (mostly from view
	plugins, but may be used by other extensions to route exceptions
	from user-code-provided callbacks). This is mostly useful for
	debugging and logging. See [`logException`](https://codemirror.net/6/docs/ref/#view.logException).
	*/
	EditorView.exceptionSink = exceptionSink;
	/**
	A facet that can be used to register a function to be called
	every time the view updates.
	*/
	EditorView.updateListener = updateListener;
	/**
	Facet that controls whether the editor content DOM is editable.
	When its highest-precedence value is `false`, the element will
	not have its `contenteditable` attribute set. (Note that this
	doesn't affect API calls that change the editor content, even
	when those are bound to keys or buttons. See the
	[`readOnly`](https://codemirror.net/6/docs/ref/#state.EditorState.readOnly) facet for that.)
	*/
	EditorView.editable = editable;
	/**
	Allows you to influence the way mouse selection happens. The
	functions in this facet will be called for a `mousedown` event
	on the editor, and can return an object that overrides the way a
	selection is computed from that mouse click or drag.
	*/
	EditorView.mouseSelectionStyle = mouseSelectionStyle;
	/**
	Facet used to configure whether a given selection drag event
	should move or copy the selection. The given predicate will be
	called with the `mousedown` event, and can return `true` when
	the drag should move the content.
	*/
	EditorView.dragMovesSelection = dragMovesSelection$1;
	/**
	Facet used to configure whether a given selecting click adds a
	new range to the existing selection or replaces it entirely. The
	default behavior is to check `event.metaKey` on macOS, and
	`event.ctrlKey` elsewhere.
	*/
	EditorView.clickAddsSelectionRange = clickAddsSelectionRange;
	/**
	A facet that determines which [decorations](https://codemirror.net/6/docs/ref/#view.Decoration)
	are shown in the view. Decorations can be provided in two
	ways—directly, or via a function that takes an editor view.
	
	Only decoration sets provided directly are allowed to influence
	the editor's vertical layout structure. The ones provided as
	functions are called _after_ the new viewport has been computed,
	and thus **must not** introduce block widgets or replacing
	decorations that cover line breaks.
	
	If you want decorated ranges to behave like atomic units for
	cursor motion and deletion purposes, also provide the range set
	containing the decorations to
	[`EditorView.atomicRanges`](https://codemirror.net/6/docs/ref/#view.EditorView^atomicRanges).
	*/
	EditorView.decorations = decorations;
	/**
	[Block wrappers](https://codemirror.net/6/docs/ref/#view.BlockWrapper) provide a way to add DOM
	structure around editor lines and block widgets. Sets of
	wrappers are provided in a similar way to decorations, and are
	nested in a similar way when they overlap. A wrapper affects all
	lines and block widgets that start inside its range.
	*/
	EditorView.blockWrappers = blockWrappers;
	/**
	Facet that works much like
	[`decorations`](https://codemirror.net/6/docs/ref/#view.EditorView^decorations), but puts its
	inputs at the very bottom of the precedence stack, meaning mark
	decorations provided here will only be split by other, partially
	overlapping `outerDecorations` ranges, and wrap around all
	regular decorations. Use this for mark elements that should, as
	much as possible, remain in one piece.
	*/
	EditorView.outerDecorations = outerDecorations;
	/**
	Used to provide ranges that should be treated as atoms as far as
	cursor motion is concerned. This causes methods like
	[`moveByChar`](https://codemirror.net/6/docs/ref/#view.EditorView.moveByChar) and
	[`moveVertically`](https://codemirror.net/6/docs/ref/#view.EditorView.moveVertically) (and the
	commands built on top of them) to skip across such regions when
	a selection endpoint would enter them. This does _not_ prevent
	direct programmatic [selection
	updates](https://codemirror.net/6/docs/ref/#state.TransactionSpec.selection) from moving into such
	regions.
	*/
	EditorView.atomicRanges = atomicRanges;
	/**
	When range decorations add a `unicode-bidi: isolate` style, they
	should also include a
	[`bidiIsolate`](https://codemirror.net/6/docs/ref/#view.MarkDecorationSpec.bidiIsolate) property
	in their decoration spec, and be exposed through this facet, so
	that the editor can compute the proper text order. (Other values
	for `unicode-bidi`, except of course `normal`, are not
	supported.)
	*/
	EditorView.bidiIsolatedRanges = bidiIsolatedRanges;
	/**
	Can be used to specify the distance that scrolling cursor into
	view keeps it away from the sides of the editor, either as a
	single pixel number or two different values for the different
	axes. Defaults to 5 pixels on both axes.
	*/
	EditorView.cursorScrollMargin = /*@__PURE__*/ Facet.define({ combine: (inputs) => {
		let x = 5, y = 5;
		for (let i of inputs) if (typeof i == "number") x = y = i;
		else ({x, y} = i);
		return {
			x,
			y
		};
	} });
	/**
	Facet that allows extensions to inform the editor that they are
	covering a margin of the content at some side, to make it avoid
	displaying something that should be in view below that margin.
	
	The numbers provided should be screen coordinates positions up
	to which the content is covered at the given side. For example,
	a gutter at the left of the editor should provide the right side
	of its bounding rectangle in the `left` property.
	
	`elt` should hold the element doing the covering, or some other
	element in the same scrollable parent.
	*/
	EditorView.coveredMargins = coveredMargins;
	/**
	**Deprecated.** The old, flawed way to express
	[`coveredMargins`](https://codemirror.net/6/docs/ref/#view.EditorView^coveredMargins). Reserves
	space around the sides of the scrolling element that should be
	considered invisible. Not to be confused with
	[`cursorScrollMargin`](https://codemirror.net/6/docs/ref/#view.EditorView^cursorScrollMargin).
	*/
	EditorView.scrollMargins = scrollMargins;
	/**
	This facet records whether a dark theme is active. The extension
	returned by [`theme`](https://codemirror.net/6/docs/ref/#view.EditorView^theme) automatically
	includes an instance of this when the `dark` option is set to
	true.
	*/
	EditorView.darkTheme = darkTheme;
	/**
	Provides a Content Security Policy nonce to use when creating
	the style sheets for the editor. Holds the empty string when no
	nonce has been provided.
	*/
	EditorView.cspNonce = /*@__PURE__*/ Facet.define({ combine: (values) => values.length ? values[0] : "" });
	/**
	Facet that provides additional DOM attributes for the editor's
	editable DOM element.
	*/
	EditorView.contentAttributes = contentAttributes;
	/**
	Facet that provides DOM attributes for the editor's outer
	element.
	*/
	EditorView.editorAttributes = editorAttributes;
	/**
	An extension that enables line wrapping in the editor (by
	setting CSS `white-space` to `pre-wrap` in the content).
	*/
	EditorView.lineWrapping = /*@__PURE__*/ EditorView.contentAttributes.of({ "class": "cm-lineWrapping" });
	/**
	State effect used to include screen reader announcements in a
	transaction. These will be added to the DOM in a visually hidden
	element with `aria-live="polite"` set, and should be used to
	describe effects that are visually obvious but may not be
	noticed by screen reader users (such as moving to the next
	search match).
	*/
	EditorView.announce = /*@__PURE__*/ StateEffect.define();
	const MaxBidiLine = 4096;
	const BadMeasure = {};
	var CachedOrder = class CachedOrder {
		constructor(from, to, dir, isolates, fresh, order) {
			this.from = from;
			this.to = to;
			this.dir = dir;
			this.isolates = isolates;
			this.fresh = fresh;
			this.order = order;
		}
		static update(cache, changes) {
			if (changes.empty && !cache.some((c) => c.fresh)) return cache;
			let result = [], lastDir = cache.length ? cache[cache.length - 1].dir : Direction.LTR;
			for (let i = Math.max(0, cache.length - 10); i < cache.length; i++) {
				let entry = cache[i];
				if (entry.dir == lastDir && !changes.touchesRange(entry.from, entry.to)) result.push(new CachedOrder(changes.mapPos(entry.from, 1), changes.mapPos(entry.to, -1), entry.dir, entry.isolates, false, entry.order));
			}
			return result;
		}
	};
	function attrsFromFacet(view, facet, base) {
		for (let sources = view.state.facet(facet), i = sources.length - 1; i >= 0; i--) {
			let source = sources[i], value = typeof source == "function" ? source(view) : source;
			if (value) combineAttrs(value, base);
		}
		return base;
	}
	const currentPlatform = browser.mac ? "mac" : browser.windows ? "win" : browser.linux ? "linux" : "key";
	function normalizeKeyName(name, platform) {
		const parts = name.split(/-(?!$)/);
		let result = parts[parts.length - 1];
		if (result == "Space") result = " ";
		let alt, ctrl, shift, meta;
		for (let i = 0; i < parts.length - 1; ++i) {
			const mod = parts[i];
			if (/^(cmd|meta|m)$/i.test(mod)) meta = true;
			else if (/^a(lt)?$/i.test(mod)) alt = true;
			else if (/^(c|ctrl|control)$/i.test(mod)) ctrl = true;
			else if (/^s(hift)?$/i.test(mod)) shift = true;
			else if (/^mod$/i.test(mod)) {
				if (platform == "mac") meta = true;
				else ctrl = true;
			} else throw new Error("Unrecognized modifier name: " + mod);
		}
		if (alt) result = "Alt-" + result;
		if (ctrl) result = "Ctrl-" + result;
		if (meta) result = "Meta-" + result;
		if (shift) result = "Shift-" + result;
		return result;
	}
	function modifiers(name, event, shift) {
		if (event.altKey) name = "Alt-" + name;
		if (event.ctrlKey) name = "Ctrl-" + name;
		if (event.metaKey) name = "Meta-" + name;
		if (shift !== false && event.shiftKey) name = "Shift-" + name;
		return name;
	}
	const handleKeyEvents = /*@__PURE__*/ Prec.default(/*@__PURE__*/ EditorView.domEventHandlers({ keydown(event, view) {
		return runHandlers(getKeymap(view.state), event, view, "editor");
	} }));
	/**
	Facet used for registering keymaps.
	
	You can add multiple keymaps to an editor. Their priorities
	determine their precedence (the ones specified early or with high
	priority get checked first). When a handler has returned `true`
	for a given key, no further handlers are called.
	*/
	const keymap = /*@__PURE__*/ Facet.define({ enables: handleKeyEvents });
	const Keymaps = /*@__PURE__*/ new WeakMap();
	function getKeymap(state) {
		let bindings = state.facet(keymap);
		let map = Keymaps.get(bindings);
		if (!map) Keymaps.set(bindings, map = buildKeymap(bindings.reduce((a, b) => a.concat(b), [])));
		return map;
	}
	let storedPrefix = null;
	const PrefixTimeout = 4e3;
	function buildKeymap(bindings, platform = currentPlatform) {
		let bound = Object.create(null);
		let isPrefix = Object.create(null);
		let checkPrefix = (name, is) => {
			let current = isPrefix[name];
			if (current == null) isPrefix[name] = is;
			else if (current != is) throw new Error("Key binding " + name + " is used both as a regular binding and as a multi-stroke prefix");
		};
		let add = (scope, key, command, preventDefault, stopPropagation) => {
			var _a, _b;
			let scopeObj = bound[scope] || (bound[scope] = Object.create(null));
			let parts = key.split(/ (?!$)/).map((k) => normalizeKeyName(k, platform));
			for (let i = 1; i < parts.length; i++) {
				let prefix = parts.slice(0, i).join(" ");
				checkPrefix(prefix, true);
				if (!scopeObj[prefix]) scopeObj[prefix] = {
					preventDefault: true,
					stopPropagation: false,
					run: [(view) => {
						let ourObj = storedPrefix = {
							view,
							prefix,
							scope
						};
						setTimeout(() => {
							if (storedPrefix == ourObj) storedPrefix = null;
						}, PrefixTimeout);
						return true;
					}]
				};
			}
			let full = parts.join(" ");
			checkPrefix(full, false);
			let binding = scopeObj[full] || (scopeObj[full] = {
				preventDefault: false,
				stopPropagation: false,
				run: ((_b = (_a = scopeObj._any) === null || _a === void 0 ? void 0 : _a.run) === null || _b === void 0 ? void 0 : _b.slice()) || []
			});
			if (command) binding.run.push(command);
			if (preventDefault) binding.preventDefault = true;
			if (stopPropagation) binding.stopPropagation = true;
		};
		for (let b of bindings) {
			let scopes = b.scope ? b.scope.split(" ") : ["editor"];
			if (b.any) for (let scope of scopes) {
				let scopeObj = bound[scope] || (bound[scope] = Object.create(null));
				if (!scopeObj._any) scopeObj._any = {
					preventDefault: false,
					stopPropagation: false,
					run: []
				};
				let { any } = b;
				for (let key in scopeObj) scopeObj[key].run.push((view) => any(view, currentKeyEvent));
			}
			let name = b[platform] || b.key;
			if (!name) continue;
			for (let scope of scopes) {
				add(scope, name, b.run, b.preventDefault, b.stopPropagation);
				if (b.shift) add(scope, "Shift-" + name, b.shift, b.preventDefault, b.stopPropagation);
			}
		}
		return bound;
	}
	let currentKeyEvent = null;
	function runHandlers(map, event, view, scope) {
		currentKeyEvent = event;
		let name = keyName(event);
		let isChar = codePointSize(codePointAt(name, 0)) == name.length && name != " ";
		let prefix = "", handled = false, prevented = false, stopPropagation = false;
		if (storedPrefix && storedPrefix.view == view && storedPrefix.scope == scope) {
			prefix = storedPrefix.prefix + " ";
			if (modifierCodes.indexOf(event.keyCode) < 0) {
				prevented = true;
				storedPrefix = null;
			}
		}
		let ran = /* @__PURE__ */ new Set();
		let runFor = (binding) => {
			if (binding) {
				for (let cmd of binding.run) if (!ran.has(cmd)) {
					ran.add(cmd);
					if (cmd(view)) {
						if (binding.stopPropagation) stopPropagation = true;
						return true;
					}
				}
				if (binding.preventDefault) {
					if (binding.stopPropagation) stopPropagation = true;
					prevented = true;
				}
			}
			return false;
		};
		let scopeObj = map[scope], baseName, shiftName;
		if (scopeObj) {
			if (runFor(scopeObj[prefix + modifiers(name, event, !isChar)])) handled = true;
			else if (isChar && (event.altKey || event.metaKey || event.ctrlKey) && !(browser.windows && event.ctrlKey && event.altKey) && !(browser.mac && event.altKey && !(event.ctrlKey || event.metaKey)) && (baseName = base[event.keyCode]) && baseName != name) {
				if (runFor(scopeObj[prefix + modifiers(baseName, event, true)])) handled = true;
				else if (event.shiftKey && (shiftName = shift[event.keyCode]) != name && shiftName != baseName && runFor(scopeObj[prefix + modifiers(shiftName, event, false)])) handled = true;
			} else if (isChar && event.shiftKey && runFor(scopeObj[prefix + modifiers(name, event, true)])) handled = true;
			if (!handled && runFor(scopeObj._any)) handled = true;
		}
		if (prevented) handled = true;
		if (handled && stopPropagation) event.stopPropagation();
		currentKeyEvent = null;
		return handled;
	}
	const drawMainRange = !browser.ios;
	const selectionBg = browser.gecko && browser.gecko_version == 153 ? "#ffffff01" : "transparent";
	({ ...drawMainRange ? { "& ::selection, &::selection": { backgroundColor: `${selectionBg} !important` } } : {} }), { ...drawMainRange ? { "&::selection, & ::selection": { backgroundColor: "Highlight !important" } } : {} };
	/x/.unicode;
	/**
	Mark lines that have a cursor on them with the `"cm-activeLine"`
	DOM class.
	*/
	function highlightActiveLine() {
		return activeLineHighlighter;
	}
	const lineDeco = /*@__PURE__*/ Decoration.line({ class: "cm-activeLine" });
	const activeLineHighlighter = /*@__PURE__*/ ViewPlugin.fromClass(class {
		constructor(view) {
			this.decorations = this.getDeco(view);
		}
		update(update) {
			if (update.docChanged || update.selectionSet) this.decorations = this.getDeco(update.view);
		}
		getDeco(view) {
			let lastLineStart = -1, deco = [];
			for (let r of view.state.selection.ranges) {
				let line = view.lineBlockAt(r.head);
				if (line.from > lastLineStart) {
					deco.push(lineDeco.range(line.from));
					lastLineStart = line.from;
				}
			}
			return Decoration.set(deco);
		}
	}, { decorations: (v) => v.decorations });
	/**
	A gutter marker represents a bit of information attached to a line
	in a specific gutter. Your own custom markers have to extend this
	class.
	*/
	var GutterMarker = class extends RangeValue {
		/**
		@internal
		*/
		compare(other) {
			return this == other || this.constructor == other.constructor && this.eq(other);
		}
		/**
		Compare this marker to another marker of the same type.
		*/
		eq(other) {
			return false;
		}
		/**
		Called if the marker has a `toDOM` method and its representation
		was removed from a gutter.
		*/
		destroy(dom) {}
	};
	GutterMarker.prototype.elementClass = "";
	GutterMarker.prototype.toDOM = void 0;
	GutterMarker.prototype.mapMode = MapMode.TrackBefore;
	GutterMarker.prototype.startSide = GutterMarker.prototype.endSide = -1;
	GutterMarker.prototype.point = true;
	/**
	Facet used to add a class to all gutter elements for a given line.
	Markers given to this facet should _only_ define an
	[`elementclass`](https://codemirror.net/6/docs/ref/#view.GutterMarker.elementClass), not a
	[`toDOM`](https://codemirror.net/6/docs/ref/#view.GutterMarker.toDOM) (or the marker will appear
	in all gutters for the line).
	*/
	const gutterLineClass = /*@__PURE__*/ Facet.define();
	/**
	Facet used to add a class to all gutter elements next to a widget.
	Should not provide widgets with a `toDOM` method.
	*/
	const gutterWidgetClass = /*@__PURE__*/ Facet.define();
	const activeGutters = /*@__PURE__*/ Facet.define();
	const unfixGutters = /*@__PURE__*/ Facet.define({ combine: (values) => values.some((x) => x) });
	/**
	The gutter-drawing plugin is automatically enabled when you add a
	gutter, but you can use this function to explicitly configure it.
	
	Unless `fixed` is explicitly set to `false`, the gutters are
	fixed, meaning they don't scroll along with the content
	horizontally (except on Internet Explorer, which doesn't support
	CSS [`position:
	sticky`](https://developer.mozilla.org/en-US/docs/Web/CSS/position#sticky)).
	*/
	function gutters(config) {
		let result = [gutterView];
		if (config && config.fixed === false) result.push(unfixGutters.of(true));
		return result;
	}
	const gutterView = /*@__PURE__*/ ViewPlugin.fromClass(class {
		constructor(view) {
			this.view = view;
			this.domAfter = null;
			this.prevViewport = view.viewport;
			this.dom = document.createElement("div");
			this.dom.className = "cm-gutters cm-gutters-before";
			this.dom.setAttribute("aria-hidden", "true");
			this.dom.style.minHeight = this.view.contentHeight / this.view.scaleY + "px";
			this.gutters = view.state.facet(activeGutters).map((conf) => new SingleGutterView(view, conf));
			this.fixed = !view.state.facet(unfixGutters);
			for (let gutter of this.gutters) if (gutter.config.side == "after") this.getDOMAfter().appendChild(gutter.dom);
			else this.dom.appendChild(gutter.dom);
			if (this.fixed) this.dom.style.position = "sticky";
			this.syncGutters(false);
			view.scrollDOM.insertBefore(this.dom, view.contentDOM);
		}
		getDOMAfter() {
			if (!this.domAfter) {
				this.domAfter = document.createElement("div");
				this.domAfter.className = "cm-gutters cm-gutters-after";
				this.domAfter.setAttribute("aria-hidden", "true");
				this.domAfter.style.minHeight = this.view.contentHeight / this.view.scaleY + "px";
				this.domAfter.style.position = this.fixed ? "sticky" : "";
				this.view.scrollDOM.appendChild(this.domAfter);
			}
			return this.domAfter;
		}
		update(update) {
			if (this.updateGutters(update)) {
				let vpA = this.prevViewport, vpB = update.view.viewport;
				let vpOverlap = Math.min(vpA.to, vpB.to) - Math.max(vpA.from, vpB.from);
				this.syncGutters(vpOverlap < (vpB.to - vpB.from) * .8);
			}
			if (update.geometryChanged) {
				let min = this.view.contentHeight / this.view.scaleY + "px";
				this.dom.style.minHeight = min;
				if (this.domAfter) this.domAfter.style.minHeight = min;
			}
			if (this.view.state.facet(unfixGutters) != !this.fixed) {
				this.fixed = !this.fixed;
				this.dom.style.position = this.fixed ? "sticky" : "";
				if (this.domAfter) this.domAfter.style.position = this.fixed ? "sticky" : "";
			}
			this.prevViewport = update.view.viewport;
		}
		syncGutters(detach) {
			let after = this.dom.nextSibling;
			if (detach) {
				this.dom.remove();
				if (this.domAfter) this.domAfter.remove();
			}
			let lineClasses = RangeSet.iter(this.view.state.facet(gutterLineClass), this.view.viewport.from);
			let classSet = [];
			let contexts = this.gutters.map((gutter) => new UpdateContext(gutter, this.view.viewport, -this.view.documentPadding.top));
			for (let line of this.view.viewportLineBlocks) {
				if (classSet.length) classSet = [];
				if (Array.isArray(line.type)) {
					let first = true;
					for (let b of line.type) if (b.type == BlockType.Text && first) {
						advanceCursor(lineClasses, classSet, b.from);
						for (let cx of contexts) cx.line(this.view, b, classSet);
						first = false;
					} else if (b.widget) for (let cx of contexts) cx.widget(this.view, b);
				} else if (line.type == BlockType.Text) {
					advanceCursor(lineClasses, classSet, line.from);
					for (let cx of contexts) cx.line(this.view, line, classSet);
				} else if (line.widget) for (let cx of contexts) cx.widget(this.view, line);
			}
			for (let cx of contexts) cx.finish();
			if (detach) {
				this.view.scrollDOM.insertBefore(this.dom, after);
				if (this.domAfter) this.view.scrollDOM.appendChild(this.domAfter);
			}
		}
		updateGutters(update) {
			let prev = update.startState.facet(activeGutters), cur = update.state.facet(activeGutters);
			let change = update.docChanged || update.heightChanged || update.viewportChanged || !RangeSet.eq(update.startState.facet(gutterLineClass), update.state.facet(gutterLineClass), update.view.viewport.from, update.view.viewport.to);
			if (prev == cur) {
				for (let gutter of this.gutters) if (gutter.update(update)) change = true;
			} else {
				change = true;
				let gutters = [];
				for (let conf of cur) {
					let known = prev.indexOf(conf);
					if (known < 0) gutters.push(new SingleGutterView(this.view, conf));
					else {
						this.gutters[known].update(update);
						gutters.push(this.gutters[known]);
					}
				}
				for (let g of this.gutters) {
					g.dom.remove();
					if (gutters.indexOf(g) < 0) g.destroy();
				}
				for (let g of gutters) if (g.config.side == "after") this.getDOMAfter().appendChild(g.dom);
				else this.dom.appendChild(g.dom);
				this.gutters = gutters;
			}
			return change;
		}
		destroy() {
			for (let view of this.gutters) view.destroy();
			this.dom.remove();
			if (this.domAfter) this.domAfter.remove();
		}
	}, { provide: (plugin) => EditorView.coveredMargins.of((view) => {
		var _a;
		let value = view.plugin(plugin);
		if (!value || value.gutters.length == 0 || !value.fixed) return null;
		let before = value.dom.getBoundingClientRect();
		let after = (_a = value.domAfter) === null || _a === void 0 ? void 0 : _a.getBoundingClientRect();
		return view.textDirection == Direction.LTR ? {
			left: before.right,
			right: after === null || after === void 0 ? void 0 : after.left,
			elt: value.dom
		} : {
			right: before.left,
			left: after === null || after === void 0 ? void 0 : after.right,
			elt: value.dom
		};
	}) });
	function asArray(val) {
		return Array.isArray(val) ? val : [val];
	}
	function advanceCursor(cursor, collect, pos) {
		while (cursor.value && cursor.from <= pos) {
			if (cursor.from == pos) collect.push(cursor.value);
			cursor.next();
		}
	}
	var UpdateContext = class {
		constructor(gutter, viewport, height) {
			this.gutter = gutter;
			this.height = height;
			this.i = 0;
			this.cursor = RangeSet.iter(gutter.markers, viewport.from);
		}
		addElement(view, block, markers) {
			let { gutter } = this, above = (block.top - this.height) / view.scaleY, height = block.height / view.scaleY;
			if (this.i == gutter.elements.length) {
				let newElt = new GutterElement(view, height, above, markers);
				gutter.elements.push(newElt);
				gutter.dom.appendChild(newElt.dom);
			} else gutter.elements[this.i].update(view, height, above, markers);
			this.height = block.bottom;
			this.i++;
		}
		line(view, line, extraMarkers) {
			let localMarkers = [];
			advanceCursor(this.cursor, localMarkers, line.from);
			if (extraMarkers.length) localMarkers = localMarkers.concat(extraMarkers);
			let forLine = this.gutter.config.lineMarker(view, line, localMarkers);
			if (forLine) localMarkers.unshift(forLine);
			let gutter = this.gutter;
			if (localMarkers.length == 0 && !gutter.config.renderEmptyElements) return;
			this.addElement(view, line, localMarkers);
		}
		widget(view, block) {
			let marker = this.gutter.config.widgetMarker(view, block.widget, block), markers = marker ? [marker] : null;
			for (let cls of view.state.facet(gutterWidgetClass)) {
				let marker = cls(view, block.widget, block);
				if (marker) (markers || (markers = [])).push(marker);
			}
			if (markers) this.addElement(view, block, markers);
		}
		finish() {
			let gutter = this.gutter;
			while (gutter.elements.length > this.i) {
				let last = gutter.elements.pop();
				gutter.dom.removeChild(last.dom);
				last.destroy();
			}
		}
	};
	var SingleGutterView = class {
		constructor(view, config) {
			this.view = view;
			this.config = config;
			this.elements = [];
			this.spacer = null;
			this.dom = document.createElement("div");
			this.dom.className = "cm-gutter" + (this.config.class ? " " + this.config.class : "");
			for (let prop in config.domEventHandlers) this.dom.addEventListener(prop, (event) => {
				let target = event.target, y;
				if (target != this.dom && this.dom.contains(target)) {
					while (target.parentNode != this.dom) target = target.parentNode;
					let rect = target.getBoundingClientRect();
					y = (rect.top + rect.bottom) / 2;
				} else y = event.clientY;
				let line = view.lineBlockAtHeight(y - view.documentTop);
				if (config.domEventHandlers[prop](view, line, event)) event.preventDefault();
			});
			this.markers = asArray(config.markers(view));
			if (config.initialSpacer) {
				this.spacer = new GutterElement(view, 0, 0, [config.initialSpacer(view)]);
				this.dom.appendChild(this.spacer.dom);
				this.spacer.dom.style.cssText += "visibility: hidden; pointer-events: none";
			}
		}
		update(update) {
			let prevMarkers = this.markers;
			this.markers = asArray(this.config.markers(update.view));
			if (this.spacer && this.config.updateSpacer) {
				let updated = this.config.updateSpacer(this.spacer.markers[0], update);
				if (updated != this.spacer.markers[0]) this.spacer.update(update.view, 0, 0, [updated]);
			}
			let vp = update.view.viewport;
			return !RangeSet.eq(this.markers, prevMarkers, vp.from, vp.to) || (this.config.lineMarkerChange ? this.config.lineMarkerChange(update) : false);
		}
		destroy() {
			for (let elt of this.elements) elt.destroy();
		}
	};
	var GutterElement = class {
		constructor(view, height, above, markers) {
			this.height = -1;
			this.above = 0;
			this.markers = [];
			this.dom = document.createElement("div");
			this.dom.className = "cm-gutterElement";
			this.update(view, height, above, markers);
		}
		update(view, height, above, markers) {
			if (this.height != height) {
				this.height = height;
				this.dom.style.height = height + "px";
			}
			if (this.above != above) this.dom.style.marginTop = (this.above = above) ? above + "px" : "";
			if (!sameMarkers(this.markers, markers)) this.setMarkers(view, markers);
		}
		setMarkers(view, markers) {
			let cls = "cm-gutterElement", domPos = this.dom.firstChild;
			for (let iNew = 0, iOld = 0;;) {
				let skipTo = iOld, marker = iNew < markers.length ? markers[iNew++] : null, matched = false;
				if (marker) {
					let c = marker.elementClass;
					if (c) cls += " " + c;
					for (let i = iOld; i < this.markers.length; i++) if (this.markers[i].compare(marker)) {
						skipTo = i;
						matched = true;
						break;
					}
				} else skipTo = this.markers.length;
				while (iOld < skipTo) {
					let next = this.markers[iOld++];
					if (next.toDOM) {
						next.destroy(domPos);
						let after = domPos.nextSibling;
						domPos.remove();
						domPos = after;
					}
				}
				if (!marker) break;
				if (marker.toDOM) {
					if (matched) domPos = domPos.nextSibling;
					else this.dom.insertBefore(marker.toDOM(view), domPos);
				}
				if (matched) iOld++;
			}
			this.dom.className = cls;
			this.markers = markers;
		}
		destroy() {
			this.setMarkers(null, []);
		}
	};
	function sameMarkers(a, b) {
		if (a.length != b.length) return false;
		for (let i = 0; i < a.length; i++) if (!a[i].compare(b[i])) return false;
		return true;
	}
	/**
	Facet used to provide markers to the line number gutter.
	*/
	const lineNumberMarkers = /*@__PURE__*/ Facet.define();
	/**
	Facet used to create markers in the line number gutter next to widgets.
	*/
	const lineNumberWidgetMarker = /*@__PURE__*/ Facet.define();
	const lineNumberConfig = /*@__PURE__*/ Facet.define({ combine(values) {
		return combineConfig(values, {
			formatNumber: String,
			domEventHandlers: {}
		}, { domEventHandlers(a, b) {
			let result = Object.assign({}, a);
			for (let event in b) {
				let exists = result[event], add = b[event];
				result[event] = exists ? (view, line, event) => exists(view, line, event) || add(view, line, event) : add;
			}
			return result;
		} });
	} });
	var NumberMarker = class extends GutterMarker {
		constructor(number) {
			super();
			this.number = number;
		}
		eq(other) {
			return this.number == other.number;
		}
		toDOM() {
			return document.createTextNode(this.number);
		}
	};
	function formatNumber(view, number) {
		return view.state.facet(lineNumberConfig).formatNumber(number, view.state);
	}
	const lineNumberGutter = /*@__PURE__*/ activeGutters.compute([lineNumberConfig], (state) => ({
		class: "cm-lineNumbers",
		renderEmptyElements: false,
		markers(view) {
			return view.state.facet(lineNumberMarkers);
		},
		lineMarker(view, line, others) {
			if (others.some((m) => m.toDOM)) return null;
			return new NumberMarker(formatNumber(view, view.state.doc.lineAt(line.from).number));
		},
		widgetMarker: (view, widget, block) => {
			for (let m of view.state.facet(lineNumberWidgetMarker)) {
				let result = m(view, widget, block);
				if (result) return result;
			}
			return null;
		},
		lineMarkerChange: (update) => update.startState.facet(lineNumberConfig) != update.state.facet(lineNumberConfig),
		initialSpacer(view) {
			return new NumberMarker(formatNumber(view, maxLineNumber(view.state.doc.lines)));
		},
		updateSpacer(spacer, update) {
			let max = formatNumber(update.view, maxLineNumber(update.view.state.doc.lines));
			return max == spacer.number ? spacer : new NumberMarker(max);
		},
		domEventHandlers: state.facet(lineNumberConfig).domEventHandlers,
		side: "before"
	}));
	/**
	Create a line number gutter extension.
	*/
	function lineNumbers(config = {}) {
		return [
			lineNumberConfig.of(config),
			gutters(),
			lineNumberGutter
		];
	}
	function maxLineNumber(lines) {
		let last = 9;
		while (last < lines) last = last * 10 + 9;
		return last;
	}
	// node_modules/@lezer/common/dist/index.js
	/**
	The default maximum length of a `TreeBuffer` node.
	*/
	const DefaultBufferLength = 1024;
	let nextPropID = 0;
	var Range = class {
		constructor(from, to) {
			this.from = from;
			this.to = to;
		}
	};
	/**
	Each [node type](#common.NodeType) or [individual tree](#common.Tree)
	can have metadata associated with it in props. Instances of this
	class represent prop names.
	*/
	var NodeProp = class {
		/**
		Create a new node prop type.
		*/
		constructor(config = {}) {
			this.id = nextPropID++;
			this.perNode = !!config.perNode;
			this.deserialize = config.deserialize || (() => {
				throw new Error("This node type doesn't define a deserialize function");
			});
			this.combine = config.combine || null;
		}
		/**
		This is meant to be used with
		[`NodeSet.extend`](#common.NodeSet.extend) or
		[`LRParser.configure`](#lr.ParserConfig.props) to compute
		prop values for each node type in the set. Takes a [match
		object](#common.NodeType^match) or function that returns undefined
		if the node type doesn't get this prop, and the prop's value if
		it does.
		*/
		add(match) {
			if (this.perNode) throw new RangeError("Can't add per-node props to node types");
			if (typeof match != "function") match = NodeType.match(match);
			return (type) => {
				let result = match(type);
				return result === void 0 ? null : [this, result];
			};
		}
	};
	/**
	Prop that is used to describe matching delimiters. For opening
	delimiters, this holds an array of node names (written as a
	space-separated string when declaring this prop in a grammar)
	for the node types of closing delimiters that match it.
	*/
	NodeProp.closedBy = new NodeProp({ deserialize: (str) => str.split(" ") });
	/**
	The inverse of [`closedBy`](#common.NodeProp^closedBy). This is
	attached to closing delimiters, holding an array of node names
	of types of matching opening delimiters.
	*/
	NodeProp.openedBy = new NodeProp({ deserialize: (str) => str.split(" ") });
	/**
	Used to assign node types to groups (for example, all node
	types that represent an expression could be tagged with an
	`"Expression"` group).
	*/
	NodeProp.group = new NodeProp({ deserialize: (str) => str.split(" ") });
	/**
	Attached to nodes to indicate these should be
	[displayed](https://codemirror.net/docs/ref/#language.syntaxTree)
	in a bidirectional text isolate, so that direction-neutral
	characters on their sides don't incorrectly get associated with
	surrounding text. You'll generally want to set this for nodes
	that contain arbitrary text, like strings and comments, and for
	nodes that appear _inside_ arbitrary text, like HTML tags. When
	not given a value, in a grammar declaration, defaults to
	`"auto"`.
	*/
	NodeProp.isolate = new NodeProp({ deserialize: (value) => {
		if (value && value != "rtl" && value != "ltr" && value != "auto") throw new RangeError("Invalid value for isolate: " + value);
		return value || "auto";
	} });
	/**
	The hash of the [context](#lr.ContextTracker.constructor)
	that the node was parsed in, if any. Used to limit reuse of
	contextual nodes.
	*/
	NodeProp.contextHash = new NodeProp({ perNode: true });
	/**
	The distance beyond the end of the node that the tokenizer
	looked ahead for any of the tokens inside the node. (The LR
	parser only stores this when it is larger than 25, for
	efficiency reasons.)
	*/
	NodeProp.lookAhead = new NodeProp({ perNode: true });
	/**
	This per-node prop is used to replace a given node, or part of a
	node, with another tree. This is useful to include trees from
	different languages in mixed-language parsers.
	*/
	NodeProp.mounted = new NodeProp({ perNode: true });
	/**
	A mounted tree, which can be [stored](#common.NodeProp^mounted) on
	a tree node to indicate that parts of its content are
	represented by another tree.
	*/
	var MountedTree = class {
		constructor(tree, overlay, parser, bracketed = false) {
			this.tree = tree;
			this.overlay = overlay;
			this.parser = parser;
			this.bracketed = bracketed;
		}
		/**
		@internal
		*/
		static get(tree) {
			return tree && tree.props && tree.props[NodeProp.mounted.id];
		}
	};
	const noProps = Object.create(null);
	/**
	Each node in a syntax tree has a node type associated with it.
	*/
	var NodeType = class NodeType {
		/**
		@internal
		*/
		constructor(name, props, id, flags = 0) {
			this.name = name;
			this.props = props;
			this.id = id;
			this.flags = flags;
		}
		/**
		Define a node type.
		*/
		static define(spec) {
			let props = spec.props && spec.props.length ? Object.create(null) : noProps;
			let flags = (spec.top ? 1 : 0) | (spec.skipped ? 2 : 0) | (spec.error ? 4 : 0) | (spec.name == null ? 8 : 0);
			let type = new NodeType(spec.name || "", props, spec.id, flags);
			if (spec.props) for (let src of spec.props) {
				if (!Array.isArray(src)) src = src(type);
				if (src) {
					if (src[0].perNode) throw new RangeError("Can't store a per-node prop on a node type");
					props[src[0].id] = src[1];
				}
			}
			return type;
		}
		/**
		Retrieves a node prop for this type. Will return `undefined` if
		the prop isn't present on this node.
		*/
		prop(prop) {
			return this.props[prop.id];
		}
		/**
		True when this is the top node of a grammar.
		*/
		get isTop() {
			return (this.flags & 1) > 0;
		}
		/**
		True when this node is produced by a skip rule.
		*/
		get isSkipped() {
			return (this.flags & 2) > 0;
		}
		/**
		Indicates whether this is an error node.
		*/
		get isError() {
			return (this.flags & 4) > 0;
		}
		/**
		When true, this node type doesn't correspond to a user-declared
		named node, for example because it is used to cache repetition.
		*/
		get isAnonymous() {
			return (this.flags & 8) > 0;
		}
		/**
		Returns true when this node's name or one of its
		[groups](#common.NodeProp^group) matches the given string.
		*/
		is(name) {
			if (typeof name == "string") {
				if (this.name == name) return true;
				let group = this.prop(NodeProp.group);
				return group ? group.indexOf(name) > -1 : false;
			}
			return this.id == name;
		}
		/**
		Create a function from node types to arbitrary values by
		specifying an object whose property names are node or
		[group](#common.NodeProp^group) names. Often useful with
		[`NodeProp.add`](#common.NodeProp.add). You can put multiple
		names, separated by spaces, in a single property name to map
		multiple node names to a single value.
		*/
		static match(map) {
			let direct = Object.create(null);
			for (let prop in map) for (let name of prop.split(" ")) direct[name] = map[prop];
			return (node) => {
				for (let groups = node.prop(NodeProp.group), i = -1; i < (groups ? groups.length : 0); i++) {
					let found = direct[i < 0 ? node.name : groups[i]];
					if (found) return found;
				}
			};
		}
	};
	/**
	An empty dummy node type to use when no actual type is available.
	*/
	NodeType.none = new NodeType("", Object.create(null), 0, 8);
	/**
	A node set holds a collection of node types. It is used to
	compactly represent trees by storing their type ids, rather than a
	full pointer to the type object, in a numeric array. Each parser
	[has](#lr.LRParser.nodeSet) a node set, and [tree
	buffers](#common.TreeBuffer) can only store collections of nodes
	from the same set. A set can have a maximum of 2**16 (65536) node
	types in it, so that the ids fit into 16-bit typed array slots.
	*/
	var NodeSet = class NodeSet {
		/**
		Create a set with the given types. The `id` property of each
		type should correspond to its position within the array.
		*/
		constructor(types) {
			this.types = types;
			for (let i = 0; i < types.length; i++) if (types[i].id != i) throw new RangeError("Node type ids should correspond to array positions when creating a node set");
		}
		/**
		Create a copy of this set with some node properties added. The
		arguments to this method can be created with
		[`NodeProp.add`](#common.NodeProp.add).
		*/
		extend(...props) {
			let newTypes = [];
			for (let type of this.types) {
				let newProps = null;
				for (let source of props) {
					let add = source(type);
					if (add) {
						if (!newProps) newProps = Object.assign({}, type.props);
						let value = add[1], prop = add[0];
						if (prop.combine && prop.id in newProps) value = prop.combine(newProps[prop.id], value);
						newProps[prop.id] = value;
					}
				}
				newTypes.push(newProps ? new NodeType(type.name, newProps, type.id, type.flags) : type);
			}
			return new NodeSet(newTypes);
		}
	};
	const CachedNode = /* @__PURE__ */ new WeakMap();
	const CachedInnerNode = /* @__PURE__ */ new WeakMap();
	/**
	Options that control iteration. Can be combined with the `|`
	operator to enable multiple ones.
	*/
	var IterMode;
	(function(IterMode) {
		/**
		When enabled, iteration will only visit [`Tree`](#common.Tree)
		objects, not nodes packed into
		[`TreeBuffer`](#common.TreeBuffer)s.
		*/
		IterMode[IterMode["ExcludeBuffers"] = 1] = "ExcludeBuffers";
		/**
		Enable this to make iteration include anonymous nodes (such as
		the nodes that wrap repeated grammar constructs into a balanced
		tree).
		*/
		IterMode[IterMode["IncludeAnonymous"] = 2] = "IncludeAnonymous";
		/**
		By default, regular [mounted](#common.NodeProp^mounted) nodes
		replace their base node in iteration. Enable this to ignore them
		instead.
		*/
		IterMode[IterMode["IgnoreMounts"] = 4] = "IgnoreMounts";
		/**
		This option only applies in
		[`enter`](#common.SyntaxNode.enter)-style methods. It tells the
		library to not enter mounted overlays if one covers the given
		position.
		*/
		IterMode[IterMode["IgnoreOverlays"] = 8] = "IgnoreOverlays";
		/**
		When set, positions on the boundary of a mounted overlay tree
		that has its [`bracketed`](#common.NestedParse.bracketed) flag
		set will enter that tree regardless of side. Only supported in
		[`enter`](#common.SyntaxNode.enter), not in cursors.
		*/
		IterMode[IterMode["EnterBracketed"] = 16] = "EnterBracketed";
	})(IterMode || (IterMode = {}));
	/**
	A piece of syntax tree. There are two ways to approach these
	trees: the way they are actually stored in memory, and the
	convenient way.
	
	Syntax trees are stored as a tree of `Tree` and `TreeBuffer`
	objects. By packing detail information into `TreeBuffer` leaf
	nodes, the representation is made a lot more memory-efficient.
	
	However, when you want to actually work with tree nodes, this
	representation is very awkward, so most client code will want to
	use the [`TreeCursor`](#common.TreeCursor) or
	[`SyntaxNode`](#common.SyntaxNode) interface instead, which provides
	a view on some part of this data structure, and can be used to
	move around to adjacent nodes.
	*/
	var Tree = class Tree {
		/**
		Construct a new tree. See also [`Tree.build`](#common.Tree^build).
		*/
		constructor(type, children, positions, length, props) {
			this.type = type;
			this.children = children;
			this.positions = positions;
			this.length = length;
			/**
			@internal
			*/
			this.props = null;
			if (props && props.length) {
				this.props = Object.create(null);
				for (let [prop, value] of props) this.props[typeof prop == "number" ? prop : prop.id] = value;
			}
		}
		/**
		@internal
		*/
		toString() {
			let mounted = MountedTree.get(this);
			if (mounted && !mounted.overlay) return mounted.tree.toString();
			let children = "";
			for (let ch of this.children) {
				let str = ch.toString();
				if (str) {
					if (children) children += ",";
					children += str;
				}
			}
			return !this.type.name ? children : (/\W/.test(this.type.name) && !this.type.isError ? JSON.stringify(this.type.name) : this.type.name) + (children.length ? "(" + children + ")" : "");
		}
		/**
		Get a [tree cursor](#common.TreeCursor) positioned at the top of
		the tree. Mode can be used to [control](#common.IterMode) which
		nodes the cursor visits.
		*/
		cursor(mode = 0) {
			return new TreeCursor(this.topNode, mode);
		}
		/**
		Get a [tree cursor](#common.TreeCursor) pointing into this tree
		at the given position and side (see
		[`moveTo`](#common.TreeCursor.moveTo).
		*/
		cursorAt(pos, side = 0, mode = 0) {
			let cursor = new TreeCursor(CachedNode.get(this) || this.topNode);
			cursor.moveTo(pos, side);
			CachedNode.set(this, cursor._tree);
			return cursor;
		}
		/**
		Get a [syntax node](#common.SyntaxNode) object for the top of the
		tree.
		*/
		get topNode() {
			return new TreeNode(this, 0, 0, null);
		}
		/**
		Get the [syntax node](#common.SyntaxNode) at the given position.
		If `side` is -1, this will move into nodes that end at the
		position. If 1, it'll move into nodes that start at the
		position. With 0, it'll only enter nodes that cover the position
		from both sides.
		
		Note that this will not enter
		[overlays](#common.MountedTree.overlay), and you often want
		[`resolveInner`](#common.Tree.resolveInner) instead.
		*/
		resolve(pos, side = 0) {
			let node = resolveNode(CachedNode.get(this) || this.topNode, pos, side, false);
			CachedNode.set(this, node);
			return node;
		}
		/**
		Like [`resolve`](#common.Tree.resolve), but will enter
		[overlaid](#common.MountedTree.overlay) nodes, producing a syntax node
		pointing into the innermost overlaid tree at the given position
		(with parent links going through all parent structure, including
		the host trees).
		*/
		resolveInner(pos, side = 0) {
			let node = resolveNode(CachedInnerNode.get(this) || this.topNode, pos, side, true);
			CachedInnerNode.set(this, node);
			return node;
		}
		/**
		In some situations, it can be useful to iterate through all
		nodes around a position, including those in overlays that don't
		directly cover the position. This method gives you an iterator
		that will produce all nodes, from small to big, around the given
		position.
		*/
		resolveStack(pos, side = 0) {
			return stackIterator(this, pos, side);
		}
		/**
		Iterate over the tree and its children, calling `enter` for any
		node that touches the `from`/`to` region (if given) before
		running over such a node's children, and `leave` (if given) when
		leaving the node. When `enter` returns `false`, that node will
		not have its children iterated over (or `leave` called).
		*/
		iterate(spec) {
			let { enter, leave, from = 0, to = this.length } = spec;
			let mode = spec.mode || 0, anon = (mode & IterMode.IncludeAnonymous) > 0;
			for (let c = this.cursor(mode | IterMode.IncludeAnonymous);;) {
				let entered = false;
				if (c.from <= to && c.to >= from && (!anon && c.type.isAnonymous || enter(c) !== false)) {
					if (c.firstChild()) continue;
					entered = true;
				}
				for (;;) {
					if (entered && leave && (anon || !c.type.isAnonymous)) leave(c);
					if (c.nextSibling()) break;
					if (!c.parent()) return;
					entered = true;
				}
			}
		}
		/**
		Get the value of the given [node prop](#common.NodeProp) for this
		node. Works with both per-node and per-type props.
		*/
		prop(prop) {
			return !prop.perNode ? this.type.prop(prop) : this.props ? this.props[prop.id] : void 0;
		}
		/**
		Returns the node's [per-node props](#common.NodeProp.perNode) in a
		format that can be passed to the [`Tree`](#common.Tree)
		constructor.
		*/
		get propValues() {
			let result = [];
			if (this.props) for (let id in this.props) result.push([+id, this.props[id]]);
			return result;
		}
		/**
		Balance the direct children of this tree, producing a copy of
		which may have children grouped into subtrees with type
		[`NodeType.none`](#common.NodeType^none).
		*/
		balance(config = {}) {
			return this.children.length <= 8 ? this : balanceRange(NodeType.none, this.children, this.positions, 0, this.children.length, 0, this.length, (children, positions, length) => new Tree(this.type, children, positions, length, this.propValues), config.makeTree || ((children, positions, length) => new Tree(NodeType.none, children, positions, length)));
		}
		/**
		Build a tree from a postfix-ordered buffer of node information,
		or a cursor over such a buffer.
		*/
		static build(data) {
			return buildTree(data);
		}
	};
	/**
	The empty tree
	*/
	Tree.empty = new Tree(NodeType.none, [], [], 0);
	var FlatBufferCursor = class FlatBufferCursor {
		constructor(buffer, index) {
			this.buffer = buffer;
			this.index = index;
		}
		get id() {
			return this.buffer[this.index - 4];
		}
		get start() {
			return this.buffer[this.index - 3];
		}
		get end() {
			return this.buffer[this.index - 2];
		}
		get size() {
			return this.buffer[this.index - 1];
		}
		get pos() {
			return this.index;
		}
		next() {
			this.index -= 4;
		}
		fork() {
			return new FlatBufferCursor(this.buffer, this.index);
		}
	};
	/**
	Tree buffers contain (type, start, end, endIndex) quads for each
	node. In such a buffer, nodes are stored in prefix order (parents
	before children, with the endIndex of the parent indicating which
	children belong to it).
	*/
	var TreeBuffer = class TreeBuffer {
		/**
		Create a tree buffer.
		*/
		constructor(buffer, length, set) {
			this.buffer = buffer;
			this.length = length;
			this.set = set;
		}
		/**
		@internal
		*/
		get type() {
			return NodeType.none;
		}
		/**
		@internal
		*/
		toString() {
			let result = [];
			for (let index = 0; index < this.buffer.length;) {
				result.push(this.childString(index));
				index = this.buffer[index + 3];
			}
			return result.join(",");
		}
		/**
		@internal
		*/
		childString(index) {
			let id = this.buffer[index], endIndex = this.buffer[index + 3];
			let type = this.set.types[id], result = type.name;
			if (/\W/.test(result) && !type.isError) result = JSON.stringify(result);
			index += 4;
			if (endIndex == index) return result;
			let children = [];
			while (index < endIndex) {
				children.push(this.childString(index));
				index = this.buffer[index + 3];
			}
			return result + "(" + children.join(",") + ")";
		}
		/**
		@internal
		*/
		findChild(startIndex, endIndex, dir, pos, side) {
			let { buffer } = this, pick = -1;
			for (let i = startIndex; i != endIndex; i = buffer[i + 3]) if (checkSide(side, pos, buffer[i + 1], buffer[i + 2])) {
				pick = i;
				if (dir > 0) break;
			}
			return pick;
		}
		/**
		@internal
		*/
		slice(startI, endI, from) {
			let b = this.buffer;
			let copy = new Uint16Array(endI - startI), len = 0;
			for (let i = startI, j = 0; i < endI;) {
				copy[j++] = b[i++];
				copy[j++] = b[i++] - from;
				let to = copy[j++] = b[i++] - from;
				copy[j++] = b[i++] - startI;
				len = Math.max(len, to);
			}
			return new TreeBuffer(copy, len, this.set);
		}
	};
	function checkSide(side, pos, from, to) {
		switch (side) {
			case -2: return from < pos;
			case -1: return to >= pos && from < pos;
			case 0: return from < pos && to > pos;
			case 1: return from <= pos && to > pos;
			case 2: return to > pos;
			case 4: return true;
		}
	}
	function resolveNode(node, pos, side, overlays) {
		var _a;
		while (node.from == node.to || (side < 1 ? node.from >= pos : node.from > pos) || (side > -1 ? node.to <= pos : node.to < pos)) {
			let parent = !overlays && node instanceof TreeNode && node.index < 0 ? null : node.parent;
			if (!parent) return node;
			node = parent;
		}
		let mode = overlays ? 0 : IterMode.IgnoreOverlays;
		if (overlays) {
			for (let scan = node, parent = scan.parent; parent; scan = parent, parent = scan.parent) if (scan instanceof TreeNode && scan.index < 0 && ((_a = parent.enter(pos, side, mode)) === null || _a === void 0 ? void 0 : _a.from) != scan.from) node = parent;
		}
		for (;;) {
			let inner = node.enter(pos, side, mode);
			if (!inner) return node;
			node = inner;
		}
	}
	var BaseNode = class {
		cursor(mode = 0) {
			return new TreeCursor(this, mode);
		}
		getChild(type, before = null, after = null) {
			let r = getChildren(this, type, before, after);
			return r.length ? r[0] : null;
		}
		getChildren(type, before = null, after = null) {
			return getChildren(this, type, before, after);
		}
		resolve(pos, side = 0) {
			return resolveNode(this, pos, side, false);
		}
		resolveInner(pos, side = 0) {
			return resolveNode(this, pos, side, true);
		}
		matchContext(context) {
			return matchNodeContext(this.parent, context);
		}
		enterUnfinishedNodesBefore(pos) {
			let scan = this.childBefore(pos), node = this;
			while (scan) {
				let last = scan.lastChild;
				if (!last || last.to != scan.to) break;
				if (last.type.isError && last.from == last.to) {
					node = scan;
					scan = last.prevSibling;
				} else scan = last;
			}
			return node;
		}
		get node() {
			return this;
		}
		get next() {
			return this.parent;
		}
	};
	var TreeNode = class TreeNode extends BaseNode {
		constructor(_tree, from, index, _parent) {
			super();
			this._tree = _tree;
			this.from = from;
			this.index = index;
			this._parent = _parent;
		}
		get type() {
			return this._tree.type;
		}
		get name() {
			return this._tree.type.name;
		}
		get to() {
			return this.from + this._tree.length;
		}
		nextChild(i, dir, pos, side, mode = 0) {
			for (let parent = this;;) {
				for (let { children, positions } = parent._tree, e = dir > 0 ? children.length : -1; i != e; i += dir) {
					let next = children[i], start = positions[i] + parent.from, mounted;
					if (!(mode & IterMode.EnterBracketed && next instanceof Tree && (mounted = MountedTree.get(next)) && !mounted.overlay && mounted.bracketed && pos >= start && pos <= start + next.length) && !checkSide(side, pos, start, start + next.length)) continue;
					if (next instanceof TreeBuffer) {
						if (mode & IterMode.ExcludeBuffers) continue;
						let index = next.findChild(0, next.buffer.length, dir, pos - start, side);
						if (index > -1) return new BufferNode(new BufferContext(parent, next, i, start), null, index);
					} else if (mode & IterMode.IncludeAnonymous || !next.type.isAnonymous || hasChild(next)) {
						let mounted;
						if (!(mode & IterMode.IgnoreMounts) && (mounted = MountedTree.get(next)) && !mounted.overlay) return new TreeNode(mounted.tree, start, i, parent);
						let inner = new TreeNode(next, start, i, parent);
						return mode & IterMode.IncludeAnonymous || !inner.type.isAnonymous ? inner : inner.nextChild(dir < 0 ? next.children.length - 1 : 0, dir, pos, side, mode);
					}
				}
				if (mode & IterMode.IncludeAnonymous || !parent.type.isAnonymous) return null;
				if (parent.index >= 0) i = parent.index + dir;
				else i = dir < 0 ? -1 : parent._parent._tree.children.length;
				parent = parent._parent;
				if (!parent) return null;
			}
		}
		get firstChild() {
			return this.nextChild(0, 1, 0, 4);
		}
		get lastChild() {
			return this.nextChild(this._tree.children.length - 1, -1, 0, 4);
		}
		childAfter(pos) {
			return this.nextChild(0, 1, pos, 2);
		}
		childBefore(pos) {
			return this.nextChild(this._tree.children.length - 1, -1, pos, -2);
		}
		prop(prop) {
			return this._tree.prop(prop);
		}
		enter(pos, side, mode = 0) {
			let mounted;
			if (!(mode & IterMode.IgnoreOverlays) && (mounted = MountedTree.get(this._tree)) && mounted.overlay) {
				let rPos = pos - this.from, enterBracketed = mode & IterMode.EnterBracketed && mounted.bracketed;
				for (let { from, to } of mounted.overlay) if ((side > 0 || enterBracketed ? from <= rPos : from < rPos) && (side < 0 || enterBracketed ? to >= rPos : to > rPos)) return new TreeNode(mounted.tree, mounted.overlay[0].from + this.from, -1, this);
			}
			return this.nextChild(0, 1, pos, side, mode);
		}
		nextSignificantParent() {
			let val = this;
			while (val.type.isAnonymous && val._parent) val = val._parent;
			return val;
		}
		get parent() {
			return this._parent ? this._parent.nextSignificantParent() : null;
		}
		get nextSibling() {
			return this._parent && this.index >= 0 ? this._parent.nextChild(this.index + 1, 1, 0, 4) : null;
		}
		get prevSibling() {
			return this._parent && this.index >= 0 ? this._parent.nextChild(this.index - 1, -1, 0, 4) : null;
		}
		get tree() {
			return this._tree;
		}
		toTree() {
			return this._tree;
		}
		/**
		@internal
		*/
		toString() {
			return this._tree.toString();
		}
	};
	function getChildren(node, type, before, after) {
		let cur = node.cursor(), result = [];
		if (!cur.firstChild()) return result;
		if (before != null) for (let found = false; !found;) {
			found = cur.type.is(before);
			if (!cur.nextSibling()) return result;
		}
		for (;;) {
			if (after != null && cur.type.is(after)) return result;
			if (cur.type.is(type)) result.push(cur.node);
			if (!cur.nextSibling()) return after == null ? result : [];
		}
	}
	function matchNodeContext(node, context, i = context.length - 1) {
		for (let p = node; i >= 0; p = p.parent) {
			if (!p) return false;
			if (!p.type.isAnonymous) {
				if (context[i] && context[i] != p.name) return false;
				i--;
			}
		}
		return true;
	}
	var BufferContext = class {
		constructor(parent, buffer, index, start) {
			this.parent = parent;
			this.buffer = buffer;
			this.index = index;
			this.start = start;
		}
	};
	var BufferNode = class BufferNode extends BaseNode {
		get name() {
			return this.type.name;
		}
		get from() {
			return this.context.start + this.context.buffer.buffer[this.index + 1];
		}
		get to() {
			return this.context.start + this.context.buffer.buffer[this.index + 2];
		}
		constructor(context, _parent, index) {
			super();
			this.context = context;
			this._parent = _parent;
			this.index = index;
			this.type = context.buffer.set.types[context.buffer.buffer[index]];
		}
		child(dir, pos, side) {
			let { buffer } = this.context;
			let index = buffer.findChild(this.index + 4, buffer.buffer[this.index + 3], dir, pos - this.context.start, side);
			return index < 0 ? null : new BufferNode(this.context, this, index);
		}
		get firstChild() {
			return this.child(1, 0, 4);
		}
		get lastChild() {
			return this.child(-1, 0, 4);
		}
		childAfter(pos) {
			return this.child(1, pos, 2);
		}
		childBefore(pos) {
			return this.child(-1, pos, -2);
		}
		prop(prop) {
			return this.type.prop(prop);
		}
		enter(pos, side, mode = 0) {
			if (mode & IterMode.ExcludeBuffers) return null;
			let { buffer } = this.context;
			let index = buffer.findChild(this.index + 4, buffer.buffer[this.index + 3], side > 0 ? 1 : -1, pos - this.context.start, side);
			return index < 0 ? null : new BufferNode(this.context, this, index);
		}
		get parent() {
			return this._parent || this.context.parent.nextSignificantParent();
		}
		externalSibling(dir) {
			return this._parent ? null : this.context.parent.nextChild(this.context.index + dir, dir, 0, 4);
		}
		get nextSibling() {
			let { buffer } = this.context;
			let after = buffer.buffer[this.index + 3];
			if (after < (this._parent ? buffer.buffer[this._parent.index + 3] : buffer.buffer.length)) return new BufferNode(this.context, this._parent, after);
			return this.externalSibling(1);
		}
		get prevSibling() {
			let { buffer } = this.context;
			let parentStart = this._parent ? this._parent.index + 4 : 0;
			if (this.index == parentStart) return this.externalSibling(-1);
			return new BufferNode(this.context, this._parent, buffer.findChild(parentStart, this.index, -1, 0, 4));
		}
		get tree() {
			return null;
		}
		toTree() {
			let children = [], positions = [];
			let { buffer } = this.context;
			let startI = this.index + 4, endI = buffer.buffer[this.index + 3];
			if (endI > startI) {
				let from = buffer.buffer[this.index + 1];
				children.push(buffer.slice(startI, endI, from));
				positions.push(0);
			}
			return new Tree(this.type, children, positions, this.to - this.from);
		}
		/**
		@internal
		*/
		toString() {
			return this.context.buffer.childString(this.index);
		}
	};
	function iterStack(heads) {
		if (!heads.length) return null;
		let pick = 0, picked = heads[0];
		for (let i = 1; i < heads.length; i++) {
			let node = heads[i];
			if (node.from > picked.from || node.to < picked.to) {
				picked = node;
				pick = i;
			}
		}
		let next = picked instanceof TreeNode && picked.index < 0 ? null : picked.parent;
		let newHeads = heads.slice();
		if (next) newHeads[pick] = next;
		else newHeads.splice(pick, 1);
		return new StackIterator(newHeads, picked);
	}
	var StackIterator = class {
		constructor(heads, node) {
			this.heads = heads;
			this.node = node;
		}
		get next() {
			return iterStack(this.heads);
		}
	};
	function stackIterator(tree, pos, side) {
		let inner = tree.resolveInner(pos, side), layers = null;
		for (let scan = inner instanceof TreeNode ? inner : inner.context.parent; scan; scan = scan.parent) if (scan.index < 0) {
			let parent = scan.parent;
			(layers || (layers = [inner])).push(parent.resolve(pos, side));
			scan = parent;
		} else {
			let mount = MountedTree.get(scan.tree);
			if (mount && mount.overlay && mount.overlay[0].from <= pos && mount.overlay[mount.overlay.length - 1].to >= pos) {
				let root = new TreeNode(mount.tree, mount.overlay[0].from + scan.from, -1, scan);
				(layers || (layers = [inner])).push(resolveNode(root, pos, side, false));
			}
		}
		return layers ? iterStack(layers) : inner;
	}
	/**
	A tree cursor object focuses on a given node in a syntax tree, and
	allows you to move to adjacent nodes.
	*/
	var TreeCursor = class {
		/**
		Shorthand for `.type.name`.
		*/
		get name() {
			return this.type.name;
		}
		/**
		@internal
		*/
		constructor(node, mode = 0) {
			/**
			@internal
			*/
			this.buffer = null;
			this.stack = [];
			/**
			@internal
			*/
			this.index = 0;
			this.bufferNode = null;
			this.mode = mode & ~IterMode.EnterBracketed;
			if (node instanceof TreeNode) this.yieldNode(node);
			else {
				this._tree = node.context.parent;
				this.buffer = node.context;
				for (let n = node._parent; n; n = n._parent) this.stack.unshift(n.index);
				this.bufferNode = node;
				this.yieldBuf(node.index);
			}
		}
		yieldNode(node) {
			if (!node) return false;
			this._tree = node;
			this.type = node.type;
			this.from = node.from;
			this.to = node.to;
			return true;
		}
		yieldBuf(index, type) {
			this.index = index;
			let { start, buffer } = this.buffer;
			this.type = type || buffer.set.types[buffer.buffer[index]];
			this.from = start + buffer.buffer[index + 1];
			this.to = start + buffer.buffer[index + 2];
			return true;
		}
		/**
		@internal
		*/
		yield(node) {
			if (!node) return false;
			if (node instanceof TreeNode) {
				this.buffer = null;
				return this.yieldNode(node);
			}
			this.buffer = node.context;
			return this.yieldBuf(node.index, node.type);
		}
		/**
		@internal
		*/
		toString() {
			return this.buffer ? this.buffer.buffer.childString(this.index) : this._tree.toString();
		}
		/**
		@internal
		*/
		enterChild(dir, pos, side) {
			if (!this.buffer) return this.yield(this._tree.nextChild(dir < 0 ? this._tree._tree.children.length - 1 : 0, dir, pos, side, this.mode));
			let { buffer } = this.buffer;
			let index = buffer.findChild(this.index + 4, buffer.buffer[this.index + 3], dir, pos - this.buffer.start, side);
			if (index < 0) return false;
			this.stack.push(this.index);
			return this.yieldBuf(index);
		}
		/**
		Move the cursor to this node's first child. When this returns
		false, the node has no child, and the cursor has not been moved.
		*/
		firstChild() {
			return this.enterChild(1, 0, 4);
		}
		/**
		Move the cursor to this node's last child.
		*/
		lastChild() {
			return this.enterChild(-1, 0, 4);
		}
		/**
		Move the cursor to the first child that ends after `pos`.
		*/
		childAfter(pos) {
			return this.enterChild(1, pos, 2);
		}
		/**
		Move to the last child that starts before `pos`.
		*/
		childBefore(pos) {
			return this.enterChild(-1, pos, -2);
		}
		/**
		Move the cursor to the child around `pos`. If side is -1 the
		child may end at that position, when 1 it may start there. This
		will also enter [overlaid](#common.MountedTree.overlay)
		[mounted](#common.NodeProp^mounted) trees unless `overlays` is
		set to false.
		*/
		enter(pos, side, mode = this.mode) {
			if (!this.buffer) return this.yield(this._tree.enter(pos, side, mode));
			return mode & IterMode.ExcludeBuffers ? false : this.enterChild(1, pos, side);
		}
		/**
		Move to the node's parent node, if this isn't the top node.
		*/
		parent() {
			if (!this.buffer) return this.yieldNode(this.mode & IterMode.IncludeAnonymous ? this._tree._parent : this._tree.parent);
			if (this.stack.length) return this.yieldBuf(this.stack.pop());
			let parent = this.mode & IterMode.IncludeAnonymous ? this.buffer.parent : this.buffer.parent.nextSignificantParent();
			this.buffer = null;
			return this.yieldNode(parent);
		}
		/**
		@internal
		*/
		sibling(dir) {
			if (!this.buffer) return !this._tree._parent ? false : this.yield(this._tree.index < 0 ? null : this._tree._parent.nextChild(this._tree.index + dir, dir, 0, 4, this.mode));
			let { buffer } = this.buffer, d = this.stack.length - 1;
			if (dir < 0) {
				let parentStart = d < 0 ? 0 : this.stack[d] + 4;
				if (this.index != parentStart) return this.yieldBuf(buffer.findChild(parentStart, this.index, -1, 0, 4));
			} else {
				let after = buffer.buffer[this.index + 3];
				if (after < (d < 0 ? buffer.buffer.length : buffer.buffer[this.stack[d] + 3])) return this.yieldBuf(after);
			}
			return d < 0 ? this.yield(this.buffer.parent.nextChild(this.buffer.index + dir, dir, 0, 4, this.mode)) : false;
		}
		/**
		Move to this node's next sibling, if any.
		*/
		nextSibling() {
			return this.sibling(1);
		}
		/**
		Move to this node's previous sibling, if any.
		*/
		prevSibling() {
			return this.sibling(-1);
		}
		atLastNode(dir) {
			let index, parent, { buffer } = this;
			if (buffer) {
				if (dir > 0) {
					if (this.index < buffer.buffer.buffer.length) return false;
				} else for (let i = 0; i < this.index; i++) if (buffer.buffer.buffer[i + 3] < this.index) return false;
				({index, parent} = buffer);
			} else ({index, _parent: parent} = this._tree);
			for (; parent; {index, _parent: parent} = parent) if (index > -1) for (let i = index + dir, e = dir < 0 ? -1 : parent._tree.children.length; i != e; i += dir) {
				let child = parent._tree.children[i];
				if (this.mode & IterMode.IncludeAnonymous || child instanceof TreeBuffer || !child.type.isAnonymous || hasChild(child)) return false;
			}
			return true;
		}
		move(dir, enter) {
			if (enter && this.enterChild(dir, 0, 4)) return true;
			for (;;) {
				if (this.sibling(dir)) return true;
				if (this.atLastNode(dir) || !this.parent()) return false;
			}
		}
		/**
		Move to the next node in a
		[pre-order](https://en.wikipedia.org/wiki/Tree_traversal#Pre-order,_NLR)
		traversal, going from a node to its first child or, if the
		current node is empty or `enter` is false, its next sibling or
		the next sibling of the first parent node that has one.
		*/
		next(enter = true) {
			return this.move(1, enter);
		}
		/**
		Move to the next node in a last-to-first pre-order traversal. A
		node is followed by its last child or, if it has none, its
		previous sibling or the previous sibling of the first parent
		node that has one.
		*/
		prev(enter = true) {
			return this.move(-1, enter);
		}
		/**
		Move the cursor to the innermost node that covers `pos`. If
		`side` is -1, it will enter nodes that end at `pos`. If it is 1,
		it will enter nodes that start at `pos`.
		*/
		moveTo(pos, side = 0) {
			while (this.from == this.to || (side < 1 ? this.from >= pos : this.from > pos) || (side > -1 ? this.to <= pos : this.to < pos)) if (!this.parent()) break;
			while (this.enterChild(1, pos, side));
			return this;
		}
		/**
		Get a [syntax node](#common.SyntaxNode) at the cursor's current
		position.
		*/
		get node() {
			if (!this.buffer) return this._tree;
			let cache = this.bufferNode, result = null, depth = 0;
			if (cache && cache.context == this.buffer) scan: for (let index = this.index, d = this.stack.length; d >= 0;) {
				for (let c = cache; c; c = c._parent) if (c.index == index) {
					if (index == this.index) return c;
					result = c;
					depth = d + 1;
					break scan;
				}
				index = this.stack[--d];
			}
			for (let i = depth; i < this.stack.length; i++) result = new BufferNode(this.buffer, result, this.stack[i]);
			return this.bufferNode = new BufferNode(this.buffer, result, this.index);
		}
		/**
		Get the [tree](#common.Tree) that represents the current node, if
		any. Will return null when the node is in a [tree
		buffer](#common.TreeBuffer).
		*/
		get tree() {
			return this.buffer ? null : this._tree._tree;
		}
		/**
		Iterate over the current node and all its descendants, calling
		`enter` when entering a node and `leave`, if given, when leaving
		one. When `enter` returns `false`, any children of that node are
		skipped, and `leave` isn't called for it.
		*/
		iterate(enter, leave) {
			for (let depth = 0;;) {
				let mustLeave = false;
				if (this.type.isAnonymous || enter(this) !== false) {
					if (this.firstChild()) {
						depth++;
						continue;
					}
					if (!this.type.isAnonymous) mustLeave = true;
				}
				for (;;) {
					if (mustLeave && leave) leave(this);
					mustLeave = this.type.isAnonymous;
					if (!depth) return;
					if (this.nextSibling()) break;
					this.parent();
					depth--;
					mustLeave = true;
				}
			}
		}
		/**
		Test whether the current node matches a given context—a sequence
		of direct parent node names. Empty strings in the context array
		are treated as wildcards.
		*/
		matchContext(context) {
			if (!this.buffer) return matchNodeContext(this.node.parent, context);
			let { buffer } = this.buffer, { types } = buffer.set;
			for (let i = context.length - 1, d = this.stack.length - 1; i >= 0; d--) {
				if (d < 0) return matchNodeContext(this._tree, context, i);
				let type = types[buffer.buffer[this.stack[d]]];
				if (!type.isAnonymous) {
					if (context[i] && context[i] != type.name) return false;
					i--;
				}
			}
			return true;
		}
	};
	function hasChild(tree) {
		return tree.children.some((ch) => ch instanceof TreeBuffer || !ch.type.isAnonymous || hasChild(ch));
	}
	function buildTree(data) {
		var _a;
		let { buffer, nodeSet, maxBufferLength = DefaultBufferLength, reused = [], minRepeatType = nodeSet.types.length } = data;
		let cursor = Array.isArray(buffer) ? new FlatBufferCursor(buffer, buffer.length) : buffer;
		let types = nodeSet.types;
		let contextHash = 0, lookAhead = 0;
		function takeNode(parentStart, minPos, children, positions, inRepeat, depth) {
			let { id, start, end, size } = cursor;
			if (size < 0) {
				cursor.next();
				if (size == -1) {
					let node = reused[id];
					children.push(node);
					positions.push(start - parentStart);
					return;
				} else if (size == -3) {
					contextHash = id;
					return;
				} else if (size == -4) {
					lookAhead = id;
					return;
				} else throw new RangeError(`Unrecognized record size: ${size}`);
			}
			let type = types[id], node, buffer;
			let startPos = start - parentStart;
			if (end - start <= maxBufferLength && (buffer = findBufferSize(cursor.pos - minPos, inRepeat))) {
				let data = new Uint16Array(buffer.size - buffer.skip);
				let endPos = cursor.pos - buffer.size, index = data.length;
				while (cursor.pos > endPos) index = copyToBuffer(buffer.start, data, index);
				node = new TreeBuffer(data, end - buffer.start, nodeSet);
				startPos = buffer.start - parentStart;
			} else {
				let lookAheadAtStart = lookAhead, contextAtStart = contextHash;
				let endPos = cursor.pos - size;
				cursor.next();
				let localChildren = [], localPositions = [];
				let localInRepeat = id >= minRepeatType ? id : -1;
				let lastGroup = 0, lastEnd = end, groupLookAhead = lookAheadAtStart;
				while (cursor.pos > endPos) if (localInRepeat >= 0 && cursor.id == localInRepeat && cursor.size >= 0) {
					if (cursor.end <= lastEnd - maxBufferLength) {
						makeRepeatLeaf(localChildren, localPositions, start, lastGroup, cursor.end, lastEnd, localInRepeat, groupLookAhead, contextHash);
						lastGroup = localChildren.length;
						lastEnd = cursor.end;
						groupLookAhead = lookAhead;
					}
					cursor.next();
				} else if (depth > 2500) takeFlatNode(start, endPos, localChildren, localPositions);
				else {
					if (localInRepeat >= 0 && cursor.size == -1 && reused[cursor.id].type == nodeSet.types[localInRepeat]) {
						if (lastGroup < localChildren.length) makeRepeatLeaf(localChildren, localPositions, start, lastGroup, cursor.end, lastEnd, localInRepeat, groupLookAhead, contextHash);
						lastGroup = localChildren.length + 1;
						lastEnd = cursor.start;
						groupLookAhead = lookAhead;
					}
					takeNode(start, endPos, localChildren, localPositions, localInRepeat, depth + 1);
				}
				if (localInRepeat >= 0 && lastGroup > 0 && lastGroup < localChildren.length) makeRepeatLeaf(localChildren, localPositions, start, lastGroup, start, lastEnd, localInRepeat, groupLookAhead, contextHash);
				localChildren.reverse();
				localPositions.reverse();
				if (localInRepeat > -1 && lastGroup > 0) {
					let make = makeBalanced(type);
					node = balanceRange(type, localChildren, localPositions, 0, localChildren.length, 0, end - start, make, make);
				} else node = makeTree(type, localChildren, localPositions, end - start, lookAheadAtStart - end, contextAtStart);
			}
			children.push(node);
			positions.push(startPos);
		}
		function takeFlatNode(parentStart, minPos, children, positions) {
			let nodes = [];
			let nodeCount = 0, stopAt = -1;
			while (cursor.pos > minPos) {
				let { id, start, end, size } = cursor;
				if (size > 4) cursor.next();
				else if (stopAt > -1 && start < stopAt) break;
				else {
					if (stopAt < 0) stopAt = end - maxBufferLength;
					nodes.push(id, start, end);
					nodeCount++;
					cursor.next();
				}
			}
			if (nodeCount) {
				let buffer = new Uint16Array(nodeCount * 4);
				let start = nodes[nodes.length - 2];
				for (let i = nodes.length - 3, j = 0; i >= 0; i -= 3) {
					buffer[j++] = nodes[i];
					buffer[j++] = nodes[i + 1] - start;
					buffer[j++] = nodes[i + 2] - start;
					buffer[j++] = j;
				}
				children.push(new TreeBuffer(buffer, nodes[2] - start, nodeSet));
				positions.push(start - parentStart);
			}
		}
		function makeBalanced(type) {
			return (children, positions, length) => {
				var _a;
				let lookAhead = 0, lastI = children.length - 1, last, lookAheadProp;
				if (lastI >= 0 && (last = children[lastI]) instanceof Tree) {
					if (!lastI && last.type == type && last.length == length) return last;
					if (lookAheadProp = last.prop(NodeProp.lookAhead)) lookAhead = positions[lastI] + last.length + lookAheadProp - length;
				}
				let contextHash = 0;
				for (let i = 0; i < children.length; i++) if (children[i] instanceof Tree) {
					contextHash = (_a = children[i].prop(NodeProp.contextHash)) !== null && _a !== void 0 ? _a : 0;
					break;
				}
				return makeTree(type, children, positions, length, lookAhead, contextHash);
			};
		}
		function makeRepeatLeaf(children, positions, base, i, from, to, type, lookAhead, contextHash) {
			let localChildren = [], localPositions = [];
			while (children.length > i) {
				localChildren.push(children.pop());
				localPositions.push(positions.pop() + base - from);
			}
			children.push(makeTree(nodeSet.types[type], localChildren, localPositions, to - from, lookAhead - to, contextHash));
			positions.push(from - base);
		}
		function makeTree(type, children, positions, length, lookAhead, contextHash, props) {
			if (contextHash) {
				let pair = [NodeProp.contextHash, contextHash];
				props = props ? [pair].concat(props) : [pair];
			}
			if (lookAhead > 25) {
				let pair = [NodeProp.lookAhead, lookAhead];
				props = props ? [pair].concat(props) : [pair];
			}
			return new Tree(type, children, positions, length, props);
		}
		function findBufferSize(maxSize, inRepeat) {
			let fork = cursor.fork();
			let size = 0, start = 0, skip = 0, minStart = fork.end - maxBufferLength;
			let result = {
				size: 0,
				start: 0,
				skip: 0
			};
			scan: for (let minPos = fork.pos - maxSize; fork.pos > minPos;) {
				let nodeSize = fork.size;
				if (fork.id == inRepeat && nodeSize >= 0) {
					result.size = size;
					result.start = start;
					result.skip = skip;
					skip += 4;
					size += 4;
					fork.next();
					continue;
				}
				let startPos = fork.pos - nodeSize;
				if (nodeSize < 0 || startPos < minPos || fork.start < minStart) break;
				let localSkipped = fork.id >= minRepeatType ? 4 : 0;
				let nodeStart = fork.start;
				fork.next();
				while (fork.pos > startPos) {
					if (fork.size < 0) {
						if (fork.size == -3 || fork.size == -4) localSkipped += 4;
						else break scan;
					} else if (fork.id >= minRepeatType) localSkipped += 4;
					fork.next();
				}
				start = nodeStart;
				size += nodeSize;
				skip += localSkipped;
			}
			if (inRepeat < 0 || size == maxSize) {
				result.size = size;
				result.start = start;
				result.skip = skip;
			}
			return result.size > 4 ? result : void 0;
		}
		function copyToBuffer(bufferStart, buffer, index) {
			let { id, start, end, size } = cursor;
			cursor.next();
			if (size >= 0 && id < minRepeatType) {
				let startIndex = index;
				if (size > 4) {
					let endPos = cursor.pos - (size - 4);
					while (cursor.pos > endPos) index = copyToBuffer(bufferStart, buffer, index);
				}
				buffer[--index] = startIndex;
				buffer[--index] = end - bufferStart;
				buffer[--index] = start - bufferStart;
				buffer[--index] = id;
			} else if (size == -3) contextHash = id;
			else if (size == -4) lookAhead = id;
			return index;
		}
		let children = [], positions = [];
		while (cursor.pos > 0) takeNode(data.start || 0, data.bufferStart || 0, children, positions, -1, 0);
		let length = (_a = data.length) !== null && _a !== void 0 ? _a : children.length ? positions[0] + children[0].length : 0;
		return new Tree(types[data.topID], children.reverse(), positions.reverse(), length);
	}
	const nodeSizeCache = /* @__PURE__ */ new WeakMap();
	function nodeSize(balanceType, node) {
		if (!balanceType.isAnonymous || node instanceof TreeBuffer || node.type != balanceType) return 1;
		let size = nodeSizeCache.get(node);
		if (size == null) {
			size = 1;
			for (let child of node.children) {
				if (child.type != balanceType || !(child instanceof Tree)) {
					size = 1;
					break;
				}
				size += nodeSize(balanceType, child);
			}
			nodeSizeCache.set(node, size);
		}
		return size;
	}
	function balanceRange(balanceType, children, positions, from, to, start, length, mkTop, mkTree) {
		let total = 0;
		for (let i = from; i < to; i++) total += nodeSize(balanceType, children[i]);
		let maxChild = Math.ceil(total * 1.5 / 8);
		let localChildren = [], localPositions = [];
		function divide(children, positions, from, to, offset) {
			for (let i = from; i < to;) {
				let groupFrom = i, groupStart = positions[i], groupSize = nodeSize(balanceType, children[i]);
				i++;
				for (; i < to; i++) {
					let nextSize = nodeSize(balanceType, children[i]);
					if (groupSize + nextSize >= maxChild) break;
					groupSize += nextSize;
				}
				if (i == groupFrom + 1) {
					if (groupSize > maxChild) {
						let only = children[groupFrom];
						divide(only.children, only.positions, 0, only.children.length, positions[groupFrom] + offset);
						continue;
					}
					localChildren.push(children[groupFrom]);
				} else {
					let length = positions[i - 1] + children[i - 1].length - groupStart;
					localChildren.push(balanceRange(balanceType, children, positions, groupFrom, i, groupStart, length, null, mkTree));
				}
				localPositions.push(groupStart + offset - start);
			}
		}
		divide(children, positions, from, to, 0);
		return (mkTop || mkTree)(localChildren, localPositions, length);
	}
	/**
	Tree fragments are used during [incremental
	parsing](#common.Parser.startParse) to track parts of old trees
	that can be reused in a new parse. An array of fragments is used
	to track regions of an old tree whose nodes might be reused in new
	parses. Use the static
	[`applyChanges`](#common.TreeFragment^applyChanges) method to
	update fragments for document changes.
	*/
	var TreeFragment = class TreeFragment {
		/**
		Construct a tree fragment. You'll usually want to use
		[`addTree`](#common.TreeFragment^addTree) and
		[`applyChanges`](#common.TreeFragment^applyChanges) instead of
		calling this directly.
		*/
		constructor(from, to, tree, offset, openStart = false, openEnd = false) {
			this.from = from;
			this.to = to;
			this.tree = tree;
			this.offset = offset;
			this.open = (openStart ? 1 : 0) | (openEnd ? 2 : 0);
		}
		/**
		Whether the start of the fragment represents the start of a
		parse, or the end of a change. (In the second case, it may not
		be safe to reuse some nodes at the start, depending on the
		parsing algorithm.)
		*/
		get openStart() {
			return (this.open & 1) > 0;
		}
		/**
		Whether the end of the fragment represents the end of a
		full-document parse, or the start of a change.
		*/
		get openEnd() {
			return (this.open & 2) > 0;
		}
		/**
		Create a set of fragments from a freshly parsed tree, or update
		an existing set of fragments by replacing the ones that overlap
		with a tree with content from the new tree. When `partial` is
		true, the parse is treated as incomplete, and the resulting
		fragment has [`openEnd`](#common.TreeFragment.openEnd) set to
		true.
		*/
		static addTree(tree, fragments = [], partial = false) {
			let result = [new TreeFragment(0, tree.length, tree, 0, false, partial)];
			for (let f of fragments) if (f.to > tree.length) result.push(f);
			return result;
		}
		/**
		Apply a set of edits to an array of fragments, removing or
		splitting fragments as necessary to remove edited ranges, and
		adjusting offsets for fragments that moved.
		*/
		static applyChanges(fragments, changes, minGap = 128) {
			if (!changes.length) return fragments;
			let result = [];
			let fI = 1, nextF = fragments.length ? fragments[0] : null;
			for (let cI = 0, pos = 0, off = 0;; cI++) {
				let nextC = cI < changes.length ? changes[cI] : null;
				let nextPos = nextC ? nextC.fromA : 1e9;
				if (nextPos - pos >= minGap) while (nextF && nextF.from < nextPos) {
					let cut = nextF;
					if (pos >= cut.from || nextPos <= cut.to || off) {
						let fFrom = Math.max(cut.from, pos) - off, fTo = Math.min(cut.to, nextPos) - off;
						cut = fFrom >= fTo ? null : new TreeFragment(fFrom, fTo, cut.tree, cut.offset + off, cut.openStart || cI > 0, cut.openEnd || !!nextC);
					}
					if (cut) result.push(cut);
					if (nextF.to > nextPos) break;
					nextF = fI < fragments.length ? fragments[fI++] : null;
				}
				if (!nextC) break;
				pos = nextC.toA;
				off = nextC.toA - nextC.toB;
			}
			return result;
		}
	};
	/**
	A superclass that parsers should extend.
	*/
	var Parser = class {
		/**
		Start a parse, returning a [partial parse](#common.PartialParse)
		object. [`fragments`](#common.TreeFragment) can be passed in to
		make the parse incremental.
		
		By default, the entire input is parsed. You can pass `ranges`,
		which should be a sorted array of non-empty, non-overlapping
		ranges, to parse only those ranges. The tree returned in that
		case will start at `ranges[0].from`.
		*/
		startParse(input, fragments, ranges) {
			if (typeof input == "string") input = new StringInput(input);
			ranges = !ranges ? [new Range(0, input.length)] : ranges.length ? ranges.map((r) => new Range(r.from, r.to)) : [new Range(0, 0)];
			return this.createParse(input, fragments || [], ranges);
		}
		/**
		Run a full parse, returning the resulting tree.
		*/
		parse(input, fragments, ranges) {
			let parse = this.startParse(input, fragments, ranges);
			for (;;) {
				let done = parse.advance();
				if (done) return done;
			}
		}
	};
	var StringInput = class {
		constructor(string) {
			this.string = string;
		}
		get length() {
			return this.string.length;
		}
		chunk(from) {
			return this.string.slice(from);
		}
		get lineChunks() {
			return false;
		}
		read(from, to) {
			return this.string.slice(from, to);
		}
	};
	new NodeProp({ perNode: true });
	// node_modules/@lezer/highlight/dist/index.js
	let nextTagID = 0;
	/**
	Highlighting tags are markers that denote a highlighting category.
	They are [associated](#highlight.styleTags) with parts of a syntax
	tree by a language mode, and then mapped to an actual CSS style by
	a [highlighter](#highlight.Highlighter).
	
	Because syntax tree node types and highlight styles have to be
	able to talk the same language, CodeMirror uses a mostly _closed_
	[vocabulary](#highlight.tags) of syntax tags (as opposed to
	traditional open string-based systems, which make it hard for
	highlighting themes to cover all the tokens produced by the
	various languages).
	
	It _is_ possible to [define](#highlight.Tag^define) your own
	highlighting tags for system-internal use (where you control both
	the language package and the highlighter), but such tags will not
	be picked up by regular highlighters (though you can derive them
	from standard tags to allow highlighters to fall back to those).
	*/
	var Tag = class Tag {
		/**
		@internal
		*/
		constructor(name, set, base, modified) {
			this.name = name;
			this.set = set;
			this.base = base;
			this.modified = modified;
			/**
			@internal
			*/
			this.id = nextTagID++;
		}
		toString() {
			let { name } = this;
			for (let mod of this.modified) if (mod.name) name = `${mod.name}(${name})`;
			return name;
		}
		static define(nameOrParent, parent) {
			let name = typeof nameOrParent == "string" ? nameOrParent : "?";
			if (nameOrParent instanceof Tag) parent = nameOrParent;
			if (parent === null || parent === void 0 ? void 0 : parent.base) throw new Error("Can not derive from a modified tag");
			let tag = new Tag(name, [], null, []);
			tag.set.push(tag);
			if (parent) for (let t of parent.set) tag.set.push(t);
			return tag;
		}
		/**
		Define a tag _modifier_, which is a function that, given a tag,
		will return a tag that is a subtag of the original. Applying the
		same modifier to a twice tag will return the same value (`m1(t1)
		== m1(t1)`) and applying multiple modifiers will, regardless or
		order, produce the same tag (`m1(m2(t1)) == m2(m1(t1))`).
		
		When multiple modifiers are applied to a given base tag, each
		smaller set of modifiers is registered as a parent, so that for
		example `m1(m2(m3(t1)))` is a subtype of `m1(m2(t1))`,
		`m1(m3(t1)`, and so on.
		*/
		static defineModifier(name) {
			let mod = new Modifier(name);
			return (tag) => {
				if (tag.modified.indexOf(mod) > -1) return tag;
				return Modifier.get(tag.base || tag, tag.modified.concat(mod).sort((a, b) => a.id - b.id));
			};
		}
	};
	let nextModifierID = 0;
	var Modifier = class Modifier {
		constructor(name) {
			this.name = name;
			this.instances = [];
			this.id = nextModifierID++;
		}
		static get(base, mods) {
			if (!mods.length) return base;
			let exists = mods[0].instances.find((t) => t.base == base && sameArray(mods, t.modified));
			if (exists) return exists;
			let set = [], tag = new Tag(base.name, set, base, mods);
			for (let m of mods) m.instances.push(tag);
			let configs = powerSet(mods);
			for (let parent of base.set) if (!parent.modified.length) for (let config of configs) set.push(Modifier.get(parent, config));
			return tag;
		}
	};
	function sameArray(a, b) {
		return a.length == b.length && a.every((x, i) => x == b[i]);
	}
	function powerSet(array) {
		let sets = [[]];
		for (let i = 0; i < array.length; i++) for (let j = 0, e = sets.length; j < e; j++) sets.push(sets[j].concat(array[i]));
		return sets.sort((a, b) => b.length - a.length);
	}
	/**
	This function is used to add a set of tags to a language syntax
	via [`NodeSet.extend`](#common.NodeSet.extend) or
	[`LRParser.configure`](#lr.LRParser.configure).
	
	The argument object maps node selectors to [highlighting
	tags](#highlight.Tag) or arrays of tags.
	
	Node selectors may hold one or more (space-separated) node paths.
	Such a path can be a [node name](#common.NodeType.name), or
	multiple node names (or `*` wildcards) separated by slash
	characters, as in `"Block/Declaration/VariableName"`. Such a path
	matches the final node but only if its direct parent nodes are the
	other nodes mentioned. A `*` in such a path matches any parent,
	but only a single level—wildcards that match multiple parents
	aren't supported, both for efficiency reasons and because Lezer
	trees make it rather hard to reason about what they would match.)
	
	A path can be ended with `/...` to indicate that the tag assigned
	to the node should also apply to all child nodes, even if they
	match their own style (by default, only the innermost style is
	used).
	
	When a path ends in `!`, as in `Attribute!`, no further matching
	happens for the node's child nodes, and the entire node gets the
	given style.
	
	In this notation, node names that contain `/`, `!`, `*`, or `...`
	must be quoted as JSON strings.
	
	For example:
	
	```javascript
	parser.configure({props: [
	styleTags({
	// Style Number and BigNumber nodes
	"Number BigNumber": tags.number,
	// Style Escape nodes whose parent is String
	"String/Escape": tags.escape,
	// Style anything inside Attributes nodes
	"Attributes!": tags.meta,
	// Add a style to all content inside Italic nodes
	"Italic/...": tags.emphasis,
	// Style InvalidString nodes as both `string` and `invalid`
	"InvalidString": [tags.string, tags.invalid],
	// Style the node named "/" as punctuation
	'"/"': tags.punctuation
	})
	]})
	```
	*/
	function styleTags(spec) {
		let byName = Object.create(null);
		for (let prop in spec) {
			let tags = spec[prop];
			if (!Array.isArray(tags)) tags = [tags];
			for (let part of prop.split(" ")) if (part) {
				let pieces = [], mode = 2, rest = part;
				for (let pos = 0;;) {
					if (rest == "..." && pos > 0 && pos + 3 == part.length) {
						mode = 1;
						break;
					}
					let m = /^"(?:[^"\\]|\\.)*?"|[^\/!]+/.exec(rest);
					if (!m) throw new RangeError("Invalid path: " + part);
					pieces.push(m[0] == "*" ? "" : m[0][0] == "\"" ? JSON.parse(m[0]) : m[0]);
					pos += m[0].length;
					if (pos == part.length) break;
					let next = part[pos++];
					if (pos == part.length && next == "!") {
						mode = 0;
						break;
					}
					if (next != "/") throw new RangeError("Invalid path: " + part);
					rest = part.slice(pos);
				}
				let last = pieces.length - 1, inner = pieces[last];
				if (!inner) throw new RangeError("Invalid path: " + part);
				byName[inner] = new Rule(tags, mode, last > 0 ? pieces.slice(0, last) : null).sort(byName[inner]);
			}
		}
		return ruleNodeProp.add(byName);
	}
	const ruleNodeProp = new NodeProp({ combine(a, b) {
		let cur, root, take;
		while (a || b) {
			if (!a || b && a.depth <= b.depth) {
				take = b;
				b = b.next;
			} else {
				take = a;
				a = a.next;
			}
			if (cur && cur.mode == take.mode && !take.context && !cur.context) continue;
			let copy = new Rule(take.tags, take.mode, take.context);
			if (cur) cur.next = copy;
			else root = copy;
			cur = copy;
		}
		return root;
	} });
	var Rule = class {
		constructor(tags, mode, context, next) {
			this.tags = tags;
			this.mode = mode;
			this.context = context;
			this.next = next;
		}
		get opaque() {
			return this.mode == 0;
		}
		get inherit() {
			return this.mode == 1;
		}
		sort(other) {
			if (!other || other.depth < this.depth) {
				this.next = other;
				return this;
			}
			other.next = this.sort(other.next);
			return other;
		}
		get depth() {
			return this.context ? this.context.length : 0;
		}
	};
	Rule.empty = new Rule([], 2, null);
	/**
	Define a [highlighter](#highlight.Highlighter) from an array of
	tag/class pairs. Classes associated with more specific tags will
	take precedence.
	*/
	function tagHighlighter(tags, options) {
		let map = Object.create(null);
		for (let style of tags) if (!Array.isArray(style.tag)) map[style.tag.id] = style.class;
		else for (let tag of style.tag) map[tag.id] = style.class;
		let { scope, all = null } = options || {};
		return {
			style: (tags) => {
				let cls = all;
				for (let tag of tags) for (let sub of tag.set) {
					let tagClass = map[sub.id];
					if (tagClass) {
						cls = cls ? cls + " " + tagClass : tagClass;
						break;
					}
				}
				return cls;
			},
			scope
		};
	}
	function highlightTags(highlighters, tags) {
		let result = null;
		for (let highlighter of highlighters) {
			let value = highlighter.style(tags);
			if (value) result = result ? result + " " + value : value;
		}
		return result;
	}
	/**
	Highlight the given [tree](#common.Tree) with the given
	[highlighter](#highlight.Highlighter). Often, the higher-level
	[`highlightCode`](#highlight.highlightCode) function is easier to
	use.
	*/
	function highlightTree(tree, highlighter, putStyle, from = 0, to = tree.length) {
		let builder = new HighlightBuilder(from, Array.isArray(highlighter) ? highlighter : [highlighter], putStyle);
		builder.highlightRange(tree.cursor(), from, to, "", builder.highlighters);
		builder.flush(to);
	}
	/**
	Highlight the given tree with the given highlighter, calling
	`putText` for every piece of text, either with a set of classes or
	with the empty string when unstyled, and `putBreak` for every line
	break.
	*/
	function highlightCode(code, tree, highlighter, putText, putBreak, from = 0, to = code.length) {
		let pos = from;
		function writeTo(p, classes) {
			if (p <= pos) return;
			for (let text = code.slice(pos, p), i = 0;;) {
				let nextBreak = text.indexOf("\n", i);
				let upto = nextBreak < 0 ? text.length : nextBreak;
				if (upto > i) putText(text.slice(i, upto), classes);
				if (nextBreak < 0) break;
				putBreak();
				i = nextBreak + 1;
			}
			pos = p;
		}
		highlightTree(tree, highlighter, (from, to, classes) => {
			writeTo(from, "");
			writeTo(to, classes);
		}, from, to);
		writeTo(to, "");
	}
	var HighlightBuilder = class {
		constructor(at, highlighters, span) {
			this.at = at;
			this.highlighters = highlighters;
			this.span = span;
			this.class = "";
		}
		startSpan(at, cls) {
			if (cls != this.class) {
				this.flush(at);
				if (at > this.at) this.at = at;
				this.class = cls;
			}
		}
		flush(to) {
			if (to > this.at && this.class) this.span(this.at, to, this.class);
		}
		highlightRange(cursor, from, to, inheritedClass, highlighters) {
			let { type, from: start, to: end } = cursor;
			if (start >= to || end <= from) return;
			if (type.isTop) highlighters = this.highlighters.filter((h) => !h.scope || h.scope(type));
			let cls = inheritedClass;
			let rule = getStyleTags(cursor) || Rule.empty;
			let tagCls = highlightTags(highlighters, rule.tags);
			if (tagCls) {
				if (cls) cls += " ";
				cls += tagCls;
				if (rule.mode == 1) inheritedClass += (inheritedClass ? " " : "") + tagCls;
			}
			this.startSpan(Math.max(from, start), cls);
			if (rule.opaque) return;
			let mounted = cursor.tree && cursor.tree.prop(NodeProp.mounted);
			if (mounted && mounted.overlay) {
				let inner = cursor.node.enter(mounted.overlay[0].from + start, 1);
				let innerHighlighters = this.highlighters.filter((h) => !h.scope || h.scope(mounted.tree.type));
				let hasChild = cursor.firstChild();
				for (let i = 0, pos = start;; i++) {
					let next = i < mounted.overlay.length ? mounted.overlay[i] : null;
					let nextPos = next ? next.from + start : end;
					let rangeFrom = Math.max(from, pos), rangeTo = Math.min(to, nextPos);
					if (rangeFrom < rangeTo && hasChild) while (cursor.from < rangeTo) {
						this.highlightRange(cursor, rangeFrom, rangeTo, inheritedClass, highlighters);
						this.startSpan(Math.min(rangeTo, cursor.to), cls);
						if (cursor.to >= nextPos || !cursor.nextSibling()) break;
					}
					if (!next || nextPos > to) break;
					pos = next.to + start;
					if (pos > from) {
						this.highlightRange(inner.cursor(), Math.max(from, next.from + start), Math.min(to, pos), "", innerHighlighters);
						this.startSpan(Math.min(to, pos), cls);
					}
				}
				if (hasChild) cursor.parent();
			} else if (cursor.firstChild()) {
				if (mounted) inheritedClass = "";
				do {
					if (cursor.to <= from) continue;
					if (cursor.from >= to) break;
					this.highlightRange(cursor, from, to, inheritedClass, highlighters);
					this.startSpan(Math.min(to, cursor.to), cls);
				} while (cursor.nextSibling());
				cursor.parent();
			}
		}
	};
	/**
	Match a syntax node's [highlight rules](#highlight.styleTags). If
	there's a match, return its set of tags, and whether it is
	opaque (uses a `!`) or applies to all child nodes (`/...`).
	*/
	function getStyleTags(node) {
		let rule = node.type.prop(ruleNodeProp);
		while (rule && rule.context && !node.matchContext(rule.context)) rule = rule.next;
		return rule || null;
	}
	const t = Tag.define;
	const comment = t();
	const name = t();
	const typeName = t(name);
	const propertyName = t(name);
	const literal = t();
	const string = t(literal);
	const number = t(literal);
	const content = t();
	const heading = t(content);
	const keyword = t();
	const operator = t();
	const punctuation = t();
	const bracket = t(punctuation);
	const meta = t();
	/**
	The default set of highlighting [tags](#highlight.Tag).
	
	This collection is heavily biased towards programming languages,
	and necessarily incomplete. A full ontology of syntactic
	constructs would fill a stack of books, and be impractical to
	write themes for. So try to make do with this set. If all else
	fails, [open an
	issue](https://code.haverbeke.berlin/codemirror/dev/issues) to propose a
	new tag, or [define](#highlight.Tag^define) a local custom tag for
	your use case.
	
	Note that it is not obligatory to always attach the most specific
	tag possible to an element—if your grammar can't easily
	distinguish a certain type of element (such as a local variable),
	it is okay to style it as its more general variant (a variable).
	
	For tags that extend some parent tag, the documentation links to
	the parent.
	*/
	const tags = {
		/**
		A comment.
		*/
		comment,
		/**
		A line [comment](#highlight.tags.comment).
		*/
		lineComment: t(comment),
		/**
		A block [comment](#highlight.tags.comment).
		*/
		blockComment: t(comment),
		/**
		A documentation [comment](#highlight.tags.comment).
		*/
		docComment: t(comment),
		/**
		Any kind of identifier.
		*/
		name,
		/**
		The [name](#highlight.tags.name) of a variable.
		*/
		variableName: t(name),
		/**
		A type [name](#highlight.tags.name).
		*/
		typeName,
		/**
		A tag name (subtag of [`typeName`](#highlight.tags.typeName)).
		*/
		tagName: t(typeName),
		/**
		A property or field [name](#highlight.tags.name).
		*/
		propertyName,
		/**
		An attribute name (subtag of [`propertyName`](#highlight.tags.propertyName)).
		*/
		attributeName: t(propertyName),
		/**
		The [name](#highlight.tags.name) of a class.
		*/
		className: t(name),
		/**
		A label [name](#highlight.tags.name).
		*/
		labelName: t(name),
		/**
		A namespace [name](#highlight.tags.name).
		*/
		namespace: t(name),
		/**
		The [name](#highlight.tags.name) of a macro.
		*/
		macroName: t(name),
		/**
		A literal value.
		*/
		literal,
		/**
		A string [literal](#highlight.tags.literal).
		*/
		string,
		/**
		A documentation [string](#highlight.tags.string).
		*/
		docString: t(string),
		/**
		A character literal (subtag of [string](#highlight.tags.string)).
		*/
		character: t(string),
		/**
		An attribute value (subtag of [string](#highlight.tags.string)).
		*/
		attributeValue: t(string),
		/**
		A number [literal](#highlight.tags.literal).
		*/
		number,
		/**
		An integer [number](#highlight.tags.number) literal.
		*/
		integer: t(number),
		/**
		A floating-point [number](#highlight.tags.number) literal.
		*/
		float: t(number),
		/**
		A boolean [literal](#highlight.tags.literal).
		*/
		bool: t(literal),
		/**
		Regular expression [literal](#highlight.tags.literal).
		*/
		regexp: t(literal),
		/**
		An escape [literal](#highlight.tags.literal), for example a
		backslash escape in a string.
		*/
		escape: t(literal),
		/**
		A color [literal](#highlight.tags.literal).
		*/
		color: t(literal),
		/**
		A URL [literal](#highlight.tags.literal).
		*/
		url: t(literal),
		/**
		A language keyword.
		*/
		keyword,
		/**
		The [keyword](#highlight.tags.keyword) for the self or this
		object.
		*/
		self: t(keyword),
		/**
		The [keyword](#highlight.tags.keyword) for null.
		*/
		null: t(keyword),
		/**
		A [keyword](#highlight.tags.keyword) denoting some atomic value.
		*/
		atom: t(keyword),
		/**
		A [keyword](#highlight.tags.keyword) that represents a unit.
		*/
		unit: t(keyword),
		/**
		A modifier [keyword](#highlight.tags.keyword).
		*/
		modifier: t(keyword),
		/**
		A [keyword](#highlight.tags.keyword) that acts as an operator.
		*/
		operatorKeyword: t(keyword),
		/**
		A control-flow related [keyword](#highlight.tags.keyword).
		*/
		controlKeyword: t(keyword),
		/**
		A [keyword](#highlight.tags.keyword) that defines something.
		*/
		definitionKeyword: t(keyword),
		/**
		A [keyword](#highlight.tags.keyword) related to defining or
		interfacing with modules.
		*/
		moduleKeyword: t(keyword),
		/**
		An operator.
		*/
		operator,
		/**
		An [operator](#highlight.tags.operator) that dereferences something.
		*/
		derefOperator: t(operator),
		/**
		Arithmetic-related [operator](#highlight.tags.operator).
		*/
		arithmeticOperator: t(operator),
		/**
		Logical [operator](#highlight.tags.operator).
		*/
		logicOperator: t(operator),
		/**
		Bit [operator](#highlight.tags.operator).
		*/
		bitwiseOperator: t(operator),
		/**
		Comparison [operator](#highlight.tags.operator).
		*/
		compareOperator: t(operator),
		/**
		[Operator](#highlight.tags.operator) that updates its operand.
		*/
		updateOperator: t(operator),
		/**
		[Operator](#highlight.tags.operator) that defines something.
		*/
		definitionOperator: t(operator),
		/**
		Type-related [operator](#highlight.tags.operator).
		*/
		typeOperator: t(operator),
		/**
		Control-flow [operator](#highlight.tags.operator).
		*/
		controlOperator: t(operator),
		/**
		Program or markup punctuation.
		*/
		punctuation,
		/**
		[Punctuation](#highlight.tags.punctuation) that separates
		things.
		*/
		separator: t(punctuation),
		/**
		Bracket-style [punctuation](#highlight.tags.punctuation).
		*/
		bracket,
		/**
		Angle [brackets](#highlight.tags.bracket) (usually `<` and `>`
		tokens).
		*/
		angleBracket: t(bracket),
		/**
		Square [brackets](#highlight.tags.bracket) (usually `[` and `]`
		tokens).
		*/
		squareBracket: t(bracket),
		/**
		Parentheses (usually `(` and `)` tokens). Subtag of
		[bracket](#highlight.tags.bracket).
		*/
		paren: t(bracket),
		/**
		Braces (usually `{` and `}` tokens). Subtag of
		[bracket](#highlight.tags.bracket).
		*/
		brace: t(bracket),
		/**
		Content, for example plain text in XML or markup documents.
		*/
		content,
		/**
		[Content](#highlight.tags.content) that represents a heading.
		*/
		heading,
		/**
		A level 1 [heading](#highlight.tags.heading).
		*/
		heading1: t(heading),
		/**
		A level 2 [heading](#highlight.tags.heading).
		*/
		heading2: t(heading),
		/**
		A level 3 [heading](#highlight.tags.heading).
		*/
		heading3: t(heading),
		/**
		A level 4 [heading](#highlight.tags.heading).
		*/
		heading4: t(heading),
		/**
		A level 5 [heading](#highlight.tags.heading).
		*/
		heading5: t(heading),
		/**
		A level 6 [heading](#highlight.tags.heading).
		*/
		heading6: t(heading),
		/**
		A prose [content](#highlight.tags.content) separator (such as a horizontal rule).
		*/
		contentSeparator: t(content),
		/**
		[Content](#highlight.tags.content) that represents a list.
		*/
		list: t(content),
		/**
		[Content](#highlight.tags.content) that represents a quote.
		*/
		quote: t(content),
		/**
		[Content](#highlight.tags.content) that is emphasized.
		*/
		emphasis: t(content),
		/**
		[Content](#highlight.tags.content) that is styled strong.
		*/
		strong: t(content),
		/**
		[Content](#highlight.tags.content) that is part of a link.
		*/
		link: t(content),
		/**
		[Content](#highlight.tags.content) that is styled as code or
		monospace.
		*/
		monospace: t(content),
		/**
		[Content](#highlight.tags.content) that has a strike-through
		style.
		*/
		strikethrough: t(content),
		/**
		Inserted text in a change-tracking format.
		*/
		inserted: t(),
		/**
		Deleted text.
		*/
		deleted: t(),
		/**
		Changed text.
		*/
		changed: t(),
		/**
		An invalid or unsyntactic element.
		*/
		invalid: t(),
		/**
		Metadata or meta-instruction.
		*/
		meta,
		/**
		[Metadata](#highlight.tags.meta) that applies to the entire
		document.
		*/
		documentMeta: t(meta),
		/**
		[Metadata](#highlight.tags.meta) that annotates or adds
		attributes to a given syntactic element.
		*/
		annotation: t(meta),
		/**
		Processing instruction or preprocessor directive. Subtag of
		[meta](#highlight.tags.meta).
		*/
		processingInstruction: t(meta),
		/**
		[Modifier](#highlight.Tag^defineModifier) that indicates that a
		given element is being defined. Expected to be used with the
		various [name](#highlight.tags.name) tags.
		*/
		definition: Tag.defineModifier("definition"),
		/**
		[Modifier](#highlight.Tag^defineModifier) that indicates that
		something is constant. Mostly expected to be used with
		[variable names](#highlight.tags.variableName).
		*/
		constant: Tag.defineModifier("constant"),
		/**
		[Modifier](#highlight.Tag^defineModifier) used to indicate that
		a [variable](#highlight.tags.variableName) or [property
		name](#highlight.tags.propertyName) is being called or defined
		as a function.
		*/
		function: Tag.defineModifier("function"),
		/**
		[Modifier](#highlight.Tag^defineModifier) that can be applied to
		[names](#highlight.tags.name) to indicate that they belong to
		the language's standard environment.
		*/
		standard: Tag.defineModifier("standard"),
		/**
		[Modifier](#highlight.Tag^defineModifier) that indicates a given
		[names](#highlight.tags.name) is local to some scope.
		*/
		local: Tag.defineModifier("local"),
		/**
		A generic variant [modifier](#highlight.Tag^defineModifier) that
		can be used to tag language-specific alternative variants of
		some common tag. It is recommended for themes to define special
		forms of at least the [string](#highlight.tags.string) and
		[variable name](#highlight.tags.variableName) tags, since those
		come up a lot.
		*/
		special: Tag.defineModifier("special")
	};
	for (let name in tags) {
		let val = tags[name];
		if (val instanceof Tag) val.name = name;
	}
	tagHighlighter([
		{
			tag: tags.link,
			class: "tok-link"
		},
		{
			tag: tags.heading,
			class: "tok-heading"
		},
		{
			tag: tags.emphasis,
			class: "tok-emphasis"
		},
		{
			tag: tags.strong,
			class: "tok-strong"
		},
		{
			tag: tags.keyword,
			class: "tok-keyword"
		},
		{
			tag: tags.atom,
			class: "tok-atom"
		},
		{
			tag: tags.bool,
			class: "tok-bool"
		},
		{
			tag: tags.url,
			class: "tok-url"
		},
		{
			tag: tags.labelName,
			class: "tok-labelName"
		},
		{
			tag: tags.inserted,
			class: "tok-inserted"
		},
		{
			tag: tags.deleted,
			class: "tok-deleted"
		},
		{
			tag: tags.literal,
			class: "tok-literal"
		},
		{
			tag: tags.string,
			class: "tok-string"
		},
		{
			tag: tags.number,
			class: "tok-number"
		},
		{
			tag: [
				tags.regexp,
				tags.escape,
				tags.special(tags.string)
			],
			class: "tok-string2"
		},
		{
			tag: tags.variableName,
			class: "tok-variableName"
		},
		{
			tag: tags.local(tags.variableName),
			class: "tok-variableName tok-local"
		},
		{
			tag: tags.definition(tags.variableName),
			class: "tok-variableName tok-definition"
		},
		{
			tag: tags.special(tags.variableName),
			class: "tok-variableName2"
		},
		{
			tag: tags.definition(tags.propertyName),
			class: "tok-propertyName tok-definition"
		},
		{
			tag: tags.typeName,
			class: "tok-typeName"
		},
		{
			tag: tags.namespace,
			class: "tok-namespace"
		},
		{
			tag: tags.className,
			class: "tok-className"
		},
		{
			tag: tags.macroName,
			class: "tok-macroName"
		},
		{
			tag: tags.propertyName,
			class: "tok-propertyName"
		},
		{
			tag: tags.operator,
			class: "tok-operator"
		},
		{
			tag: tags.comment,
			class: "tok-comment"
		},
		{
			tag: tags.meta,
			class: "tok-meta"
		},
		{
			tag: tags.invalid,
			class: "tok-invalid"
		},
		{
			tag: tags.punctuation,
			class: "tok-punctuation"
		}
	]);
	// node_modules/@codemirror/language/dist/index.js
	var _a;
	/**
	Node prop stored in a parser's top syntax node to provide the
	facet that stores language-specific data for that language.
	*/
	const languageDataProp = /*@__PURE__*/ new NodeProp();
	/**
	Helper function to define a facet (to be added to the top syntax
	node(s) for a language via
	[`languageDataProp`](https://codemirror.net/6/docs/ref/#language.languageDataProp)), that will be
	used to associate language data with the language. You
	probably only need this when subclassing
	[`Language`](https://codemirror.net/6/docs/ref/#language.Language).
	*/
	function defineLanguageFacet(baseData) {
		return Facet.define({ combine: baseData ? (values) => values.concat(baseData) : void 0 });
	}
	/**
	Syntax node prop used to register sublanguages. Should be added to
	the top level node type for the language.
	*/
	const sublanguageProp = /*@__PURE__*/ new NodeProp();
	/**
	A language object manages parsing and per-language
	[metadata](https://codemirror.net/6/docs/ref/#state.EditorState.languageDataAt). Parse data is
	managed as a [Lezer](https://lezer.codemirror.net) tree. The class
	can be used directly, via the [`LRLanguage`](https://codemirror.net/6/docs/ref/#language.LRLanguage)
	subclass for [Lezer](https://lezer.codemirror.net/) LR parsers, or
	via the [`StreamLanguage`](https://codemirror.net/6/docs/ref/#language.StreamLanguage) subclass
	for stream parsers.
	*/
	var Language = class {
		/**
		Construct a language object. If you need to invoke this
		directly, first define a data facet with
		[`defineLanguageFacet`](https://codemirror.net/6/docs/ref/#language.defineLanguageFacet), and then
		configure your parser to [attach](https://codemirror.net/6/docs/ref/#language.languageDataProp) it
		to the language's outer syntax node.
		*/
		constructor(data, parser, extraExtensions = [], name = "") {
			this.data = data;
			this.name = name;
			if (!EditorState.prototype.hasOwnProperty("tree")) Object.defineProperty(EditorState.prototype, "tree", { get() {
				return syntaxTree(this);
			} });
			this.parser = parser;
			this.extension = [language.of(this), EditorState.languageData.of((state, pos, side) => {
				let top = topNodeAt(state, pos, side), data = top.type.prop(languageDataProp);
				if (!data) return [];
				let base = state.facet(data), sub = top.type.prop(sublanguageProp);
				if (sub) {
					let innerNode = top.resolve(pos - top.from, side);
					for (let sublang of sub) if (sublang.test(innerNode, state)) {
						let data = state.facet(sublang.facet);
						return sublang.type == "replace" ? data : data.concat(base);
					}
				}
				return base;
			})].concat(extraExtensions);
		}
		/**
		Query whether this language is active at the given position.
		*/
		isActiveAt(state, pos, side = -1) {
			return topNodeAt(state, pos, side).type.prop(languageDataProp) == this.data;
		}
		/**
		Find the document regions that were parsed using this language.
		The returned regions will _include_ any nested languages rooted
		in this language, when those exist.
		*/
		findRegions(state) {
			let lang = state.facet(language);
			if ((lang === null || lang === void 0 ? void 0 : lang.data) == this.data) return [{
				from: 0,
				to: state.doc.length
			}];
			if (!lang || !lang.allowsNesting) return [];
			let result = [];
			let explore = (tree, from) => {
				if (tree.prop(languageDataProp) == this.data) {
					result.push({
						from,
						to: from + tree.length
					});
					return;
				}
				let mount = tree.prop(NodeProp.mounted);
				if (mount) {
					if (mount.tree.prop(languageDataProp) == this.data) {
						if (mount.overlay) for (let r of mount.overlay) result.push({
							from: r.from + from,
							to: r.to + from
						});
						else result.push({
							from,
							to: from + tree.length
						});
						return;
					} else if (mount.overlay) {
						let size = result.length;
						explore(mount.tree, mount.overlay[0].from + from);
						if (result.length > size) return;
					}
				}
				for (let i = 0; i < tree.children.length; i++) {
					let ch = tree.children[i];
					if (ch instanceof Tree) explore(ch, tree.positions[i] + from);
				}
			};
			explore(syntaxTree(state), 0);
			return result;
		}
		/**
		Indicates whether this language allows nested languages. The
		default implementation returns true.
		*/
		get allowsNesting() {
			return true;
		}
	};
	/**
	@internal
	*/
	Language.setState = /*@__PURE__*/ StateEffect.define();
	function topNodeAt(state, pos, side) {
		let topLang = state.facet(language), tree = syntaxTree(state).topNode;
		if (!topLang || topLang.allowsNesting) {
			for (let node = tree; node; node = node.enter(pos, side, IterMode.ExcludeBuffers | IterMode.EnterBracketed)) if (node.type.isTop) tree = node;
		}
		return tree;
	}
	/**
	A subclass of [`Language`](https://codemirror.net/6/docs/ref/#language.Language) for use with Lezer
	[LR parsers](https://lezer.codemirror.net/docs/ref#lr.LRParser).
	*/
	var LRLanguage = class LRLanguage extends Language {
		constructor(data, parser, name) {
			super(data, parser, [], name);
			this.parser = parser;
		}
		/**
		Define a language from a parser.
		*/
		static define(spec) {
			let data = defineLanguageFacet(spec.languageData);
			return new LRLanguage(data, spec.parser.configure({ props: [languageDataProp.add((type) => type.isTop ? data : void 0)] }), spec.name);
		}
		/**
		Create a new instance of this language with a reconfigured
		version of its parser and optionally a new name.
		*/
		configure(options, name) {
			return new LRLanguage(this.data, this.parser.configure(options), name || this.name);
		}
		get allowsNesting() {
			return this.parser.hasWrappers();
		}
	};
	/**
	Get the syntax tree for a state, which is the current (possibly
	incomplete) parse tree of the active
	[language](https://codemirror.net/6/docs/ref/#language.Language), or the empty tree if there is no
	language available.
	*/
	function syntaxTree(state) {
		let field = state.field(Language.state, false);
		return field ? field.tree : Tree.empty;
	}
	/**
	Lezer-style
	[`Input`](https://lezer.codemirror.net/docs/ref#common.Input)
	object for a [`Text`](https://codemirror.net/6/docs/ref/#state.Text) object.
	*/
	var DocInput = class {
		/**
		Create an input object for the given document.
		*/
		constructor(doc) {
			this.doc = doc;
			this.cursorPos = 0;
			this.string = "";
			this.cursor = doc.iter();
		}
		get length() {
			return this.doc.length;
		}
		syncTo(pos) {
			this.string = this.cursor.next(pos - this.cursorPos).value;
			this.cursorPos = pos + this.string.length;
			return this.cursorPos - this.string.length;
		}
		chunk(pos) {
			this.syncTo(pos);
			return this.string;
		}
		get lineChunks() {
			return true;
		}
		read(from, to) {
			let stringStart = this.cursorPos - this.string.length;
			if (from < stringStart || to >= this.cursorPos) return this.doc.sliceString(from, to);
			else return this.string.slice(from - stringStart, to - stringStart);
		}
	};
	let currentContext = null;
	/**
	A parse context provided to parsers working on the editor content.
	*/
	var ParseContext = class ParseContext {
		constructor(parser, state, fragments = [], tree, treeLen, viewport, skipped, scheduleOn) {
			this.parser = parser;
			this.state = state;
			this.fragments = fragments;
			this.tree = tree;
			this.treeLen = treeLen;
			this.viewport = viewport;
			this.skipped = skipped;
			this.scheduleOn = scheduleOn;
			this.parse = null;
			/**
			@internal
			*/
			this.tempSkipped = [];
		}
		/**
		@internal
		*/
		static create(parser, state, viewport) {
			return new ParseContext(parser, state, [], Tree.empty, 0, viewport, [], null);
		}
		startParse() {
			return this.parser.startParse(new DocInput(this.state.doc), this.fragments);
		}
		/**
		@internal
		*/
		work(until, upto) {
			if (upto != null && upto >= this.state.doc.length) upto = void 0;
			if (this.tree != Tree.empty && this.isDone(upto !== null && upto !== void 0 ? upto : this.state.doc.length)) {
				this.takeTree();
				return true;
			}
			return this.withContext(() => {
				var _a;
				if (typeof until == "number") {
					let endTime = Date.now() + until;
					until = () => Date.now() > endTime;
				}
				if (!this.parse) this.parse = this.startParse();
				if (upto != null && (this.parse.stoppedAt == null || this.parse.stoppedAt > upto) && upto < this.state.doc.length) this.parse.stopAt(upto);
				for (;;) {
					let done = this.parse.advance();
					if (done) {
						this.fragments = this.withoutTempSkipped(TreeFragment.addTree(done, this.fragments, this.parse.stoppedAt != null));
						this.treeLen = (_a = this.parse.stoppedAt) !== null && _a !== void 0 ? _a : this.state.doc.length;
						this.tree = done;
						this.parse = null;
						if (this.treeLen < (upto !== null && upto !== void 0 ? upto : this.state.doc.length)) this.parse = this.startParse();
						else return true;
					}
					if (until()) return false;
				}
			});
		}
		/**
		@internal
		*/
		takeTree() {
			let pos, tree;
			if (this.parse && (pos = this.parse.parsedPos) >= this.treeLen) {
				if (this.parse.stoppedAt == null || this.parse.stoppedAt > pos) this.parse.stopAt(pos);
				this.withContext(() => {
					while (!(tree = this.parse.advance()));
				});
				this.treeLen = pos;
				this.tree = tree;
				this.fragments = this.withoutTempSkipped(TreeFragment.addTree(this.tree, this.fragments, true));
				this.parse = null;
			}
		}
		withContext(f) {
			let prev = currentContext;
			currentContext = this;
			try {
				return f();
			} finally {
				currentContext = prev;
			}
		}
		withoutTempSkipped(fragments) {
			for (let r; r = this.tempSkipped.pop();) fragments = cutFragments(fragments, r.from, r.to);
			return fragments;
		}
		/**
		@internal
		*/
		changes(changes, newState) {
			let { fragments, tree, treeLen, viewport, skipped } = this;
			this.takeTree();
			if (!changes.empty) {
				let ranges = [];
				changes.iterChangedRanges((fromA, toA, fromB, toB) => ranges.push({
					fromA,
					toA,
					fromB,
					toB
				}));
				fragments = TreeFragment.applyChanges(fragments, ranges);
				tree = Tree.empty;
				treeLen = 0;
				viewport = {
					from: changes.mapPos(viewport.from, -1),
					to: changes.mapPos(viewport.to, 1)
				};
				if (this.skipped.length) {
					skipped = [];
					for (let r of this.skipped) {
						let from = changes.mapPos(r.from, 1), to = changes.mapPos(r.to, -1);
						if (from < to) skipped.push({
							from,
							to
						});
					}
				}
			}
			return new ParseContext(this.parser, newState, fragments, tree, treeLen, viewport, skipped, this.scheduleOn);
		}
		/**
		@internal
		*/
		updateViewport(viewport) {
			if (this.viewport.from == viewport.from && this.viewport.to == viewport.to) return false;
			this.viewport = viewport;
			let startLen = this.skipped.length;
			for (let i = 0; i < this.skipped.length; i++) {
				let { from, to } = this.skipped[i];
				if (from < viewport.to && to > viewport.from) {
					this.fragments = cutFragments(this.fragments, from, to);
					this.skipped.splice(i--, 1);
				}
			}
			if (this.skipped.length >= startLen) return false;
			this.reset();
			return true;
		}
		/**
		@internal
		*/
		reset() {
			if (this.parse) {
				this.takeTree();
				this.parse = null;
			}
		}
		/**
		Notify the parse scheduler that the given region was skipped
		because it wasn't in view, and the parse should be restarted
		when it comes into view.
		*/
		skipUntilInView(from, to) {
			this.skipped.push({
				from,
				to
			});
		}
		/**
		Returns a parser intended to be used as placeholder when
		asynchronously loading a nested parser. It'll skip its input and
		mark it as not-really-parsed, so that the next update will parse
		it again.
		
		When `until` is given, a reparse will be scheduled when that
		promise resolves.
		*/
		static getSkippingParser(until) {
			return new class extends Parser {
				createParse(input, fragments, ranges) {
					let from = ranges[0].from, to = ranges[ranges.length - 1].to;
					return {
						parsedPos: from,
						advance() {
							let cx = currentContext;
							if (cx) {
								for (let r of ranges) cx.tempSkipped.push(r);
								if (until) cx.scheduleOn = cx.scheduleOn ? Promise.all([cx.scheduleOn, until]) : until;
							}
							this.parsedPos = to;
							return new Tree(NodeType.none, [], [], to - from);
						},
						stoppedAt: null,
						stopAt() {}
					};
				}
			}();
		}
		/**
		@internal
		*/
		isDone(upto) {
			upto = Math.min(upto, this.state.doc.length);
			let frags = this.fragments;
			return this.treeLen >= upto && frags.length && frags[0].from == 0 && frags[0].to >= upto;
		}
		/**
		Get the context for the current parse, or `null` if no editor
		parse is in progress.
		*/
		static get() {
			return currentContext;
		}
	};
	function cutFragments(fragments, from, to) {
		return TreeFragment.applyChanges(fragments, [{
			fromA: from,
			toA: to,
			fromB: from,
			toB: to
		}]);
	}
	var LanguageState = class LanguageState {
		constructor(context) {
			this.context = context;
			this.tree = context.tree;
		}
		apply(tr) {
			if (!tr.docChanged && this.tree == this.context.tree) return this;
			let newCx = this.context.changes(tr.changes, tr.state);
			let upto = this.context.treeLen == tr.startState.doc.length ? void 0 : Math.max(tr.changes.mapPos(this.context.treeLen), newCx.viewport.to);
			if (!newCx.work(20, upto)) newCx.takeTree();
			return new LanguageState(newCx);
		}
		static init(state) {
			let vpTo = Math.min(3e3, state.doc.length);
			let parseState = ParseContext.create(state.facet(language).parser, state, {
				from: 0,
				to: vpTo
			});
			if (!parseState.work(20, vpTo)) parseState.takeTree();
			return new LanguageState(parseState);
		}
	};
	Language.state = /*@__PURE__*/ StateField.define({
		create: LanguageState.init,
		update(value, tr) {
			for (let e of tr.effects) if (e.is(Language.setState)) return e.value;
			if (tr.startState.facet(language) != tr.state.facet(language)) return LanguageState.init(tr.state);
			return value.apply(tr);
		}
	});
	let requestIdle = (callback) => {
		let timeout = setTimeout(() => callback(), 500);
		return () => clearTimeout(timeout);
	};
	if (typeof requestIdleCallback != "undefined") requestIdle = (callback) => {
		let idle = -1, timeout = setTimeout(() => {
			idle = requestIdleCallback(callback, { timeout: 400 });
		}, 100);
		return () => idle < 0 ? clearTimeout(timeout) : cancelIdleCallback(idle);
	};
	const isInputPending = typeof navigator != "undefined" && ((_a = navigator.scheduling) === null || _a === void 0 ? void 0 : _a.isInputPending) ? () => navigator.scheduling.isInputPending() : null;
	const parseWorker = /*@__PURE__*/ ViewPlugin.fromClass(class ParseWorker {
		constructor(view) {
			this.view = view;
			this.working = null;
			this.workScheduled = 0;
			this.chunkEnd = -1;
			this.chunkBudget = -1;
			this.work = this.work.bind(this);
			this.scheduleWork();
		}
		update(update) {
			let cx = this.view.state.field(Language.state).context;
			if (cx.updateViewport(update.view.viewport) || this.view.viewport.to > cx.treeLen) this.scheduleWork();
			if (update.docChanged || update.selectionSet) {
				if (this.view.hasFocus) this.chunkBudget += 50;
				this.scheduleWork();
			}
			this.checkAsyncSchedule(cx);
		}
		scheduleWork() {
			if (this.working) return;
			let { state } = this.view, field = state.field(Language.state);
			if (field.tree != field.context.tree || !field.context.isDone(state.doc.length)) this.working = requestIdle(this.work);
		}
		work(deadline) {
			this.working = null;
			let now = Date.now();
			if (this.chunkEnd < now && (this.chunkEnd < 0 || this.view.hasFocus)) {
				this.chunkEnd = now + 3e4;
				this.chunkBudget = 3e3;
			}
			if (this.chunkBudget <= 0) return;
			let { state, viewport: { to: vpTo } } = this.view, field = state.field(Language.state);
			if (field.tree == field.context.tree && field.context.isDone(vpTo + 1e5)) return;
			let endTime = Date.now() + Math.min(this.chunkBudget, 100, deadline && !isInputPending ? Math.max(25, deadline.timeRemaining() - 5) : 1e9);
			let viewportFirst = field.context.treeLen < vpTo && state.doc.length > vpTo + 1e3;
			let done = field.context.work(() => {
				return isInputPending && isInputPending() || Date.now() > endTime;
			}, vpTo + (viewportFirst ? 0 : 1e5));
			this.chunkBudget -= Date.now() - now;
			if (done || this.chunkBudget <= 0) {
				field.context.takeTree();
				this.view.dispatch({ effects: Language.setState.of(new LanguageState(field.context)) });
			}
			if (this.chunkBudget > 0 && !(done && !viewportFirst)) this.scheduleWork();
			this.checkAsyncSchedule(field.context);
		}
		checkAsyncSchedule(cx) {
			if (cx.scheduleOn) {
				this.workScheduled++;
				cx.scheduleOn.then(() => this.scheduleWork()).catch((err) => logException(this.view.state, err)).then(() => this.workScheduled--);
				cx.scheduleOn = null;
			}
		}
		destroy() {
			if (this.working) this.working();
		}
		isWorking() {
			return !!(this.working || this.workScheduled > 0);
		}
	}, { eventHandlers: { focus() {
		this.scheduleWork();
	} } });
	/**
	The facet used to associate a language with an editor state. Used
	by `Language` object's `extension` property (so you don't need to
	manually wrap your languages in this). Can be used to access the
	current language on a state.
	*/
	const language = /*@__PURE__*/ Facet.define({
		combine(languages) {
			return languages.length ? languages[0] : null;
		},
		enables: (language) => [
			Language.state,
			parseWorker,
			EditorView.contentAttributes.compute([language], (state) => {
				let lang = state.facet(language);
				return lang && lang.name ? { "data-language": lang.name } : {};
			})
		]
	});
	/**
	This class bundles a [language](https://codemirror.net/6/docs/ref/#language.Language) with an
	optional set of supporting extensions. Language packages are
	encouraged to export a function that optionally takes a
	configuration object and returns a `LanguageSupport` instance, as
	the main way for client code to use the package.
	*/
	var LanguageSupport = class {
		/**
		Create a language support object.
		*/
		constructor(language, support = []) {
			this.language = language;
			this.support = support;
			this.extension = [language, support];
		}
	};
	/**
	Facet that defines a way to provide a function that computes the
	appropriate indentation depth, as a column number (see
	[`indentString`](https://codemirror.net/6/docs/ref/#language.indentString)), at the start of a given
	line. A return value of `null` indicates no indentation can be
	determined, and the line should inherit the indentation of the one
	above it. A return value of `undefined` defers to the next indent
	service.
	*/
	const indentService = /*@__PURE__*/ Facet.define();
	/**
	Facet for overriding the unit by which indentation happens. Should
	be a string consisting entirely of the same whitespace character.
	When not set, this defaults to 2 spaces.
	*/
	const indentUnit = /*@__PURE__*/ Facet.define({ combine: (values) => {
		if (!values.length) return "  ";
		let unit = values[0];
		if (!unit || /\S/.test(unit) || Array.from(unit).some((e) => e != unit[0])) throw new Error("Invalid indent unit: " + JSON.stringify(values[0]));
		return unit;
	} });
	/**
	Return the _column width_ of an indent unit in the state.
	Determined by the [`indentUnit`](https://codemirror.net/6/docs/ref/#language.indentUnit)
	facet, and [`tabSize`](https://codemirror.net/6/docs/ref/#state.EditorState^tabSize) when that
	contains tabs.
	*/
	function getIndentUnit(state) {
		let unit = state.facet(indentUnit);
		return unit.charCodeAt(0) == 9 ? state.tabSize * unit.length : unit.length;
	}
	/**
	Create an indentation string that covers columns 0 to `cols`.
	Will use tabs for as much of the columns as possible when the
	[`indentUnit`](https://codemirror.net/6/docs/ref/#language.indentUnit) facet contains
	tabs.
	*/
	function indentString(state, cols) {
		let result = "", ts = state.tabSize, ch = state.facet(indentUnit)[0];
		if (ch == "	") {
			while (cols >= ts) {
				result += "	";
				cols -= ts;
			}
			ch = " ";
		}
		for (let i = 0; i < cols; i++) result += ch;
		return result;
	}
	/**
	Get the indentation, as a column number, at the given position.
	Will first consult any [indent services](https://codemirror.net/6/docs/ref/#language.indentService)
	that are registered, and if none of those return an indentation,
	this will check the syntax tree for the [indent node
	prop](https://codemirror.net/6/docs/ref/#language.indentNodeProp) and use that if found. Returns a
	number when an indentation could be determined, and null
	otherwise.
	*/
	function getIndentation(context, pos) {
		if (context instanceof EditorState) context = new IndentContext(context);
		for (let service of context.state.facet(indentService)) {
			let result = service(context, pos);
			if (result !== void 0) return result;
		}
		let tree = syntaxTree(context.state);
		return tree.length >= pos ? syntaxIndentation(context, tree, pos) : null;
	}
	/**
	Indentation contexts are used when calling [indentation
	services](https://codemirror.net/6/docs/ref/#language.indentService). They provide helper utilities
	useful in indentation logic, and can selectively override the
	indentation reported for some lines.
	*/
	var IndentContext = class {
		/**
		Create an indent context.
		*/
		constructor(state, options = {}) {
			this.state = state;
			this.options = options;
			this.unit = getIndentUnit(state);
		}
		/**
		Get a description of the line at the given position, taking
		[simulated line
		breaks](https://codemirror.net/6/docs/ref/#language.IndentContext.constructor^options.simulateBreak)
		into account. If there is such a break at `pos`, the `bias`
		argument determines whether the part of the line line before or
		after the break is used.
		*/
		lineAt(pos, bias = 1) {
			let line = this.state.doc.lineAt(pos);
			let { simulateBreak, simulateDoubleBreak } = this.options;
			if (simulateBreak != null && simulateBreak >= line.from && simulateBreak <= line.to) {
				if (simulateDoubleBreak && simulateBreak == pos) return {
					text: "",
					from: pos
				};
				else if (bias < 0 ? simulateBreak < pos : simulateBreak <= pos) return {
					text: line.text.slice(simulateBreak - line.from),
					from: simulateBreak
				};
				else return {
					text: line.text.slice(0, simulateBreak - line.from),
					from: line.from
				};
			}
			return line;
		}
		/**
		Get the text directly after `pos`, either the entire line
		or the next 100 characters, whichever is shorter.
		*/
		textAfterPos(pos, bias = 1) {
			if (this.options.simulateDoubleBreak && pos == this.options.simulateBreak) return "";
			let { text, from } = this.lineAt(pos, bias);
			return text.slice(pos - from, Math.min(text.length, pos + 100 - from));
		}
		/**
		Find the column for the given position.
		*/
		column(pos, bias = 1) {
			let { text, from } = this.lineAt(pos, bias);
			let result = this.countColumn(text, pos - from);
			let override = this.options.overrideIndentation ? this.options.overrideIndentation(from) : -1;
			if (override > -1) result += override - this.countColumn(text, text.search(/\S|$/));
			return result;
		}
		/**
		Find the column position (taking tabs into account) of the given
		position in the given string.
		*/
		countColumn(line, pos = line.length) {
			return countColumn(line, this.state.tabSize, pos);
		}
		/**
		Find the indentation column of the line at the given point.
		*/
		lineIndent(pos, bias = 1) {
			let { text, from } = this.lineAt(pos, bias);
			let override = this.options.overrideIndentation;
			if (override) {
				let overriden = override(from);
				if (overriden > -1) return overriden;
			}
			return this.countColumn(text, text.search(/\S|$/));
		}
		/**
		Returns the [simulated line
		break](https://codemirror.net/6/docs/ref/#language.IndentContext.constructor^options.simulateBreak)
		for this context, if any.
		*/
		get simulatedBreak() {
			return this.options.simulateBreak || null;
		}
	};
	/**
	A syntax tree node prop used to associate indentation strategies
	with node types. Such a strategy is a function from an indentation
	context to a column number (see also
	[`indentString`](https://codemirror.net/6/docs/ref/#language.indentString)) or null, where null
	indicates that no definitive indentation can be determined.
	*/
	const indentNodeProp = /*@__PURE__*/ new NodeProp();
	function syntaxIndentation(cx, ast, pos) {
		let stack = ast.resolveStack(pos);
		let inner = ast.resolveInner(pos, -1).resolve(pos, 0).enterUnfinishedNodesBefore(pos);
		if (inner != stack.node) {
			let add = [];
			for (let cur = inner; cur && !(cur.from < stack.node.from || cur.to > stack.node.to || cur.from == stack.node.from && cur.type == stack.node.type); cur = cur.parent) add.push(cur);
			for (let i = add.length - 1; i >= 0; i--) stack = {
				node: add[i],
				next: stack
			};
		}
		return indentFor(stack, cx, pos);
	}
	function indentFor(stack, cx, pos) {
		for (let cur = stack; cur; cur = cur.next) {
			let strategy = indentStrategy(cur.node);
			if (strategy) return strategy(TreeIndentContext.create(cx, pos, cur));
		}
		return 0;
	}
	function ignoreClosed(cx) {
		return cx.pos == cx.options.simulateBreak && cx.options.simulateDoubleBreak;
	}
	function indentStrategy(tree) {
		let strategy = tree.type.prop(indentNodeProp);
		if (strategy) return strategy;
		let first = tree.firstChild, close;
		if (first && (close = first.type.prop(NodeProp.closedBy))) {
			let last = tree.lastChild, closed = last && close.indexOf(last.name) > -1;
			return (cx) => delimitedStrategy(cx, true, 1, void 0, closed && !ignoreClosed(cx) ? last.from : void 0);
		}
		return tree.parent == null ? topIndent : null;
	}
	function topIndent() {
		return 0;
	}
	/**
	Objects of this type provide context information and helper
	methods to indentation functions registered on syntax nodes.
	*/
	var TreeIndentContext = class TreeIndentContext extends IndentContext {
		constructor(base, pos, context) {
			super(base.state, base.options);
			this.base = base;
			this.pos = pos;
			this.context = context;
		}
		/**
		The syntax tree node to which the indentation strategy
		applies.
		*/
		get node() {
			return this.context.node;
		}
		/**
		@internal
		*/
		static create(base, pos, context) {
			return new TreeIndentContext(base, pos, context);
		}
		/**
		Get the text directly after `this.pos`, either the entire line
		or the next 100 characters, whichever is shorter.
		*/
		get textAfter() {
			return this.textAfterPos(this.pos);
		}
		/**
		Get the indentation at the reference line for `this.node`, which
		is the line on which it starts, unless there is a node that is
		_not_ a parent of this node covering the start of that line. If
		so, the line at the start of that node is tried, again skipping
		on if it is covered by another such node.
		*/
		get baseIndent() {
			return this.baseIndentFor(this.node);
		}
		/**
		Get the indentation for the reference line of the given node
		(see [`baseIndent`](https://codemirror.net/6/docs/ref/#language.TreeIndentContext.baseIndent)).
		*/
		baseIndentFor(node) {
			let line = this.state.doc.lineAt(node.from);
			for (;;) {
				let atBreak = node.resolve(line.from);
				while (atBreak.parent && atBreak.parent.from == atBreak.from) atBreak = atBreak.parent;
				if (isParent(atBreak, node)) break;
				line = this.state.doc.lineAt(atBreak.from);
			}
			return this.lineIndent(line.from);
		}
		/**
		Continue looking for indentations in the node's parent nodes,
		and return the result of that.
		*/
		continue() {
			return indentFor(this.context.next, this.base, this.pos);
		}
	};
	function isParent(parent, of) {
		for (let cur = of; cur; cur = cur.parent) if (parent == cur) return true;
		return false;
	}
	function bracketedAligned(context) {
		let tree = context.node;
		let openToken = tree.childAfter(tree.from), last = tree.lastChild;
		if (!openToken) return null;
		let sim = context.options.simulateBreak;
		let openLine = context.state.doc.lineAt(openToken.from);
		let lineEnd = sim == null || sim <= openLine.from ? openLine.to : Math.min(openLine.to, sim);
		for (let pos = openToken.to;;) {
			let next = tree.childAfter(pos);
			if (!next || next == last) return null;
			if (!next.type.isSkipped) {
				if (next.from >= lineEnd) return null;
				let space = /^ */.exec(openLine.text.slice(openToken.to - openLine.from))[0].length;
				return {
					from: openToken.from,
					to: openToken.to + space
				};
			}
			pos = next.to;
		}
	}
	/**
	An indentation strategy for delimited (usually bracketed) nodes.
	Will, by default, indent one unit more than the parent's base
	indent unless the line starts with a closing token. When `align`
	is true and there are non-skipped nodes on the node's opening
	line, the content of the node will be aligned with the end of the
	opening node, like this:
	
	foo(bar,
	baz)
	*/
	function delimitedIndent({ closing, align = true, units = 1 }) {
		return (context) => delimitedStrategy(context, align, units, closing);
	}
	function delimitedStrategy(context, align, units, closing, closedAt) {
		let after = context.textAfter, space = after.match(/^\s*/)[0].length;
		let closed = closing && after.slice(space, space + closing.length) == closing || closedAt == context.pos + space;
		let aligned = align ? bracketedAligned(context) : null;
		if (aligned) return closed ? context.column(aligned.from) : context.column(aligned.to);
		return context.baseIndent + (closed ? 0 : context.unit * units);
	}
	/**
	An indentation strategy that aligns a node's content to its base
	indentation.
	*/
	const flatIndent = (context) => context.baseIndent;
	/**
	Creates an indentation strategy that, by default, indents
	continued lines one unit more than the node's base indentation.
	You can provide `except` to prevent indentation of lines that
	match a pattern (for example `/^else\b/` in `if`/`else`
	constructs), and you can change the amount of units used with the
	`units` option.
	*/
	function continuedIndent({ except, units = 1 } = {}) {
		return (context) => {
			let matchExcept = except && except.test(context.textAfter);
			return context.baseIndent + (matchExcept ? 0 : units * context.unit);
		};
	}
	/**
	This node prop is used to associate folding information with
	syntax node types. Given a syntax node, it should check whether
	that tree is foldable and return the range that can be collapsed
	when it is.
	*/
	const foldNodeProp = /*@__PURE__*/ new NodeProp();
	/**
	[Fold](https://codemirror.net/6/docs/ref/#language.foldNodeProp) function that folds everything but
	the first and the last child of a syntax node. Useful for nodes
	that start and end with delimiters.
	*/
	function foldInside(node) {
		let first = node.firstChild, last = node.lastChild;
		return first && first.to < last.from ? {
			from: first.to,
			to: last.type.isError ? node.to : last.from
		} : null;
	}
	/**
	A highlight style associates CSS styles with highlighting
	[tags](https://lezer.codemirror.net/docs/ref#highlight.Tag).
	*/
	var HighlightStyle = class HighlightStyle {
		constructor(specs, options) {
			this.specs = specs;
			let modSpec;
			function def(spec) {
				let cls = StyleModule.newName();
				(modSpec || (modSpec = Object.create(null)))["." + cls] = spec;
				return cls;
			}
			const all = typeof options.all == "string" ? options.all : options.all ? def(options.all) : void 0;
			const scopeOpt = options.scope;
			this.scope = scopeOpt instanceof Language ? (type) => type.prop(languageDataProp) == scopeOpt.data : scopeOpt ? (type) => type == scopeOpt : void 0;
			this.style = tagHighlighter(specs.map((style) => ({
				tag: style.tag,
				class: style.class || def(Object.assign({}, style, { tag: null }))
			})), { all }).style;
			this.module = modSpec ? new StyleModule(modSpec) : null;
			this.themeType = options.themeType;
		}
		/**
		Create a highlighter style that associates the given styles to
		the given tags. The specs must be objects that hold a style tag
		or array of tags in their `tag` property, and either a single
		`class` property providing a static CSS class (for highlighter
		that rely on external styling), or a
		[`style-mod`](https://code.haverbeke.berlin/marijn/style-mod#documentation)-style
		set of CSS properties (which define the styling for those tags).
		
		The CSS rules created for a highlighter will be emitted in the
		order of the spec's properties. That means that for elements that
		have multiple tags associated with them, styles defined further
		down in the list will have a higher CSS precedence than styles
		defined earlier.
		*/
		static define(specs, options) {
			return new HighlightStyle(specs, options || {});
		}
	};
	const highlighterFacet = /*@__PURE__*/ Facet.define();
	const fallbackHighlighter = /*@__PURE__*/ Facet.define({ combine(values) {
		return values.length ? [values[0]] : null;
	} });
	function getHighlighters(state) {
		let main = state.facet(highlighterFacet);
		return main.length ? main : state.facet(fallbackHighlighter);
	}
	/**
	Wrap a highlighter in an editor extension that uses it to apply
	syntax highlighting to the editor content.
	
	When multiple (non-fallback) styles are provided, the styling
	applied is the union of the classes they emit.
	*/
	function syntaxHighlighting(highlighter, options) {
		let ext = [treeHighlighter], themeType;
		if (highlighter instanceof HighlightStyle) {
			if (highlighter.module) ext.push(EditorView.styleModule.of(highlighter.module));
			themeType = highlighter.themeType;
		}
		if (options === null || options === void 0 ? void 0 : options.fallback) ext.push(fallbackHighlighter.of(highlighter));
		else if (themeType) ext.push(highlighterFacet.computeN([EditorView.darkTheme], (state) => {
			return state.facet(EditorView.darkTheme) == (themeType == "dark") ? [highlighter] : [];
		}));
		else ext.push(highlighterFacet.of(highlighter));
		return ext;
	}
	var TreeHighlighter = class {
		constructor(view) {
			this.markCache = Object.create(null);
			this.tree = syntaxTree(view.state);
			this.decorations = this.buildDeco(view, getHighlighters(view.state));
			this.decoratedTo = view.viewport.to;
		}
		update(update) {
			let tree = syntaxTree(update.state), highlighters = getHighlighters(update.state);
			let styleChange = highlighters != getHighlighters(update.startState);
			let { viewport } = update.view, decoratedToMapped = update.changes.mapPos(this.decoratedTo, 1);
			if (tree.length < viewport.to && !styleChange && tree.type == this.tree.type && decoratedToMapped >= viewport.to) {
				this.decorations = this.decorations.map(update.changes);
				this.decoratedTo = decoratedToMapped;
			} else if (tree != this.tree || update.viewportChanged || styleChange) {
				this.tree = tree;
				this.decorations = this.buildDeco(update.view, highlighters);
				this.decoratedTo = viewport.to;
			}
		}
		buildDeco(view, highlighters) {
			if (!highlighters || !this.tree.length) return Decoration.none;
			let builder = new RangeSetBuilder();
			for (let { from, to } of view.visibleRanges) highlightTree(this.tree, highlighters, (from, to, style) => {
				builder.add(from, to, this.markCache[style] || (this.markCache[style] = Decoration.mark({ class: style })));
			}, from, to);
			return builder.finish();
		}
	};
	const treeHighlighter = /*@__PURE__*/ Prec.high(/*@__PURE__*/ ViewPlugin.fromClass(TreeHighlighter, { decorations: (v) => v.decorations }));
	/**
	A default highlight style (works well with light themes).
	*/
	const defaultHighlightStyle = /*@__PURE__*/ HighlightStyle.define([
		{
			tag: tags.meta,
			color: "#404740"
		},
		{
			tag: tags.link,
			textDecoration: "underline"
		},
		{
			tag: tags.heading,
			textDecoration: "underline",
			fontWeight: "bold"
		},
		{
			tag: tags.emphasis,
			fontStyle: "italic"
		},
		{
			tag: tags.strong,
			fontWeight: "bold"
		},
		{
			tag: tags.strikethrough,
			textDecoration: "line-through"
		},
		{
			tag: tags.keyword,
			color: "#708"
		},
		{
			tag: [
				tags.atom,
				tags.bool,
				tags.url,
				tags.contentSeparator,
				tags.labelName
			],
			color: "#219"
		},
		{
			tag: [tags.literal, tags.inserted],
			color: "#164"
		},
		{
			tag: [tags.string, tags.deleted],
			color: "#a11"
		},
		{
			tag: [
				tags.regexp,
				tags.escape,
				/*@__PURE__*/ tags.special(tags.string)
			],
			color: "#e40"
		},
		{
			tag: /*@__PURE__*/ tags.definition(tags.variableName),
			color: "#00f"
		},
		{
			tag: /*@__PURE__*/ tags.local(tags.variableName),
			color: "#30a"
		},
		{
			tag: [tags.typeName, tags.namespace],
			color: "#085"
		},
		{
			tag: tags.className,
			color: "#167"
		},
		{
			tag: [/*@__PURE__*/ tags.special(tags.variableName), tags.macroName],
			color: "#256"
		},
		{
			tag: /*@__PURE__*/ tags.definition(tags.propertyName),
			color: "#00c"
		},
		{
			tag: tags.comment,
			color: "#940"
		},
		{
			tag: tags.invalid,
			color: "#f00"
		}
	]);
	const baseTheme = /*@__PURE__*/ EditorView.baseTheme({
		"&.cm-focused .cm-matchingBracket": { backgroundColor: "#328c8252" },
		"&.cm-focused .cm-nonmatchingBracket": { backgroundColor: "#bb555544" }
	});
	const DefaultScanDist = 1e4;
	const DefaultBrackets = "()[]{}";
	const bracketMatchingConfig = /*@__PURE__*/ Facet.define({ combine(configs) {
		return combineConfig(configs, {
			afterCursor: true,
			brackets: DefaultBrackets,
			maxScanDistance: DefaultScanDist,
			renderMatch: defaultRenderMatch
		});
	} });
	const matchingMark = /*@__PURE__*/ Decoration.mark({ class: "cm-matchingBracket" });
	const nonmatchingMark = /*@__PURE__*/ Decoration.mark({ class: "cm-nonmatchingBracket" });
	function defaultRenderMatch(match) {
		let decorations = [];
		let mark = match.matched ? matchingMark : nonmatchingMark;
		decorations.push(mark.range(match.start.from, match.start.to));
		if (match.end) decorations.push(mark.range(match.end.from, match.end.to));
		return decorations;
	}
	function bracketDeco(state) {
		let decorations = [];
		let config = state.facet(bracketMatchingConfig);
		for (let range of state.selection.ranges) {
			if (!range.empty) continue;
			let match = matchBrackets(state, range.head, -1, config) || range.head > 0 && matchBrackets(state, range.head - 1, 1, config) || config.afterCursor && (matchBrackets(state, range.head, 1, config) || range.head < state.doc.length && matchBrackets(state, range.head + 1, -1, config));
			if (match) decorations = decorations.concat(config.renderMatch(match, state));
		}
		return Decoration.set(decorations, true);
	}
	const bracketMatchingUnique = [/* @__PURE__ */ ViewPlugin.fromClass(class {
		constructor(view) {
			this.paused = false;
			this.decorations = bracketDeco(view.state);
		}
		update(update) {
			if (update.docChanged || update.selectionSet || this.paused) {
				if (update.view.composing) {
					this.decorations = this.decorations.map(update.changes);
					this.paused = true;
				} else {
					this.decorations = bracketDeco(update.state);
					this.paused = false;
				}
			}
		}
	}, { decorations: (v) => v.decorations }), baseTheme];
	/**
	Create an extension that enables bracket matching. Whenever the
	cursor is next to a bracket, that bracket and the one it matches
	are highlighted. Or, when no matching bracket is found, another
	highlighting style is used to indicate this.
	*/
	function bracketMatching(config = {}) {
		return [bracketMatchingConfig.of(config), bracketMatchingUnique];
	}
	/**
	When larger syntax nodes, such as HTML tags, are marked as
	opening/closing, it can be a bit messy to treat the whole node as
	a matchable bracket. This node prop allows you to define, for such
	a node, a ‘handle’—the part of the node that is highlighted, and
	that the cursor must be on to activate highlighting in the first
	place.
	*/
	const bracketMatchingHandle = /*@__PURE__*/ new NodeProp();
	function matchingNodes(node, dir, brackets) {
		let byProp = node.prop(dir < 0 ? NodeProp.openedBy : NodeProp.closedBy);
		if (byProp) return byProp;
		if (node.name.length == 1) {
			let index = brackets.indexOf(node.name);
			if (index > -1 && index % 2 == (dir < 0 ? 1 : 0)) return [brackets[index + dir]];
		}
		return null;
	}
	function findHandle(node) {
		let hasHandle = node.type.prop(bracketMatchingHandle);
		return hasHandle ? hasHandle(node.node) : node;
	}
	/**
	Find the matching bracket for the token at `pos`, scanning
	direction `dir`. Only the `brackets` and `maxScanDistance`
	properties are used from `config`, if given. Returns null if no
	bracket was found at `pos`, or a match result otherwise.
	*/
	function matchBrackets(state, pos, dir, config = {}) {
		let maxScanDistance = config.maxScanDistance || DefaultScanDist, brackets = config.brackets || DefaultBrackets;
		let tree = syntaxTree(state), node = tree.resolveInner(pos, dir);
		for (let cur = node; cur; cur = cur.parent) {
			let matches = matchingNodes(cur.type, dir, brackets);
			if (matches && cur.from < cur.to) {
				let handle = findHandle(cur);
				if (handle && (dir > 0 ? pos >= handle.from && pos < handle.to : pos > handle.from && pos <= handle.to)) return matchMarkedBrackets(state, pos, dir, cur, handle, matches, brackets);
			}
		}
		return matchPlainBrackets(state, pos, dir, tree, node.type, maxScanDistance, brackets);
	}
	function matchMarkedBrackets(_state, _pos, dir, token, handle, matching, brackets) {
		let parent = token.parent, firstToken = {
			from: handle.from,
			to: handle.to
		};
		let depth = 0, cursor = parent === null || parent === void 0 ? void 0 : parent.cursor();
		if (cursor && (dir < 0 ? cursor.childBefore(token.from) : cursor.childAfter(token.to))) do
			if (dir < 0 ? cursor.to <= token.from : cursor.from >= token.to) {
				if (depth == 0 && matching.indexOf(cursor.type.name) > -1 && cursor.from < cursor.to) {
					let endHandle = findHandle(cursor);
					return {
						start: firstToken,
						end: endHandle ? {
							from: endHandle.from,
							to: endHandle.to
						} : void 0,
						matched: true
					};
				} else if (matchingNodes(cursor.type, dir, brackets)) depth++;
				else if (matchingNodes(cursor.type, -dir, brackets)) {
					if (depth == 0) {
						let endHandle = findHandle(cursor);
						return {
							start: firstToken,
							end: endHandle && endHandle.from < endHandle.to ? {
								from: endHandle.from,
								to: endHandle.to
							} : void 0,
							matched: false
						};
					}
					depth--;
				}
			}
		while (dir < 0 ? cursor.prevSibling() : cursor.nextSibling());
		return {
			start: firstToken,
			matched: false
		};
	}
	function matchPlainBrackets(state, pos, dir, tree, tokenType, maxScanDistance, brackets) {
		if (dir < 0 ? !pos : pos == state.doc.length) return null;
		let startCh = dir < 0 ? state.sliceDoc(pos - 1, pos) : state.sliceDoc(pos, pos + 1);
		let bracket = brackets.indexOf(startCh);
		if (bracket < 0 || bracket % 2 == 0 != dir > 0) return null;
		let startToken = {
			from: dir < 0 ? pos - 1 : pos,
			to: dir > 0 ? pos + 1 : pos
		};
		let iter = state.doc.iterRange(pos, dir > 0 ? state.doc.length : 0), depth = 0;
		for (let distance = 0; !iter.next().done && distance <= maxScanDistance;) {
			let text = iter.value;
			if (dir < 0) distance += text.length;
			let basePos = pos + distance * dir;
			for (let pos = dir > 0 ? 0 : text.length - 1, end = dir > 0 ? text.length : -1; pos != end; pos += dir) {
				let found = brackets.indexOf(text[pos]);
				if (found < 0 || tree.resolveInner(basePos + pos, 1).type != tokenType) continue;
				if (found % 2 == 0 == dir > 0) depth++;
				else if (depth == 1) return {
					start: startToken,
					end: {
						from: basePos + pos,
						to: basePos + pos + 1
					},
					matched: found >> 1 == bracket >> 1
				};
				else depth--;
			}
			if (dir > 0) distance += text.length;
		}
		return iter.done ? {
			start: startToken,
			matched: false
		} : null;
	}
	const noTokens = /*@__PURE__*/ Object.create(null);
	const typeArray = [NodeType.none];
	const warned = [];
	const byTag = /*@__PURE__*/ Object.create(null);
	const defaultTable = /*@__PURE__*/ Object.create(null);
	for (let [legacyName, name] of [
		["variable", "variableName"],
		["variable-2", "variableName.special"],
		["string-2", "string.special"],
		["def", "variableName.definition"],
		["tag", "tagName"],
		["attribute", "attributeName"],
		["type", "typeName"],
		["builtin", "variableName.standard"],
		["qualifier", "modifier"],
		["error", "invalid"],
		["header", "heading"],
		["property", "propertyName"]
	]) defaultTable[legacyName] = /*@__PURE__*/ createTokenType(noTokens, name);
	function warnForPart(part, msg) {
		if (warned.indexOf(part) > -1) return;
		warned.push(part);
		console.warn(msg);
	}
	function createTokenType(extra, tagStr) {
		let tags$1 = [];
		for (let name of tagStr.split(" ")) {
			let found = [];
			for (let part of name.split(".")) {
				let value = extra[part] || tags[part];
				if (!value) warnForPart(part, `Unknown highlighting tag ${part}`);
				else if (typeof value == "function") {
					if (!found.length) warnForPart(part, `Modifier ${part} used at start of tag`);
					else found = found.map(value);
				} else if (found.length) warnForPart(part, `Tag ${part} used as modifier`);
				else found = Array.isArray(value) ? value : [value];
			}
			for (let tag of found) tags$1.push(tag);
		}
		if (!tags$1.length) return 0;
		let name = tagStr.replace(/ /g, "_"), key = name + " " + tags$1.map((t) => t.id);
		let known = byTag[key];
		if (known) return known.id;
		let type = byTag[key] = NodeType.define({
			id: typeArray.length,
			name,
			props: [styleTags({ [name]: tags$1 })]
		});
		typeArray.push(type);
		return type.id;
	}
	Direction.RTL, Direction.LTR;
	// node_modules/@codemirror/commands/dist/index.js
	/**
	Comment or uncomment the current selection. Will use line comments
	if available, otherwise falling back to block comments.
	*/
	const toggleComment = (target) => {
		let { state } = target, line = state.doc.lineAt(state.selection.main.from), config = getConfig(target.state, line.from);
		return config.line ? toggleLineComment(target) : config.block ? toggleBlockCommentByLine(target) : false;
	};
	function command(f, option) {
		return ({ state, dispatch }) => {
			if (state.readOnly) return false;
			let tr = f(option, state);
			if (!tr) return false;
			dispatch(state.update(tr));
			return true;
		};
	}
	/**
	Comment or uncomment the current selection using line comments.
	The line comment syntax is taken from the
	[`commentTokens`](https://codemirror.net/6/docs/ref/#commands.CommentTokens) [language
	data](https://codemirror.net/6/docs/ref/#state.EditorState.languageDataAt).
	*/
	const toggleLineComment = /*@__PURE__*/ command(changeLineComment, 0);
	/**
	Comment or uncomment the current selection using block comments.
	The block comment syntax is taken from the
	[`commentTokens`](https://codemirror.net/6/docs/ref/#commands.CommentTokens) [language
	data](https://codemirror.net/6/docs/ref/#state.EditorState.languageDataAt).
	*/
	const toggleBlockComment = /*@__PURE__*/ command(changeBlockComment, 0);
	/**
	Comment or uncomment the lines around the current selection using
	block comments.
	*/
	const toggleBlockCommentByLine = /*@__PURE__*/ command((o, s) => changeBlockComment(o, s, selectedLineRanges(s)), 0);
	function getConfig(state, pos) {
		let data = state.languageDataAt("commentTokens", pos, 1);
		return data.length ? data[0] : {};
	}
	const SearchMargin = 50;
	/**
	Determines if the given range is block-commented in the given
	state.
	*/
	function findBlockComment(state, { open, close }, from, to) {
		let textBefore = state.sliceDoc(from - SearchMargin, from);
		let textAfter = state.sliceDoc(to, to + SearchMargin);
		let spaceBefore = /\s*$/.exec(textBefore)[0].length, spaceAfter = /^\s*/.exec(textAfter)[0].length;
		let beforeOff = textBefore.length - spaceBefore;
		if (textBefore.slice(beforeOff - open.length, beforeOff) == open && textAfter.slice(spaceAfter, spaceAfter + close.length) == close) return {
			open: {
				pos: from - spaceBefore,
				margin: spaceBefore && 1
			},
			close: {
				pos: to + spaceAfter,
				margin: spaceAfter && 1
			}
		};
		let startText, endText;
		if (to - from <= 100) startText = endText = state.sliceDoc(from, to);
		else {
			startText = state.sliceDoc(from, from + SearchMargin);
			endText = state.sliceDoc(to - SearchMargin, to);
		}
		let startSpace = /^\s*/.exec(startText)[0].length, endSpace = /\s*$/.exec(endText)[0].length;
		let endOff = endText.length - endSpace - close.length;
		if (startText.slice(startSpace, startSpace + open.length) == open && endText.slice(endOff, endOff + close.length) == close) return {
			open: {
				pos: from + startSpace + open.length,
				margin: /\s/.test(startText.charAt(startSpace + open.length)) ? 1 : 0
			},
			close: {
				pos: to - endSpace - close.length,
				margin: /\s/.test(endText.charAt(endOff - 1)) ? 1 : 0
			}
		};
		return null;
	}
	function selectedLineRanges(state) {
		let ranges = [];
		for (let r of state.selection.ranges) {
			let fromLine = state.doc.lineAt(r.from);
			let toLine = r.to <= fromLine.to ? fromLine : state.doc.lineAt(r.to);
			if (toLine.from > fromLine.from && toLine.from == r.to) toLine = r.to == fromLine.to + 1 ? fromLine : state.doc.lineAt(r.to - 1);
			let last = ranges.length - 1;
			if (last >= 0 && ranges[last].to > fromLine.from) ranges[last].to = toLine.to;
			else ranges.push({
				from: fromLine.from + /^\s*/.exec(fromLine.text)[0].length,
				to: toLine.to
			});
		}
		return ranges;
	}
	function changeBlockComment(option, state, ranges = state.selection.ranges) {
		let tokens = ranges.map((r) => getConfig(state, r.from).block);
		if (!tokens.every((c) => c)) return null;
		let comments = ranges.map((r, i) => findBlockComment(state, tokens[i], r.from, r.to));
		if (option != 2 && !comments.every((c) => c)) return { changes: state.changes(ranges.map((range, i) => {
			if (comments[i]) return [];
			return [{
				from: range.from,
				insert: tokens[i].open + " "
			}, {
				from: range.to,
				insert: " " + tokens[i].close
			}];
		})) };
		else if (option != 1 && comments.some((c) => c)) {
			let changes = [];
			for (let i = 0, comment; i < comments.length; i++) if (comment = comments[i]) {
				let token = tokens[i], { open, close } = comment;
				changes.push({
					from: open.pos - token.open.length,
					to: open.pos + open.margin
				}, {
					from: close.pos - close.margin,
					to: close.pos + token.close.length
				});
			}
			return { changes };
		}
		return null;
	}
	function changeLineComment(option, state, ranges = state.selection.ranges) {
		let lines = [];
		let prevLine = -1;
		ranges: for (let { from, to } of ranges) {
			let startI = lines.length, minIndent = 1e9, token;
			for (let pos = from; pos <= to;) {
				let line = state.doc.lineAt(pos);
				if (token == void 0) {
					token = getConfig(state, line.from).line;
					if (!token) continue ranges;
				}
				if (line.from > prevLine && (from == to || to > line.from)) {
					prevLine = line.from;
					let indent = /^\s*/.exec(line.text)[0].length;
					let empty = indent == line.length;
					let comment = line.text.slice(indent, indent + token.length) == token ? indent : -1;
					if (indent < line.text.length && indent < minIndent) minIndent = indent;
					lines.push({
						line,
						comment,
						token,
						indent,
						empty,
						single: false
					});
				}
				pos = line.to + 1;
			}
			if (minIndent < 1e9) {
				for (let i = startI; i < lines.length; i++) if (lines[i].indent < lines[i].line.text.length) lines[i].indent = minIndent;
			}
			if (lines.length == startI + 1) lines[startI].single = true;
		}
		if (option != 2 && lines.some((l) => l.comment < 0 && (!l.empty || l.single))) {
			let changes = [];
			for (let { line, token, indent, empty, single } of lines) if (single || !empty) changes.push({
				from: line.from + indent,
				insert: token + " "
			});
			let changeSet = state.changes(changes);
			return {
				changes: changeSet,
				selection: state.selection.map(changeSet, 1)
			};
		} else if (option != 1 && lines.some((l) => l.comment >= 0)) {
			let changes = [];
			for (let { line, comment, token } of lines) if (comment >= 0) {
				let from = line.from + comment, to = from + token.length;
				if (line.text[to - line.from] == " ") to++;
				changes.push({
					from,
					to
				});
			}
			return { changes };
		}
		return null;
	}
	const fromHistory = /*@__PURE__*/ Annotation.define();
	/**
	Transaction annotation that will prevent that transaction from
	being combined with other transactions in the undo history. Given
	`"before"`, it'll prevent merging with previous transactions. With
	`"after"`, subsequent transactions won't be combined with this
	one. With `"full"`, the transaction is isolated on both sides.
	*/
	const isolateHistory = /*@__PURE__*/ Annotation.define();
	/**
	This facet provides a way to register functions that, given a
	transaction, provide a set of effects that the history should
	store when inverting the transaction. This can be used to
	integrate some kinds of effects in the history, so that they can
	be undone (and redone again).
	*/
	const invertedEffects = /*@__PURE__*/ Facet.define();
	const historyConfig = /*@__PURE__*/ Facet.define({ combine(configs) {
		return combineConfig(configs, {
			minDepth: 100,
			newGroupDelay: 500,
			joinToEvent: (_t, isAdjacent) => isAdjacent
		}, {
			minDepth: Math.max,
			newGroupDelay: Math.min,
			joinToEvent: (a, b) => (tr, adj) => a(tr, adj) || b(tr, adj)
		});
	} });
	const historyField_ = /*@__PURE__*/ StateField.define({
		create() {
			return HistoryState.empty;
		},
		update(state, tr) {
			let config = tr.state.facet(historyConfig);
			let fromHist = tr.annotation(fromHistory);
			if (fromHist) {
				let item = HistEvent.fromTransaction(tr, fromHist.selection), from = fromHist.side;
				let other = from == 0 ? state.undone : state.done;
				if (item) other = updateBranch(other, other.length, config.minDepth, item);
				else other = addSelection(other, tr.startState.selection);
				return new HistoryState(from == 0 ? fromHist.rest : other, from == 0 ? other : fromHist.rest);
			}
			let isolate = tr.annotation(isolateHistory);
			if (isolate == "full" || isolate == "before") state = state.isolate();
			if (tr.annotation(Transaction.addToHistory) === false) return !tr.changes.empty ? state.addMapping(tr.changes.desc) : state;
			let event = HistEvent.fromTransaction(tr);
			let time = tr.annotation(Transaction.time), userEvent = tr.annotation(Transaction.userEvent);
			if (event) state = state.addChanges(event, time, userEvent, config, tr);
			else if (tr.selection) state = state.addSelection(tr.startState.selection, time, userEvent, config.newGroupDelay);
			if (isolate == "full" || isolate == "after") state = state.isolate();
			return state;
		},
		toJSON(value) {
			return {
				done: value.done.map((e) => e.toJSON()),
				undone: value.undone.map((e) => e.toJSON())
			};
		},
		fromJSON(json) {
			return new HistoryState(json.done.map(HistEvent.fromJSON), json.undone.map(HistEvent.fromJSON));
		}
	});
	/**
	Create a history extension with the given configuration.
	*/
	function history(config = {}) {
		return [
			historyField_,
			historyConfig.of(config),
			EditorView.domEventHandlers({ beforeinput(e, view) {
				let command = e.inputType == "historyUndo" ? undo : e.inputType == "historyRedo" ? redo : null;
				if (!command) return false;
				e.preventDefault();
				return command(view);
			} })
		];
	}
	function cmd(side, selection) {
		return function({ state, dispatch }) {
			if (!selection && state.readOnly) return false;
			let historyState = state.field(historyField_, false);
			if (!historyState) return false;
			let tr = historyState.pop(side, state, selection);
			if (!tr) return false;
			dispatch(tr);
			return true;
		};
	}
	/**
	Undo a single group of history events. Returns false if no group
	was available.
	*/
	const undo = /*@__PURE__*/ cmd(0, false);
	/**
	Redo a group of history events. Returns false if no group was
	available.
	*/
	const redo = /*@__PURE__*/ cmd(1, false);
	/**
	Undo a change or selection change.
	*/
	const undoSelection = /*@__PURE__*/ cmd(0, true);
	/**
	Redo a change or selection change.
	*/
	const redoSelection = /*@__PURE__*/ cmd(1, true);
	var HistEvent = class HistEvent {
		constructor(changes, effects, mapped, startSelection, selectionsAfter) {
			this.changes = changes;
			this.effects = effects;
			this.mapped = mapped;
			this.startSelection = startSelection;
			this.selectionsAfter = selectionsAfter;
		}
		setSelAfter(after) {
			return new HistEvent(this.changes, this.effects, this.mapped, this.startSelection, after);
		}
		toJSON() {
			var _a, _b, _c;
			return {
				changes: (_a = this.changes) === null || _a === void 0 ? void 0 : _a.toJSON(),
				mapped: (_b = this.mapped) === null || _b === void 0 ? void 0 : _b.toJSON(),
				startSelection: (_c = this.startSelection) === null || _c === void 0 ? void 0 : _c.toJSON(),
				selectionsAfter: this.selectionsAfter.map((s) => s.toJSON())
			};
		}
		static fromJSON(json) {
			return new HistEvent(json.changes && ChangeSet.fromJSON(json.changes), [], json.mapped && ChangeDesc.fromJSON(json.mapped), json.startSelection && EditorSelection.fromJSON(json.startSelection), json.selectionsAfter.map(EditorSelection.fromJSON));
		}
		static fromTransaction(tr, selection) {
			let effects = none;
			for (let invert of tr.startState.facet(invertedEffects)) {
				let result = invert(tr);
				if (result.length) effects = effects.concat(result);
			}
			if (!effects.length && tr.changes.empty) return null;
			return new HistEvent(tr.changes.invert(tr.startState.doc), effects, void 0, selection || tr.startState.selection, none);
		}
		static selection(selections) {
			return new HistEvent(void 0, none, void 0, void 0, selections);
		}
	};
	function updateBranch(branch, to, maxLen, newEvent) {
		let start = to + 1 > maxLen + 20 ? to - maxLen - 1 : 0;
		let newBranch = branch.slice(start, to);
		newBranch.push(newEvent);
		return newBranch;
	}
	function isAdjacent(a, b) {
		let ranges = [], isAdjacent = false;
		a.iterChangedRanges((f, t) => ranges.push(f, t));
		b.iterChangedRanges((_f, _t, f, t) => {
			for (let i = 0; i < ranges.length;) {
				let from = ranges[i++], to = ranges[i++];
				if (t >= from && f <= to) isAdjacent = true;
			}
		});
		return isAdjacent;
	}
	function eqSelectionShape(a, b) {
		return a.ranges.length == b.ranges.length && a.ranges.filter((r, i) => r.empty != b.ranges[i].empty).length === 0;
	}
	function conc(a, b) {
		return !a.length ? b : !b.length ? a : a.concat(b);
	}
	const none = [];
	const MaxSelectionsPerEvent = 200;
	function addSelection(branch, selection) {
		if (!branch.length) return [HistEvent.selection([selection])];
		else {
			let lastEvent = branch[branch.length - 1];
			let sels = lastEvent.selectionsAfter.slice(Math.max(0, lastEvent.selectionsAfter.length - MaxSelectionsPerEvent));
			if (sels.length && sels[sels.length - 1].eq(selection)) return branch;
			sels.push(selection);
			return updateBranch(branch, branch.length - 1, 1e9, lastEvent.setSelAfter(sels));
		}
	}
	function popSelection(branch) {
		let last = branch[branch.length - 1];
		let newBranch = branch.slice();
		newBranch[branch.length - 1] = last.setSelAfter(last.selectionsAfter.slice(0, last.selectionsAfter.length - 1));
		return newBranch;
	}
	function addMappingToBranch(branch, mapping) {
		if (!branch.length) return branch;
		let length = branch.length, selections = none;
		while (length) {
			let event = mapEvent(branch[length - 1], mapping, selections);
			if (event.changes && !event.changes.empty || event.effects.length) {
				let result = branch.slice(0, length);
				result[length - 1] = event;
				return result;
			} else {
				mapping = event.mapped;
				length--;
				selections = event.selectionsAfter;
			}
		}
		return selections.length ? [HistEvent.selection(selections)] : none;
	}
	function mapEvent(event, mapping, extraSelections) {
		let selections = conc(event.selectionsAfter.length ? event.selectionsAfter.map((s) => s.map(mapping)) : none, extraSelections);
		if (!event.changes) return HistEvent.selection(selections);
		let mappedChanges = event.changes.map(mapping), before = mapping.mapDesc(event.changes, true);
		let fullMapping = event.mapped ? event.mapped.composeDesc(before) : before;
		return new HistEvent(mappedChanges, StateEffect.mapEffects(event.effects, mapping), fullMapping, event.startSelection.map(before), selections);
	}
	const joinableUserEvent = /^(input\.type|delete)($|\.)/;
	var HistoryState = class HistoryState {
		constructor(done, undone, prevTime = 0, prevUserEvent = void 0) {
			this.done = done;
			this.undone = undone;
			this.prevTime = prevTime;
			this.prevUserEvent = prevUserEvent;
		}
		isolate() {
			return this.prevTime ? new HistoryState(this.done, this.undone) : this;
		}
		addChanges(event, time, userEvent, config, tr) {
			let done = this.done, lastEvent = done[done.length - 1];
			if (lastEvent && lastEvent.changes && !lastEvent.changes.empty && event.changes && (!userEvent || joinableUserEvent.test(userEvent)) && (!lastEvent.selectionsAfter.length && time - this.prevTime < config.newGroupDelay && config.joinToEvent(tr, isAdjacent(lastEvent.changes, event.changes)) || userEvent == "input.type.compose")) done = updateBranch(done, done.length - 1, config.minDepth, new HistEvent(event.changes.compose(lastEvent.changes), conc(StateEffect.mapEffects(event.effects, lastEvent.changes), lastEvent.effects), lastEvent.mapped, lastEvent.startSelection, none));
			else done = updateBranch(done, done.length, config.minDepth, event);
			return new HistoryState(done, none, time, userEvent);
		}
		addSelection(selection, time, userEvent, newGroupDelay) {
			let last = this.done.length ? this.done[this.done.length - 1].selectionsAfter : none;
			if (last.length > 0 && time - this.prevTime < newGroupDelay && userEvent == this.prevUserEvent && userEvent && /^select($|\.)/.test(userEvent) && eqSelectionShape(last[last.length - 1], selection)) return this;
			return new HistoryState(addSelection(this.done, selection), this.undone, time, userEvent);
		}
		addMapping(mapping) {
			return new HistoryState(addMappingToBranch(this.done, mapping), addMappingToBranch(this.undone, mapping), this.prevTime, this.prevUserEvent);
		}
		pop(side, state, onlySelection) {
			let branch = side == 0 ? this.done : this.undone;
			if (branch.length == 0) return null;
			let event = branch[branch.length - 1], selection = event.selectionsAfter[0] || (event.startSelection ? event.startSelection.map(event.changes.invertedDesc, 1) : state.selection);
			if (onlySelection && event.selectionsAfter.length) return state.update({
				selection: event.selectionsAfter[event.selectionsAfter.length - 1],
				annotations: fromHistory.of({
					side,
					rest: popSelection(branch),
					selection
				}),
				userEvent: side == 0 ? "select.undo" : "select.redo",
				scrollIntoView: true
			});
			else if (!event.changes) return null;
			else {
				let rest = branch.length == 1 ? none : branch.slice(0, branch.length - 1);
				if (event.mapped) rest = addMappingToBranch(rest, event.mapped);
				return state.update({
					changes: event.changes,
					selection: event.startSelection,
					effects: event.effects,
					annotations: fromHistory.of({
						side,
						rest,
						selection
					}),
					filter: false,
					userEvent: side == 0 ? "undo" : "redo",
					scrollIntoView: true
				});
			}
		}
	};
	HistoryState.empty = /*@__PURE__*/ new HistoryState(none, none);
	/**
	Default key bindings for the undo history.
	
	- Mod-z: [`undo`](https://codemirror.net/6/docs/ref/#commands.undo).
	- Mod-y (Mod-Shift-z on macOS) + Ctrl-Shift-z on Linux: [`redo`](https://codemirror.net/6/docs/ref/#commands.redo).
	- Mod-u: [`undoSelection`](https://codemirror.net/6/docs/ref/#commands.undoSelection).
	- Alt-u (Mod-Shift-u on macOS): [`redoSelection`](https://codemirror.net/6/docs/ref/#commands.redoSelection).
	*/
	const historyKeymap = [
		{
			key: "Mod-z",
			run: undo,
			preventDefault: true
		},
		{
			key: "Mod-y",
			mac: "Mod-Shift-z",
			run: redo,
			preventDefault: true
		},
		{
			linux: "Ctrl-Shift-z",
			run: redo,
			preventDefault: true
		},
		{
			key: "Mod-u",
			run: undoSelection,
			preventDefault: true
		},
		{
			key: "Alt-u",
			mac: "Mod-Shift-u",
			run: redoSelection,
			preventDefault: true
		}
	];
	function updateSel(sel, by) {
		return EditorSelection.create(sel.ranges.map(by), sel.mainIndex);
	}
	function setSel(state, selection) {
		return state.update({
			selection,
			scrollIntoView: true,
			userEvent: "select"
		});
	}
	function moveSel({ state, dispatch }, how) {
		let selection = updateSel(state.selection, how);
		if (selection.eq(state.selection, true)) return false;
		dispatch(setSel(state, selection));
		return true;
	}
	function rangeEnd(range, forward) {
		return EditorSelection.cursor(forward ? range.to : range.from);
	}
	function cursorByChar(view, forward) {
		return moveSel(view, (range) => range.empty ? view.moveByChar(range, forward) : rangeEnd(range, forward));
	}
	function ltrAtCursor(view) {
		return view.textDirectionAt(view.state.selection.main.head) == Direction.LTR;
	}
	/**
	Move the selection one character to the left (which is backward in
	left-to-right text, forward in right-to-left text).
	*/
	const cursorCharLeft = (view) => cursorByChar(view, !ltrAtCursor(view));
	/**
	Move the selection one character to the right.
	*/
	const cursorCharRight = (view) => cursorByChar(view, ltrAtCursor(view));
	function cursorByGroup(view, forward) {
		return moveSel(view, (range) => range.empty ? view.moveByGroup(range, forward) : rangeEnd(range, forward));
	}
	/**
	Move the selection to the left across one group of word or
	non-word (but also non-space) characters.
	*/
	const cursorGroupLeft = (view) => cursorByGroup(view, !ltrAtCursor(view));
	/**
	Move the selection one group to the right.
	*/
	const cursorGroupRight = (view) => cursorByGroup(view, ltrAtCursor(view));
	function interestingNode(state, node, bracketProp) {
		if (node.type.prop(bracketProp)) return true;
		let len = node.to - node.from;
		return len && (len > 2 || /[^\s,.;:]/.test(state.sliceDoc(node.from, node.to))) || node.firstChild;
	}
	function moveBySyntax(state, start, forward) {
		let pos = syntaxTree(state).resolveInner(start.head);
		let bracketProp = forward ? NodeProp.closedBy : NodeProp.openedBy;
		for (let at = start.head;;) {
			let next = forward ? pos.childAfter(at) : pos.childBefore(at);
			if (!next) break;
			if (interestingNode(state, next, bracketProp)) pos = next;
			else at = forward ? next.to : next.from;
		}
		let bracket = pos.type.prop(bracketProp), match, newPos;
		if (bracket && (match = forward ? matchBrackets(state, pos.from, 1) : matchBrackets(state, pos.to, -1)) && match.matched) newPos = forward ? match.end.to : match.end.from;
		else newPos = forward ? pos.to : pos.from;
		return EditorSelection.cursor(newPos, forward ? -1 : 1);
	}
	/**
	Move the cursor over the next syntactic element to the left.
	*/
	const cursorSyntaxLeft = (view) => moveSel(view, (range) => moveBySyntax(view.state, range, !ltrAtCursor(view)));
	/**
	Move the cursor over the next syntactic element to the right.
	*/
	const cursorSyntaxRight = (view) => moveSel(view, (range) => moveBySyntax(view.state, range, ltrAtCursor(view)));
	function cursorByLine(view, forward) {
		return moveSel(view, (range) => {
			if (!range.empty) return rangeEnd(range, forward);
			let moved = view.moveVertically(range, forward);
			return moved.head != range.head ? moved : view.moveToLineBoundary(range, forward);
		});
	}
	/**
	Move the selection one line up.
	*/
	const cursorLineUp = (view) => cursorByLine(view, false);
	/**
	Move the selection one line down.
	*/
	const cursorLineDown = (view) => cursorByLine(view, true);
	function pageInfo(view) {
		let selfScroll = view.scrollDOM.clientHeight < view.scrollDOM.scrollHeight - 2;
		let marginTop = 0, marginBottom = 0, height;
		if (selfScroll) {
			for (let source of view.state.facet(EditorView.scrollMargins)) {
				let margins = source(view);
				if (margins === null || margins === void 0 ? void 0 : margins.top) marginTop = Math.max(margins === null || margins === void 0 ? void 0 : margins.top, marginTop);
				if (margins === null || margins === void 0 ? void 0 : margins.bottom) marginBottom = Math.max(margins === null || margins === void 0 ? void 0 : margins.bottom, marginBottom);
			}
			height = view.scrollDOM.clientHeight - marginTop - marginBottom;
		} else height = (view.dom.ownerDocument.defaultView || window).innerHeight;
		return {
			marginTop,
			marginBottom,
			selfScroll,
			height: Math.max(view.defaultLineHeight, height - 5)
		};
	}
	function cursorByPage(view, forward) {
		let page = pageInfo(view);
		let { state } = view, selection = updateSel(state.selection, (range) => {
			return range.empty ? view.moveVertically(range, forward, page.height) : rangeEnd(range, forward);
		});
		if (selection.eq(state.selection)) return false;
		let effect;
		if (page.selfScroll) {
			let startPos = view.coordsAtPos(state.selection.main.head);
			let scrollRect = view.scrollDOM.getBoundingClientRect();
			let scrollTop = scrollRect.top + page.marginTop, scrollBottom = scrollRect.bottom - page.marginBottom;
			if (startPos && startPos.top > scrollTop && startPos.bottom < scrollBottom) effect = EditorView.scrollIntoView(selection.main.head, {
				y: "start",
				yMargin: startPos.top - scrollTop
			});
		}
		view.dispatch(setSel(state, selection), { effects: effect });
		return true;
	}
	/**
	Move the selection one page up.
	*/
	const cursorPageUp = (view) => cursorByPage(view, false);
	/**
	Move the selection one page down.
	*/
	const cursorPageDown = (view) => cursorByPage(view, true);
	function moveByLineBoundary(view, start, forward) {
		let line = view.lineBlockAt(start.head), moved = view.moveToLineBoundary(start, forward);
		if (moved.head == start.head && moved.head != (forward ? line.to : line.from)) moved = view.moveToLineBoundary(start, forward, false);
		if (!forward && moved.head == line.from && line.length) {
			let space = /^\s*/.exec(view.state.sliceDoc(line.from, Math.min(line.from + 100, line.to)))[0].length;
			if (space && start.head != line.from + space) moved = EditorSelection.cursor(line.from + space);
		}
		return moved;
	}
	/**
	Move the selection to the next line wrap point, or to the end of
	the line if there isn't one left on this line.
	*/
	const cursorLineBoundaryForward = (view) => moveSel(view, (range) => moveByLineBoundary(view, range, true));
	/**
	Move the selection to previous line wrap point, or failing that to
	the start of the line. If the line is indented, and the cursor
	isn't already at the end of the indentation, this will move to the
	end of the indentation instead of the start of the line.
	*/
	const cursorLineBoundaryBackward = (view) => moveSel(view, (range) => moveByLineBoundary(view, range, false));
	/**
	Move the selection one line wrap point to the left.
	*/
	const cursorLineBoundaryLeft = (view) => moveSel(view, (range) => moveByLineBoundary(view, range, !ltrAtCursor(view)));
	/**
	Move the selection one line wrap point to the right.
	*/
	const cursorLineBoundaryRight = (view) => moveSel(view, (range) => moveByLineBoundary(view, range, ltrAtCursor(view)));
	/**
	Move the selection to the start of the line.
	*/
	const cursorLineStart = (view) => moveSel(view, (range) => view.moveToLineBoundary(range, false, false));
	/**
	Move the selection to the end of the line.
	*/
	const cursorLineEnd = (view) => moveSel(view, (range) => view.moveToLineBoundary(range, true, false));
	function toMatchingBracket(state, dispatch, extend) {
		let found = false, selection = updateSel(state.selection, (range) => {
			let matching = matchBrackets(state, range.head, -1) || matchBrackets(state, range.head, 1) || range.head > 0 && matchBrackets(state, range.head - 1, 1) || range.head < state.doc.length && matchBrackets(state, range.head + 1, -1);
			if (!matching || !matching.end) return range;
			found = true;
			let head = matching.start.from == range.head ? matching.end.to : matching.end.from;
			return extend ? EditorSelection.range(range.anchor, head) : EditorSelection.cursor(head);
		});
		if (!found) return false;
		dispatch(setSel(state, selection));
		return true;
	}
	/**
	Move the selection to the bracket matching the one it is currently
	on, if any.
	*/
	const cursorMatchingBracket = ({ state, dispatch }) => toMatchingBracket(state, dispatch, false);
	function extendSel(target, forward, how) {
		let selection = updateSel(target.state.selection, (range) => {
			if (range.undirectional && range.head >= range.anchor != forward) range = EditorSelection.range(range.head, range.anchor);
			let head = how(range);
			return EditorSelection.range(range.anchor, head.head, head.goalColumn, head.bidiLevel || void 0, head.assoc);
		});
		if (selection.eq(target.state.selection)) return false;
		target.dispatch(setSel(target.state, selection));
		return true;
	}
	function selectByChar(view, forward) {
		return extendSel(view, forward, (range) => view.moveByChar(range, forward));
	}
	/**
	Move the selection head one character to the left, while leaving
	the anchor in place.
	*/
	const selectCharLeft = (view) => selectByChar(view, !ltrAtCursor(view));
	/**
	Move the selection head one character to the right.
	*/
	const selectCharRight = (view) => selectByChar(view, ltrAtCursor(view));
	function selectByGroup(view, forward) {
		return extendSel(view, forward, (range) => view.moveByGroup(range, forward));
	}
	/**
	Move the selection head one [group](https://codemirror.net/6/docs/ref/#commands.cursorGroupLeft) to
	the left.
	*/
	const selectGroupLeft = (view) => selectByGroup(view, !ltrAtCursor(view));
	/**
	Move the selection head one group to the right.
	*/
	const selectGroupRight = (view) => selectByGroup(view, ltrAtCursor(view));
	/**
	Move the selection head over the next syntactic element to the left.
	*/
	const selectSyntaxLeft = (view) => {
		let forward = !ltrAtCursor(view);
		return extendSel(view, forward, (range) => moveBySyntax(view.state, range, forward));
	};
	/**
	Move the selection head over the next syntactic element to the right.
	*/
	const selectSyntaxRight = (view) => {
		let forward = ltrAtCursor(view);
		return extendSel(view, forward, (range) => moveBySyntax(view.state, range, forward));
	};
	function selectByLine(view, forward) {
		return extendSel(view, forward, (range) => view.moveVertically(range, forward));
	}
	/**
	Move the selection head one line up.
	*/
	const selectLineUp = (view) => selectByLine(view, false);
	/**
	Move the selection head one line down.
	*/
	const selectLineDown = (view) => selectByLine(view, true);
	function selectByPage(view, forward) {
		return extendSel(view, forward, (range) => view.moveVertically(range, forward, pageInfo(view).height));
	}
	/**
	Move the selection head one page up.
	*/
	const selectPageUp = (view) => selectByPage(view, false);
	/**
	Move the selection head one page down.
	*/
	const selectPageDown = (view) => selectByPage(view, true);
	/**
	Move the selection head to the next line boundary.
	*/
	const selectLineBoundaryForward = (view) => extendSel(view, true, (range) => moveByLineBoundary(view, range, true));
	/**
	Move the selection head to the previous line boundary.
	*/
	const selectLineBoundaryBackward = (view) => extendSel(view, false, (range) => moveByLineBoundary(view, range, false));
	/**
	Move the selection head one line boundary to the left.
	*/
	const selectLineBoundaryLeft = (view) => {
		let forward = !ltrAtCursor(view);
		return extendSel(view, forward, (range) => moveByLineBoundary(view, range, forward));
	};
	/**
	Move the selection head one line boundary to the right.
	*/
	const selectLineBoundaryRight = (view) => {
		let forward = ltrAtCursor(view);
		return extendSel(view, forward, (range) => moveByLineBoundary(view, range, forward));
	};
	/**
	Move the selection head to the start of the line.
	*/
	const selectLineStart = (view) => extendSel(view, false, (range) => EditorSelection.cursor(view.lineBlockAt(range.head).from));
	/**
	Move the selection head to the end of the line.
	*/
	const selectLineEnd = (view) => extendSel(view, true, (range) => EditorSelection.cursor(view.lineBlockAt(range.head).to));
	/**
	Move the selection to the start of the document.
	*/
	const cursorDocStart = ({ state, dispatch }) => {
		dispatch(setSel(state, { anchor: 0 }));
		return true;
	};
	/**
	Move the selection to the end of the document.
	*/
	const cursorDocEnd = ({ state, dispatch }) => {
		dispatch(setSel(state, { anchor: state.doc.length }));
		return true;
	};
	/**
	Move the selection head to the start of the document.
	*/
	const selectDocStart = ({ state, dispatch }) => {
		dispatch(setSel(state, {
			anchor: state.selection.main.anchor,
			head: 0
		}));
		return true;
	};
	/**
	Move the selection head to the end of the document.
	*/
	const selectDocEnd = ({ state, dispatch }) => {
		dispatch(setSel(state, {
			anchor: state.selection.main.anchor,
			head: state.doc.length
		}));
		return true;
	};
	/**
	Select the entire document.
	*/
	const selectAll = ({ state, dispatch }) => {
		dispatch(state.update({
			selection: {
				anchor: 0,
				head: state.doc.length
			},
			userEvent: "select"
		}));
		return true;
	};
	/**
	Expand the selection to cover entire lines.
	*/
	const selectLine = ({ state, dispatch }) => {
		let ranges = selectedLineBlocks(state).map(({ from, to }) => EditorSelection.undirectionalRange(from, Math.min(to + 1, state.doc.length)));
		dispatch(state.update({
			selection: EditorSelection.create(ranges),
			userEvent: "select"
		}));
		return true;
	};
	/**
	Select the next syntactic construct that is larger than the
	selection. Note that this will only work insofar as the language
	[provider](https://codemirror.net/6/docs/ref/#language.language) you use builds up a full
	syntax tree.
	*/
	const selectParentSyntax = ({ state, dispatch }) => {
		let selection = updateSel(state.selection, (range) => {
			let tree = syntaxTree(state), stack = tree.resolveStack(range.from, 1);
			if (range.empty) {
				let stackBefore = tree.resolveStack(range.from, -1);
				if (stackBefore.node.from >= stack.node.from && stackBefore.node.to <= stack.node.to) stack = stackBefore;
			}
			for (let cur = stack; cur; cur = cur.next) {
				let { node } = cur;
				if ((node.from < range.from && node.to >= range.to || node.to > range.to && node.from <= range.from) && cur.next) return EditorSelection.undirectionalRange(node.from, node.to);
			}
			return range;
		});
		if (selection.eq(state.selection)) return false;
		dispatch(setSel(state, selection));
		return true;
	};
	function addCursorVertically(view, forward) {
		let { state } = view, sel = state.selection, ranges = state.selection.ranges.slice();
		for (let range of state.selection.ranges) {
			let line = state.doc.lineAt(range.head);
			if (forward ? line.to < view.state.doc.length : line.from > 0) for (let cur = range;;) {
				let next = view.moveVertically(cur, forward);
				if (next.head < line.from || next.head > line.to) {
					if (!ranges.some((r) => r.head == next.head)) ranges.push(next);
					break;
				} else if (next.head == cur.head) break;
				else cur = next;
			}
		}
		if (ranges.length == sel.ranges.length) return false;
		view.dispatch(setSel(state, EditorSelection.create(ranges, ranges.length - 1)));
		return true;
	}
	/**
	Expand the selection by adding a cursor above the heads of
	currently selected ranges.
	*/
	const addCursorAbove = (view) => addCursorVertically(view, false);
	/**
	Expand the selection by adding a cursor below the heads of
	currently selected ranges.
	*/
	const addCursorBelow = (view) => addCursorVertically(view, true);
	/**
	Simplify the current selection. When multiple ranges are selected,
	reduce it to its main range. Otherwise, if the selection is
	non-empty, convert it to a cursor selection.
	*/
	const simplifySelection = ({ state, dispatch }) => {
		let cur = state.selection, selection = null;
		if (cur.ranges.length > 1) selection = EditorSelection.create([cur.main]);
		else if (!cur.main.empty) selection = EditorSelection.create([EditorSelection.cursor(cur.main.head)]);
		if (!selection) return false;
		dispatch(setSel(state, selection));
		return true;
	};
	function deleteBy(target, by) {
		if (target.state.readOnly) return false;
		let event = "delete.selection", { state } = target;
		let changes = state.changeByRange((range) => {
			let { from, to } = range;
			if (from == to) {
				let towards = by(range);
				if (towards < from) {
					event = "delete.backward";
					towards = skipAtomic(target, towards, false);
				} else if (towards > from) {
					event = "delete.forward";
					towards = skipAtomic(target, towards, true);
				}
				from = Math.min(from, towards);
				to = Math.max(to, towards);
			} else {
				from = skipAtomic(target, from, false);
				to = skipAtomic(target, to, true);
			}
			return from == to ? { range } : {
				changes: {
					from,
					to
				},
				range: EditorSelection.cursor(from, from < range.head ? -1 : 1)
			};
		});
		if (changes.changes.empty) return false;
		target.dispatch(state.update(changes, {
			scrollIntoView: true,
			userEvent: event,
			effects: event == "delete.selection" ? EditorView.announce.of(state.phrase("Selection deleted")) : void 0
		}));
		return true;
	}
	function skipAtomic(target, pos, forward) {
		if (target instanceof EditorView) for (let ranges of target.state.facet(EditorView.atomicRanges).map((f) => f(target))) ranges.between(pos, pos, (from, to) => {
			if (from < pos && to > pos) pos = forward ? to : from;
		});
		return pos;
	}
	const deleteByChar = (target, forward, byIndentUnit) => deleteBy(target, (range) => {
		let pos = range.from, { state } = target, line = state.doc.lineAt(pos), before, targetPos;
		if (byIndentUnit && !forward && pos > line.from && pos < line.from + 200 && !/[^ \t]/.test(before = line.text.slice(0, pos - line.from))) {
			if (before[before.length - 1] == "	") return pos - 1;
			let drop = countColumn(before, state.tabSize) % getIndentUnit(state) || getIndentUnit(state);
			for (let i = 0; i < drop && before[before.length - 1 - i] == " "; i++) pos--;
			targetPos = pos;
		} else {
			targetPos = findClusterBreak(line.text, pos - line.from, forward, forward) + line.from;
			if (targetPos == pos && line.number != (forward ? state.doc.lines : 1)) targetPos += forward ? 1 : -1;
			else if (!forward && /[\ufe00-\ufe0f]/.test(line.text.slice(targetPos - line.from, pos - line.from))) targetPos = findClusterBreak(line.text, targetPos - line.from, false, false) + line.from;
		}
		return targetPos;
	});
	/**
	Delete the selection, or, for cursor selections, the character or
	indentation unit before the cursor.
	*/
	const deleteCharBackward = (view) => deleteByChar(view, false, true);
	/**
	Delete the selection or the character after the cursor.
	*/
	const deleteCharForward = (view) => deleteByChar(view, true, false);
	const deleteByGroup = (target, forward) => deleteBy(target, (range) => {
		let pos = range.head, { state } = target, line = state.doc.lineAt(pos);
		let categorize = state.charCategorizer(pos);
		for (let cat = null;;) {
			if (pos == (forward ? line.to : line.from)) {
				if (pos == range.head && line.number != (forward ? state.doc.lines : 1)) pos += forward ? 1 : -1;
				break;
			}
			let next = findClusterBreak(line.text, pos - line.from, forward) + line.from;
			let nextChar = line.text.slice(Math.min(pos, next) - line.from, Math.max(pos, next) - line.from);
			let nextCat = categorize(nextChar);
			if (cat != null && nextCat != cat) break;
			if (nextChar != " " || pos != range.head) cat = nextCat;
			pos = next;
		}
		return pos;
	});
	/**
	Delete the selection or backward until the end of the next
	[group](https://codemirror.net/6/docs/ref/#view.EditorView.moveByGroup), only skipping groups of
	whitespace when they consist of a single space.
	*/
	const deleteGroupBackward = (target) => deleteByGroup(target, false);
	/**
	Delete the selection or forward until the end of the next group.
	*/
	const deleteGroupForward = (target) => deleteByGroup(target, true);
	/**
	Delete the selection, or, if it is a cursor selection, delete to
	the end of the line. If the cursor is directly at the end of the
	line, delete the line break after it.
	*/
	const deleteToLineEnd = (view) => deleteBy(view, (range) => {
		let lineEnd = view.lineBlockAt(range.head).to;
		return range.head < lineEnd ? lineEnd : Math.min(view.state.doc.length, range.head + 1);
	});
	/**
	Delete the selection, or, if it is a cursor selection, delete to
	the start of the line or the next line wrap before the cursor.
	*/
	const deleteLineBoundaryBackward = (view) => deleteBy(view, (range) => {
		let lineStart = view.moveToLineBoundary(range, false).head;
		return range.head > lineStart ? lineStart : Math.max(0, range.head - 1);
	});
	/**
	Delete the selection, or, if it is a cursor selection, delete to
	the end of the line or the next line wrap after the cursor.
	*/
	const deleteLineBoundaryForward = (view) => deleteBy(view, (range) => {
		let lineStart = view.moveToLineBoundary(range, true).head;
		return range.head < lineStart ? lineStart : Math.min(view.state.doc.length, range.head + 1);
	});
	/**
	Replace each selection range with a line break, leaving the cursor
	on the line before the break.
	*/
	const splitLine = ({ state, dispatch }) => {
		if (state.readOnly) return false;
		let changes = state.changeByRange((range) => {
			return {
				changes: {
					from: range.from,
					to: range.to,
					insert: Text.of(["", ""])
				},
				range: EditorSelection.cursor(range.from)
			};
		});
		dispatch(state.update(changes, {
			scrollIntoView: true,
			userEvent: "input"
		}));
		return true;
	};
	/**
	Flip the characters before and after the cursor(s).
	*/
	const transposeChars = ({ state, dispatch }) => {
		if (state.readOnly) return false;
		let changes = state.changeByRange((range) => {
			if (!range.empty || range.from == 0 || range.from == state.doc.length) return { range };
			let pos = range.from, line = state.doc.lineAt(pos);
			let from = pos == line.from ? pos - 1 : findClusterBreak(line.text, pos - line.from, false) + line.from;
			let to = pos == line.to ? pos + 1 : findClusterBreak(line.text, pos - line.from, true) + line.from;
			return {
				changes: {
					from,
					to,
					insert: state.doc.slice(pos, to).append(state.doc.slice(from, pos))
				},
				range: EditorSelection.cursor(to)
			};
		});
		if (changes.changes.empty) return false;
		dispatch(state.update(changes, {
			scrollIntoView: true,
			userEvent: "move.character"
		}));
		return true;
	};
	function selectedLineBlocks(state) {
		let blocks = [], upto = -1;
		for (let range of state.selection.ranges) {
			let startLine = state.doc.lineAt(range.from), endLine = state.doc.lineAt(range.to);
			if (!range.empty && range.to == endLine.from) endLine = state.doc.lineAt(range.to - 1);
			if (upto >= startLine.number) {
				let prev = blocks[blocks.length - 1];
				prev.to = endLine.to;
				prev.ranges.push(range);
			} else blocks.push({
				from: startLine.from,
				to: endLine.to,
				ranges: [range]
			});
			upto = endLine.number + 1;
		}
		return blocks;
	}
	function moveLine(state, dispatch, forward) {
		if (state.readOnly) return false;
		let changes = [], ranges = [];
		for (let block of selectedLineBlocks(state)) {
			if (forward ? block.to == state.doc.length : block.from == 0) continue;
			let nextLine = state.doc.lineAt(forward ? block.to + 1 : block.from - 1);
			let size = nextLine.length + 1;
			if (forward) {
				changes.push({
					from: block.to,
					to: nextLine.to
				}, {
					from: block.from,
					insert: nextLine.text + state.lineBreak
				});
				for (let r of block.ranges) ranges.push(EditorSelection.range(Math.min(state.doc.length, r.anchor + size), Math.min(state.doc.length, r.head + size)));
			} else {
				changes.push({
					from: nextLine.from,
					to: block.from
				}, {
					from: block.to,
					insert: state.lineBreak + nextLine.text
				});
				for (let r of block.ranges) ranges.push(EditorSelection.range(r.anchor - size, r.head - size));
			}
		}
		if (!changes.length) return false;
		dispatch(state.update({
			changes,
			scrollIntoView: true,
			selection: EditorSelection.create(ranges, state.selection.mainIndex),
			userEvent: "move.line"
		}));
		return true;
	}
	/**
	Move the selected lines up one line.
	*/
	const moveLineUp = ({ state, dispatch }) => moveLine(state, dispatch, false);
	/**
	Move the selected lines down one line.
	*/
	const moveLineDown = ({ state, dispatch }) => moveLine(state, dispatch, true);
	function copyLine(state, dispatch, forward) {
		if (state.readOnly) return false;
		let changes = [];
		for (let block of selectedLineBlocks(state)) if (forward) changes.push({
			from: block.from,
			insert: state.doc.slice(block.from, block.to) + state.lineBreak
		});
		else changes.push({
			from: block.to,
			insert: state.lineBreak + state.doc.slice(block.from, block.to)
		});
		let changeSet = state.changes(changes);
		dispatch(state.update({
			changes: changeSet,
			selection: state.selection.map(changeSet, forward ? 1 : -1),
			scrollIntoView: true,
			userEvent: "input.copyline"
		}));
		return true;
	}
	/**
	Create a copy of the selected lines. Keep the selection in the top copy.
	*/
	const copyLineUp = ({ state, dispatch }) => copyLine(state, dispatch, false);
	/**
	Create a copy of the selected lines. Keep the selection in the bottom copy.
	*/
	const copyLineDown = ({ state, dispatch }) => copyLine(state, dispatch, true);
	/**
	Delete selected lines.
	*/
	const deleteLine = (view) => {
		if (view.state.readOnly) return false;
		let { state } = view, changes = state.changes(selectedLineBlocks(state).map(({ from, to }) => {
			if (from > 0) from--;
			else if (to < state.doc.length) to++;
			return {
				from,
				to
			};
		}));
		let selection = updateSel(state.selection, (range) => {
			let dist = void 0;
			if (view.lineWrapping) {
				let block = view.lineBlockAt(range.head), pos = view.coordsAtPos(range.head, range.assoc || 1);
				if (pos) dist = block.bottom + view.documentTop - pos.bottom + view.defaultLineHeight / 2;
			}
			return view.moveVertically(range, true, dist);
		}).map(changes);
		view.dispatch({
			changes,
			selection,
			scrollIntoView: true,
			userEvent: "delete.line"
		});
		return true;
	};
	function isBetweenBrackets(state, pos) {
		if (/\(\)|\[\]|\{\}/.test(state.sliceDoc(pos - 1, pos + 1))) return {
			from: pos,
			to: pos
		};
		let context = syntaxTree(state).resolveInner(pos);
		let before = context.childBefore(pos), after = context.childAfter(pos), closedBy;
		if (before && after && before.to <= pos && after.from >= pos && (closedBy = before.type.prop(NodeProp.closedBy)) && closedBy.indexOf(after.name) > -1 && state.doc.lineAt(before.to).from == state.doc.lineAt(after.from).from && !/\S/.test(state.sliceDoc(before.to, after.from))) return {
			from: before.to,
			to: after.from
		};
		return null;
	}
	/**
	Replace the selection with a newline and indent the newly created
	line(s). If the current line consists only of whitespace, this
	will also delete that whitespace. When the cursor is between
	matching brackets, an additional newline will be inserted after
	the cursor.
	*/
	const insertNewlineAndIndent = /*@__PURE__*/ newlineAndIndent(false);
	/**
	Create a blank, indented line below the current line.
	*/
	const insertBlankLine = /*@__PURE__*/ newlineAndIndent(true);
	function newlineAndIndent(atEof) {
		return ({ state, dispatch }) => {
			if (state.readOnly) return false;
			let changes = state.changeByRange((range) => {
				let { from, to } = range, line = state.doc.lineAt(from);
				let explode = !atEof && from == to && isBetweenBrackets(state, from);
				if (atEof) from = to = (to <= line.to ? line : state.doc.lineAt(to)).to;
				let cx = new IndentContext(state, {
					simulateBreak: from,
					simulateDoubleBreak: !!explode
				});
				let indent = getIndentation(cx, from);
				if (indent == null) indent = countColumn(/^\s*/.exec(state.doc.lineAt(from).text)[0], state.tabSize);
				while (to < line.to && /\s/.test(line.text[to - line.from])) to++;
				if (explode) ({from, to} = explode);
				else if (from > line.from && from < line.from + 100 && !/\S/.test(line.text.slice(0, from))) from = line.from;
				let insert = ["", indentString(state, indent)];
				if (explode) insert.push(indentString(state, cx.lineIndent(line.from, -1)));
				return {
					changes: {
						from,
						to,
						insert: Text.of(insert)
					},
					range: EditorSelection.cursor(from + 1 + insert[1].length)
				};
			});
			dispatch(state.update(changes, {
				scrollIntoView: true,
				userEvent: "input"
			}));
			return true;
		};
	}
	function changeBySelectedLine(state, f) {
		let atLine = -1;
		return state.changeByRange((range) => {
			let changes = [];
			for (let pos = range.from; pos <= range.to;) {
				let line = state.doc.lineAt(pos);
				if (line.number > atLine && (range.empty || range.to > line.from)) {
					f(line, changes, range);
					atLine = line.number;
				}
				pos = line.to + 1;
			}
			let changeSet = state.changes(changes);
			return {
				changes,
				range: EditorSelection.range(changeSet.mapPos(range.anchor, 1), changeSet.mapPos(range.head, 1))
			};
		});
	}
	/**
	Auto-indent the selected lines. This uses the [indentation service
	facet](https://codemirror.net/6/docs/ref/#language.indentService) as source for auto-indent
	information.
	*/
	const indentSelection = ({ state, dispatch }) => {
		if (state.readOnly) return false;
		let updated = Object.create(null);
		let context = new IndentContext(state, { overrideIndentation: (start) => {
			let found = updated[start];
			return found == null ? -1 : found;
		} });
		let changes = changeBySelectedLine(state, (line, changes, range) => {
			let indent = getIndentation(context, line.from);
			if (indent == null) return;
			if (!/\S/.test(line.text)) indent = 0;
			let cur = /^\s*/.exec(line.text)[0];
			let norm = indentString(state, indent);
			if (cur != norm || range.from < line.from + cur.length) {
				updated[line.from] = indent;
				changes.push({
					from: line.from,
					to: line.from + cur.length,
					insert: norm
				});
			}
		});
		if (!changes.changes.empty) dispatch(state.update(changes, { userEvent: "indent" }));
		return true;
	};
	/**
	Add a [unit](https://codemirror.net/6/docs/ref/#language.indentUnit) of indentation to all selected
	lines.
	*/
	const indentMore = ({ state, dispatch }) => {
		if (state.readOnly) return false;
		dispatch(state.update(changeBySelectedLine(state, (line, changes) => {
			changes.push({
				from: line.from,
				insert: state.facet(indentUnit)
			});
		}), { userEvent: "input.indent" }));
		return true;
	};
	/**
	Remove a [unit](https://codemirror.net/6/docs/ref/#language.indentUnit) of indentation from all
	selected lines.
	*/
	const indentLess = ({ state, dispatch }) => {
		if (state.readOnly) return false;
		dispatch(state.update(changeBySelectedLine(state, (line, changes) => {
			let space = /^\s*/.exec(line.text)[0];
			if (!space) return;
			let col = countColumn(space, state.tabSize), keep = 0;
			let insert = indentString(state, Math.max(0, col - getIndentUnit(state)));
			while (keep < space.length && keep < insert.length && space.charCodeAt(keep) == insert.charCodeAt(keep)) keep++;
			changes.push({
				from: line.from + keep,
				to: line.from + space.length,
				insert: insert.slice(keep)
			});
		}), { userEvent: "delete.dedent" }));
		return true;
	};
	/**
	Enables or disables
	[tab-focus mode](https://codemirror.net/6/docs/ref/#view.EditorView.setTabFocusMode). While on, this
	prevents the editor's key bindings from capturing Tab or
	Shift-Tab, making it possible for the user to move focus out of
	the editor with the keyboard.
	*/
	const toggleTabFocusMode = (view) => {
		view.setTabFocusMode();
		return true;
	};
	/**
	Array of key bindings containing the Emacs-style bindings that are
	available on macOS by default.
	
	- Ctrl-b: [`cursorCharLeft`](https://codemirror.net/6/docs/ref/#commands.cursorCharLeft) ([`selectCharLeft`](https://codemirror.net/6/docs/ref/#commands.selectCharLeft) with Shift)
	- Ctrl-f: [`cursorCharRight`](https://codemirror.net/6/docs/ref/#commands.cursorCharRight) ([`selectCharRight`](https://codemirror.net/6/docs/ref/#commands.selectCharRight) with Shift)
	- Ctrl-p: [`cursorLineUp`](https://codemirror.net/6/docs/ref/#commands.cursorLineUp) ([`selectLineUp`](https://codemirror.net/6/docs/ref/#commands.selectLineUp) with Shift)
	- Ctrl-n: [`cursorLineDown`](https://codemirror.net/6/docs/ref/#commands.cursorLineDown) ([`selectLineDown`](https://codemirror.net/6/docs/ref/#commands.selectLineDown) with Shift)
	- Ctrl-a: [`cursorLineStart`](https://codemirror.net/6/docs/ref/#commands.cursorLineStart) ([`selectLineStart`](https://codemirror.net/6/docs/ref/#commands.selectLineStart) with Shift)
	- Ctrl-e: [`cursorLineEnd`](https://codemirror.net/6/docs/ref/#commands.cursorLineEnd) ([`selectLineEnd`](https://codemirror.net/6/docs/ref/#commands.selectLineEnd) with Shift)
	- Ctrl-d: [`deleteCharForward`](https://codemirror.net/6/docs/ref/#commands.deleteCharForward)
	- Ctrl-h: [`deleteCharBackward`](https://codemirror.net/6/docs/ref/#commands.deleteCharBackward)
	- Ctrl-k: [`deleteToLineEnd`](https://codemirror.net/6/docs/ref/#commands.deleteToLineEnd)
	- Ctrl-Alt-h: [`deleteGroupBackward`](https://codemirror.net/6/docs/ref/#commands.deleteGroupBackward)
	- Ctrl-o: [`splitLine`](https://codemirror.net/6/docs/ref/#commands.splitLine)
	- Ctrl-t: [`transposeChars`](https://codemirror.net/6/docs/ref/#commands.transposeChars)
	- Ctrl-v: [`cursorPageDown`](https://codemirror.net/6/docs/ref/#commands.cursorPageDown)
	- Alt-v: [`cursorPageUp`](https://codemirror.net/6/docs/ref/#commands.cursorPageUp)
	*/
	const emacsStyleKeymap = [
		{
			key: "Ctrl-b",
			run: cursorCharLeft,
			shift: selectCharLeft,
			preventDefault: true
		},
		{
			key: "Ctrl-f",
			run: cursorCharRight,
			shift: selectCharRight
		},
		{
			key: "Ctrl-p",
			run: cursorLineUp,
			shift: selectLineUp
		},
		{
			key: "Ctrl-n",
			run: cursorLineDown,
			shift: selectLineDown
		},
		{
			key: "Ctrl-a",
			run: cursorLineStart,
			shift: selectLineStart
		},
		{
			key: "Ctrl-e",
			run: cursorLineEnd,
			shift: selectLineEnd
		},
		{
			key: "Ctrl-d",
			run: deleteCharForward
		},
		{
			key: "Ctrl-h",
			run: deleteCharBackward
		},
		{
			key: "Ctrl-k",
			run: deleteToLineEnd
		},
		{
			key: "Ctrl-Alt-h",
			run: deleteGroupBackward
		},
		{
			key: "Ctrl-o",
			run: splitLine
		},
		{
			key: "Ctrl-t",
			run: transposeChars
		},
		{
			key: "Ctrl-v",
			run: cursorPageDown
		}
	];
	/**
	An array of key bindings closely sticking to platform-standard or
	widely used bindings. (This includes the bindings from
	[`emacsStyleKeymap`](https://codemirror.net/6/docs/ref/#commands.emacsStyleKeymap), with their `key`
	property changed to `mac`.)
	
	- ArrowLeft: [`cursorCharLeft`](https://codemirror.net/6/docs/ref/#commands.cursorCharLeft) ([`selectCharLeft`](https://codemirror.net/6/docs/ref/#commands.selectCharLeft) with Shift)
	- ArrowRight: [`cursorCharRight`](https://codemirror.net/6/docs/ref/#commands.cursorCharRight) ([`selectCharRight`](https://codemirror.net/6/docs/ref/#commands.selectCharRight) with Shift)
	- Ctrl-ArrowLeft (Alt-ArrowLeft on macOS): [`cursorGroupLeft`](https://codemirror.net/6/docs/ref/#commands.cursorGroupLeft) ([`selectGroupLeft`](https://codemirror.net/6/docs/ref/#commands.selectGroupLeft) with Shift)
	- Ctrl-ArrowRight (Alt-ArrowRight on macOS): [`cursorGroupRight`](https://codemirror.net/6/docs/ref/#commands.cursorGroupRight) ([`selectGroupRight`](https://codemirror.net/6/docs/ref/#commands.selectGroupRight) with Shift)
	- Cmd-ArrowLeft (on macOS): [`cursorLineStart`](https://codemirror.net/6/docs/ref/#commands.cursorLineStart) ([`selectLineStart`](https://codemirror.net/6/docs/ref/#commands.selectLineStart) with Shift)
	- Cmd-ArrowRight (on macOS): [`cursorLineEnd`](https://codemirror.net/6/docs/ref/#commands.cursorLineEnd) ([`selectLineEnd`](https://codemirror.net/6/docs/ref/#commands.selectLineEnd) with Shift)
	- ArrowUp: [`cursorLineUp`](https://codemirror.net/6/docs/ref/#commands.cursorLineUp) ([`selectLineUp`](https://codemirror.net/6/docs/ref/#commands.selectLineUp) with Shift)
	- ArrowDown: [`cursorLineDown`](https://codemirror.net/6/docs/ref/#commands.cursorLineDown) ([`selectLineDown`](https://codemirror.net/6/docs/ref/#commands.selectLineDown) with Shift)
	- Cmd-ArrowUp (on macOS): [`cursorDocStart`](https://codemirror.net/6/docs/ref/#commands.cursorDocStart) ([`selectDocStart`](https://codemirror.net/6/docs/ref/#commands.selectDocStart) with Shift)
	- Cmd-ArrowDown (on macOS): [`cursorDocEnd`](https://codemirror.net/6/docs/ref/#commands.cursorDocEnd) ([`selectDocEnd`](https://codemirror.net/6/docs/ref/#commands.selectDocEnd) with Shift)
	- Ctrl-ArrowUp (on macOS): [`cursorPageUp`](https://codemirror.net/6/docs/ref/#commands.cursorPageUp) ([`selectPageUp`](https://codemirror.net/6/docs/ref/#commands.selectPageUp) with Shift)
	- Ctrl-ArrowDown (on macOS): [`cursorPageDown`](https://codemirror.net/6/docs/ref/#commands.cursorPageDown) ([`selectPageDown`](https://codemirror.net/6/docs/ref/#commands.selectPageDown) with Shift)
	- PageUp: [`cursorPageUp`](https://codemirror.net/6/docs/ref/#commands.cursorPageUp) ([`selectPageUp`](https://codemirror.net/6/docs/ref/#commands.selectPageUp) with Shift)
	- PageDown: [`cursorPageDown`](https://codemirror.net/6/docs/ref/#commands.cursorPageDown) ([`selectPageDown`](https://codemirror.net/6/docs/ref/#commands.selectPageDown) with Shift)
	- Home: [`cursorLineBoundaryBackward`](https://codemirror.net/6/docs/ref/#commands.cursorLineBoundaryBackward) ([`selectLineBoundaryBackward`](https://codemirror.net/6/docs/ref/#commands.selectLineBoundaryBackward) with Shift)
	- End: [`cursorLineBoundaryForward`](https://codemirror.net/6/docs/ref/#commands.cursorLineBoundaryForward) ([`selectLineBoundaryForward`](https://codemirror.net/6/docs/ref/#commands.selectLineBoundaryForward) with Shift)
	- Ctrl-Home (Cmd-Home on macOS): [`cursorDocStart`](https://codemirror.net/6/docs/ref/#commands.cursorDocStart) ([`selectDocStart`](https://codemirror.net/6/docs/ref/#commands.selectDocStart) with Shift)
	- Ctrl-End (Cmd-Home on macOS): [`cursorDocEnd`](https://codemirror.net/6/docs/ref/#commands.cursorDocEnd) ([`selectDocEnd`](https://codemirror.net/6/docs/ref/#commands.selectDocEnd) with Shift)
	- Enter and Shift-Enter: [`insertNewlineAndIndent`](https://codemirror.net/6/docs/ref/#commands.insertNewlineAndIndent)
	- Ctrl-a (Cmd-a on macOS): [`selectAll`](https://codemirror.net/6/docs/ref/#commands.selectAll)
	- Backspace: [`deleteCharBackward`](https://codemirror.net/6/docs/ref/#commands.deleteCharBackward)
	- Delete: [`deleteCharForward`](https://codemirror.net/6/docs/ref/#commands.deleteCharForward)
	- Ctrl-Backspace (Alt-Backspace on macOS): [`deleteGroupBackward`](https://codemirror.net/6/docs/ref/#commands.deleteGroupBackward)
	- Ctrl-Delete (Alt-Delete on macOS): [`deleteGroupForward`](https://codemirror.net/6/docs/ref/#commands.deleteGroupForward)
	- Cmd-Backspace (macOS): [`deleteLineBoundaryBackward`](https://codemirror.net/6/docs/ref/#commands.deleteLineBoundaryBackward).
	- Cmd-Delete (macOS): [`deleteLineBoundaryForward`](https://codemirror.net/6/docs/ref/#commands.deleteLineBoundaryForward).
	*/
	const standardKeymap = /*@__PURE__*/ [
		{
			key: "ArrowLeft",
			run: cursorCharLeft,
			shift: selectCharLeft,
			preventDefault: true
		},
		{
			key: "Mod-ArrowLeft",
			mac: "Alt-ArrowLeft",
			run: cursorGroupLeft,
			shift: selectGroupLeft,
			preventDefault: true
		},
		{
			mac: "Cmd-ArrowLeft",
			run: cursorLineBoundaryLeft,
			shift: selectLineBoundaryLeft,
			preventDefault: true
		},
		{
			key: "ArrowRight",
			run: cursorCharRight,
			shift: selectCharRight,
			preventDefault: true
		},
		{
			key: "Mod-ArrowRight",
			mac: "Alt-ArrowRight",
			run: cursorGroupRight,
			shift: selectGroupRight,
			preventDefault: true
		},
		{
			mac: "Cmd-ArrowRight",
			run: cursorLineBoundaryRight,
			shift: selectLineBoundaryRight,
			preventDefault: true
		},
		{
			key: "ArrowUp",
			run: cursorLineUp,
			shift: selectLineUp,
			preventDefault: true
		},
		{
			mac: "Cmd-ArrowUp",
			run: cursorDocStart,
			shift: selectDocStart
		},
		{
			mac: "Ctrl-ArrowUp",
			run: cursorPageUp,
			shift: selectPageUp
		},
		{
			key: "ArrowDown",
			run: cursorLineDown,
			shift: selectLineDown,
			preventDefault: true
		},
		{
			mac: "Cmd-ArrowDown",
			run: cursorDocEnd,
			shift: selectDocEnd
		},
		{
			mac: "Ctrl-ArrowDown",
			run: cursorPageDown,
			shift: selectPageDown
		},
		{
			key: "PageUp",
			run: cursorPageUp,
			shift: selectPageUp
		},
		{
			key: "PageDown",
			run: cursorPageDown,
			shift: selectPageDown
		},
		{
			key: "Home",
			run: cursorLineBoundaryBackward,
			shift: selectLineBoundaryBackward,
			preventDefault: true
		},
		{
			key: "Mod-Home",
			run: cursorDocStart,
			shift: selectDocStart
		},
		{
			key: "End",
			run: cursorLineBoundaryForward,
			shift: selectLineBoundaryForward,
			preventDefault: true
		},
		{
			key: "Mod-End",
			run: cursorDocEnd,
			shift: selectDocEnd
		},
		{
			key: "Enter",
			run: insertNewlineAndIndent,
			shift: insertNewlineAndIndent
		},
		{
			key: "Mod-a",
			run: selectAll
		},
		{
			key: "Backspace",
			run: deleteCharBackward,
			shift: deleteCharBackward,
			preventDefault: true
		},
		{
			key: "Delete",
			run: deleteCharForward,
			preventDefault: true
		},
		{
			key: "Mod-Backspace",
			mac: "Alt-Backspace",
			run: deleteGroupBackward,
			preventDefault: true
		},
		{
			key: "Mod-Delete",
			mac: "Alt-Delete",
			run: deleteGroupForward,
			preventDefault: true
		},
		{
			mac: "Mod-Backspace",
			run: deleteLineBoundaryBackward,
			preventDefault: true
		},
		{
			mac: "Mod-Delete",
			run: deleteLineBoundaryForward,
			preventDefault: true
		}
	].concat(/*@__PURE__*/ emacsStyleKeymap.map((b) => ({
		mac: b.key,
		run: b.run,
		shift: b.shift
	})));
	/**
	The default keymap. Includes all bindings from
	[`standardKeymap`](https://codemirror.net/6/docs/ref/#commands.standardKeymap) plus the following:
	
	- Alt-ArrowLeft (Ctrl-ArrowLeft on macOS): [`cursorSyntaxLeft`](https://codemirror.net/6/docs/ref/#commands.cursorSyntaxLeft) ([`selectSyntaxLeft`](https://codemirror.net/6/docs/ref/#commands.selectSyntaxLeft) with Shift)
	- Alt-ArrowRight (Ctrl-ArrowRight on macOS): [`cursorSyntaxRight`](https://codemirror.net/6/docs/ref/#commands.cursorSyntaxRight) ([`selectSyntaxRight`](https://codemirror.net/6/docs/ref/#commands.selectSyntaxRight) with Shift)
	- Alt-ArrowUp: [`moveLineUp`](https://codemirror.net/6/docs/ref/#commands.moveLineUp)
	- Alt-ArrowDown: [`moveLineDown`](https://codemirror.net/6/docs/ref/#commands.moveLineDown)
	- Shift-Alt-ArrowUp: [`copyLineUp`](https://codemirror.net/6/docs/ref/#commands.copyLineUp)
	- Shift-Alt-ArrowDown: [`copyLineDown`](https://codemirror.net/6/docs/ref/#commands.copyLineDown)
	- Ctrl-Alt-ArrowUp (Cmd-Alt-ArrowUp on macOS): [`addCursorAbove`](https://codemirror.net/6/docs/ref/#commands.addCursorAbove).
	- Ctrl-Alt-ArrowDown (Cmd-Alt-ArrowDown on macOS): [`addCursorBelow`](https://codemirror.net/6/docs/ref/#commands.addCursorBelow).
	- Escape: [`simplifySelection`](https://codemirror.net/6/docs/ref/#commands.simplifySelection)
	- Ctrl-Enter (Cmd-Enter on macOS): [`insertBlankLine`](https://codemirror.net/6/docs/ref/#commands.insertBlankLine)
	- Alt-l (Ctrl-l on macOS): [`selectLine`](https://codemirror.net/6/docs/ref/#commands.selectLine)
	- Ctrl-i (Cmd-i on macOS): [`selectParentSyntax`](https://codemirror.net/6/docs/ref/#commands.selectParentSyntax)
	- Ctrl-[ (Cmd-[ on macOS): [`indentLess`](https://codemirror.net/6/docs/ref/#commands.indentLess)
	- Ctrl-] (Cmd-] on macOS): [`indentMore`](https://codemirror.net/6/docs/ref/#commands.indentMore)
	- Ctrl-Alt-\\ (Cmd-Alt-\\ on macOS): [`indentSelection`](https://codemirror.net/6/docs/ref/#commands.indentSelection)
	- Shift-Ctrl-k (Shift-Cmd-k on macOS): [`deleteLine`](https://codemirror.net/6/docs/ref/#commands.deleteLine)
	- Shift-Ctrl-\\ (Shift-Cmd-\\ on macOS): [`cursorMatchingBracket`](https://codemirror.net/6/docs/ref/#commands.cursorMatchingBracket)
	- Ctrl-/ (Cmd-/ on macOS): [`toggleComment`](https://codemirror.net/6/docs/ref/#commands.toggleComment).
	- Shift-Alt-a (Shift-Ctrl-a on macOS): [`toggleBlockComment`](https://codemirror.net/6/docs/ref/#commands.toggleBlockComment).
	- Ctrl-m (Alt-Shift-m on macOS): [`toggleTabFocusMode`](https://codemirror.net/6/docs/ref/#commands.toggleTabFocusMode).
	*/
	const defaultKeymap = /*@__PURE__*/ [
		{
			key: "Alt-ArrowLeft",
			mac: "Ctrl-ArrowLeft",
			run: cursorSyntaxLeft,
			shift: selectSyntaxLeft
		},
		{
			key: "Alt-ArrowRight",
			mac: "Ctrl-ArrowRight",
			run: cursorSyntaxRight,
			shift: selectSyntaxRight
		},
		{
			key: "Alt-ArrowUp",
			run: moveLineUp
		},
		{
			key: "Shift-Alt-ArrowUp",
			run: copyLineUp
		},
		{
			key: "Alt-ArrowDown",
			run: moveLineDown
		},
		{
			key: "Shift-Alt-ArrowDown",
			run: copyLineDown
		},
		{
			key: "Mod-Alt-ArrowUp",
			run: addCursorAbove
		},
		{
			key: "Mod-Alt-ArrowDown",
			run: addCursorBelow
		},
		{
			key: "Escape",
			run: simplifySelection
		},
		{
			key: "Mod-Enter",
			run: insertBlankLine
		},
		{
			key: "Alt-l",
			mac: "Ctrl-l",
			run: selectLine
		},
		{
			key: "Mod-i",
			run: selectParentSyntax,
			preventDefault: true
		},
		{
			key: "Mod-[",
			run: indentLess
		},
		{
			key: "Mod-]",
			run: indentMore
		},
		{
			key: "Mod-Alt-\\",
			run: indentSelection
		},
		{
			key: "Shift-Mod-k",
			run: deleteLine
		},
		{
			key: "Shift-Mod-\\",
			run: cursorMatchingBracket
		},
		{
			key: "Mod-/",
			run: toggleComment
		},
		{
			key: "Alt-A",
			mac: "Ctrl-A",
			run: toggleBlockComment
		},
		{
			key: "Ctrl-m",
			mac: "Shift-Alt-m",
			run: toggleTabFocusMode
		}
	].concat(standardKeymap);
	/**
	A binding that binds Tab to [`indentMore`](https://codemirror.net/6/docs/ref/#commands.indentMore) and
	Shift-Tab to [`indentLess`](https://codemirror.net/6/docs/ref/#commands.indentLess).
	Please see the [Tab example](../../examples/tab/) before using
	this.
	*/
	const indentWithTab = {
		key: "Tab",
		run: indentMore,
		shift: indentLess
	};
	// node_modules/@lezer/lr/dist/index.js
	/**
	A parse stack. These are used internally by the parser to track
	parsing progress. They also provide some properties and methods
	that external code such as a tokenizer can use to get information
	about the parse state.
	*/
	var Stack = class Stack {
		/**
		@internal
		*/
		constructor(p, stack, state, reducePos, pos, score, buffer, bufferBase, curContext, lookAhead = 0, parent) {
			this.p = p;
			this.stack = stack;
			this.state = state;
			this.reducePos = reducePos;
			this.pos = pos;
			this.score = score;
			this.buffer = buffer;
			this.bufferBase = bufferBase;
			this.curContext = curContext;
			this.lookAhead = lookAhead;
			this.parent = parent;
		}
		/**
		@internal
		*/
		toString() {
			return `[${this.stack.filter((_, i) => i % 3 == 0).concat(this.state)}]@${this.pos}${this.score ? "!" + this.score : ""}`;
		}
		/**
		@internal
		*/
		static start(p, state, pos = 0) {
			let cx = p.parser.context;
			return new Stack(p, [], state, pos, pos, 0, [], 0, cx ? new StackContext(cx, cx.start) : null, 0, null);
		}
		/**
		The stack's current [context](#lr.ContextTracker) value, if
		any. Its type will depend on the context tracker's type
		parameter, or it will be `null` if there is no context
		tracker.
		*/
		get context() {
			return this.curContext ? this.curContext.context : null;
		}
		/**
		@internal
		*/
		pushState(state, start) {
			this.stack.push(this.state, start, this.bufferBase + this.buffer.length);
			this.state = state;
		}
		/**
		@internal
		*/
		reduce(action) {
			var _a;
			let depth = action >> 19, type = action & 65535;
			let { parser } = this.p;
			let lookaheadRecord = this.reducePos < this.pos - 25 && this.setLookAhead(this.pos);
			let dPrec = parser.dynamicPrecedence(type);
			if (dPrec) this.score += dPrec;
			if (depth == 0) {
				if (type < parser.minRepeatTerm && this.reducePos < this.pos) this.reducePos = this.pos;
				this.reduceContext(type, this.reducePos);
				this.pushState(parser.getGoto(this.state, type, true), this.reducePos);
				if (type < parser.minRepeatTerm) this.storeNode(type, this.reducePos, this.reducePos, lookaheadRecord ? 8 : 4, true);
				return;
			}
			let base = this.stack.length - (depth - 1) * 3 - (action & 262144 ? 6 : 0);
			let start = base ? this.stack[base - 2] : this.p.ranges[0].from;
			if (type < parser.minRepeatTerm && start == this.reducePos && this.reducePos < this.pos) this.reducePos = this.pos;
			let size = this.reducePos - start;
			if (size >= 2e3 && !((_a = this.p.parser.nodeSet.types[type]) === null || _a === void 0 ? void 0 : _a.isAnonymous)) {
				if (start == this.p.lastBigReductionStart) {
					this.p.bigReductionCount++;
					this.p.lastBigReductionSize = size;
				} else if (this.p.lastBigReductionSize < size) {
					this.p.bigReductionCount = 1;
					this.p.lastBigReductionStart = start;
					this.p.lastBigReductionSize = size;
				}
			}
			let bufferBase = base ? this.stack[base - 1] : 0, count = this.bufferBase + this.buffer.length - bufferBase;
			if (type < parser.minRepeatTerm || action & 131072) {
				let pos = parser.stateFlag(this.state, 1) ? this.pos : this.reducePos;
				this.storeNode(type, start, pos, count + 4, true);
			}
			if (action & 262144) this.state = this.stack[base];
			else {
				let baseStateID = this.stack[base - 3];
				this.state = parser.getGoto(baseStateID, type, true);
			}
			while (this.stack.length > base) this.stack.pop();
			this.reduceContext(type, start);
		}
		/**
		@internal
		*/
		storeNode(term, start, end, size = 4, mustSink = false) {
			if (term == 0 && (!this.stack.length || this.stack[this.stack.length - 1] < this.buffer.length + this.bufferBase)) {
				let top = this.buffer.length;
				if (top > 0 && this.buffer[top - 4] == 0 && this.buffer[top - 1] > -1) {
					if (start == end) return;
					if (this.buffer[top - 2] >= start) {
						this.buffer[top - 2] = end;
						return;
					}
				}
			}
			if (!mustSink || this.pos == end) this.buffer.push(term, start, end, size);
			else {
				let index = this.buffer.length;
				if (index > 0 && (this.buffer[index - 4] != 0 || this.buffer[index - 1] < 0)) {
					let mustMove = false;
					for (let scan = index; scan > 0 && this.buffer[scan - 2] > end; scan -= 4) if (this.buffer[scan - 1] >= 0) {
						mustMove = true;
						break;
					}
					if (mustMove) while (index > 0 && this.buffer[index - 2] > end) {
						this.buffer[index] = this.buffer[index - 4];
						this.buffer[index + 1] = this.buffer[index - 3];
						this.buffer[index + 2] = this.buffer[index - 2];
						this.buffer[index + 3] = this.buffer[index - 1];
						index -= 4;
						if (size > 4) size -= 4;
					}
				}
				this.buffer[index] = term;
				this.buffer[index + 1] = start;
				this.buffer[index + 2] = end;
				this.buffer[index + 3] = size;
			}
		}
		/**
		@internal
		*/
		shift(action, type, start, end) {
			if (action & 131072) this.pushState(action & 65535, this.pos);
			else if ((action & 262144) == 0) {
				let nextState = action, { parser } = this.p;
				this.pos = end;
				let skipped = parser.stateFlag(nextState, 1);
				if (!skipped && (end > start || type <= parser.maxNode)) this.reducePos = end;
				this.shiftContext(type, start);
				this.pushState(nextState, skipped ? start : Math.min(start, this.reducePos));
				if (type <= parser.maxNode) this.buffer.push(type, start, end, 4);
			} else {
				this.pos = end;
				this.shiftContext(type, start);
				if (type <= this.p.parser.maxNode) this.buffer.push(type, start, end, 4);
			}
		}
		/**
		@internal
		*/
		apply(action, next, nextStart, nextEnd) {
			if (action & 65536) this.reduce(action);
			else this.shift(action, next, nextStart, nextEnd);
		}
		/**
		@internal
		*/
		useNode(value, next, start) {
			let index = this.p.reused.length - 1;
			if (index < 0 || this.p.reused[index] != value) {
				this.p.reused.push(value);
				index++;
			}
			let end = this.reducePos = this.pos = start + value.length;
			this.pushState(next, start);
			this.buffer.push(index, start, end, -1);
			if (this.curContext) this.updateContext(this.curContext.tracker.reuse(this.curContext.context, value, this, this.p.stream, this.pos - value.length));
		}
		/**
		@internal
		*/
		split() {
			let parent = this;
			let off = parent.buffer.length;
			if (off && parent.buffer[off - 4] == 0) off -= 4;
			while (off > 0 && parent.buffer[off - 2] > parent.reducePos) off -= 4;
			let buffer = parent.buffer.slice(off), base = parent.bufferBase + off;
			while (parent && base == parent.bufferBase) parent = parent.parent;
			return new Stack(this.p, this.stack.slice(), this.state, this.reducePos, this.pos, this.score, buffer, base, this.curContext, this.lookAhead, parent);
		}
		/**
		@internal
		*/
		recoverByDelete(next, nextEnd) {
			let isNode = next <= this.p.parser.maxNode;
			if (isNode) this.storeNode(next, this.pos, nextEnd, 4);
			this.storeNode(0, this.pos, nextEnd, isNode ? 8 : 4);
			this.pos = this.reducePos = nextEnd;
			this.score -= 190;
		}
		/**
		Check if the given term would be able to be shifted (optionally
		after some reductions) on this stack. This can be useful for
		external tokenizers that want to make sure they only provide a
		given token when it applies.
		*/
		canShift(term) {
			for (let sim = new SimulatedStack(this);;) {
				let action = this.p.parser.stateSlot(sim.state, 4) || this.p.parser.hasAction(sim.state, term);
				if (action == 0) return false;
				if ((action & 65536) == 0) return true;
				sim.reduce(action);
			}
		}
		/**
		@internal
		*/
		recoverByInsert(next) {
			if (this.stack.length >= 300) return [];
			let nextStates = this.p.parser.nextStates(this.state);
			if (nextStates.length > 8 || this.stack.length >= 120) {
				let best = [];
				for (let i = 0, s; i < nextStates.length; i += 2) if ((s = nextStates[i + 1]) != this.state && this.p.parser.hasAction(s, next)) best.push(nextStates[i], s);
				if (this.stack.length < 120) for (let i = 0; best.length < 8 && i < nextStates.length; i += 2) {
					let s = nextStates[i + 1];
					if (!best.some((v, i) => i & 1 && v == s)) best.push(nextStates[i], s);
				}
				nextStates = best;
			}
			let result = [];
			for (let i = 0; i < nextStates.length && result.length < 4; i += 2) {
				let s = nextStates[i + 1];
				if (s == this.state) continue;
				let stack = this.split();
				stack.pushState(s, this.pos);
				stack.storeNode(0, stack.pos, stack.pos, 4, true);
				stack.shiftContext(nextStates[i], this.pos);
				stack.reducePos = this.pos;
				stack.score -= 200;
				result.push(stack);
			}
			return result;
		}
		/**
		@internal
		*/
		forceReduce() {
			let { parser } = this.p;
			let reduce = parser.stateSlot(this.state, 5);
			if ((reduce & 65536) == 0) return false;
			if (!parser.validAction(this.state, reduce)) {
				let depth = reduce >> 19, term = reduce & 65535;
				let target = this.stack.length - depth * 3;
				if (target < 0 || parser.getGoto(this.stack[target], term, false) < 0) {
					let backup = this.findForcedReduction();
					if (backup == null) return false;
					reduce = backup;
				}
				this.storeNode(0, this.pos, this.pos, 4, true);
				this.score -= 100;
			}
			this.reducePos = this.pos;
			this.reduce(reduce);
			return true;
		}
		/**
		Try to scan through the automaton to find some kind of reduction
		that can be applied. Used when the regular ForcedReduce field
		isn't a valid action. @internal
		*/
		findForcedReduction() {
			let { parser } = this.p, seen = [];
			let explore = (state, depth) => {
				if (seen.includes(state)) return;
				seen.push(state);
				return parser.allActions(state, (action) => {
					if (action & 393216);
					else if (action & 65536) {
						let rDepth = (action >> 19) - depth;
						if (rDepth > 1) {
							let term = action & 65535, target = this.stack.length - rDepth * 3;
							if (target >= 0 && parser.getGoto(this.stack[target], term, false) >= 0) return rDepth << 19 | 65536 | term;
						}
					} else {
						let found = explore(action, depth + 1);
						if (found != null) return found;
					}
				});
			};
			return explore(this.state, 0);
		}
		/**
		@internal
		*/
		forceAll() {
			while (!this.p.parser.stateFlag(this.state, 2)) if (!this.forceReduce()) {
				this.storeNode(0, this.pos, this.pos, 4, true);
				break;
			}
			return this;
		}
		/**
		Check whether this state has no further actions (assumed to be a direct descendant of the
		top state, since any other states must be able to continue
		somehow). @internal
		*/
		get deadEnd() {
			if (this.stack.length != 3) return false;
			let { parser } = this.p;
			return parser.data[parser.stateSlot(this.state, 1)] == 65535 && !parser.stateSlot(this.state, 4);
		}
		/**
		Restart the stack (put it back in its start state). Only safe
		when this.stack.length == 3 (state is directly below the top
		state). @internal
		*/
		restart() {
			this.storeNode(0, this.pos, this.pos, 4, true);
			this.state = this.stack[0];
			this.stack.length = 0;
		}
		/**
		@internal
		*/
		sameState(other) {
			if (this.state != other.state || this.stack.length != other.stack.length) return false;
			for (let i = 0; i < this.stack.length; i += 3) if (this.stack[i] != other.stack[i]) return false;
			return true;
		}
		/**
		Get the parser used by this stack.
		*/
		get parser() {
			return this.p.parser;
		}
		/**
		Test whether a given dialect (by numeric ID, as exported from
		the terms file) is enabled.
		*/
		dialectEnabled(dialectID) {
			return this.p.parser.dialect.flags[dialectID];
		}
		shiftContext(term, start) {
			if (this.curContext) this.updateContext(this.curContext.tracker.shift(this.curContext.context, term, this, this.p.stream, start));
		}
		reduceContext(term, start) {
			if (this.curContext) this.updateContext(this.curContext.tracker.reduce(this.curContext.context, term, this, this.p.stream, start));
		}
		/**
		@internal
		*/
		emitContext() {
			let last = this.buffer.length - 1;
			if (last < 0 || this.buffer[last] != -3) this.storeNode(this.curContext.hash, this.reducePos, this.reducePos, -3, true);
		}
		/**
		@internal
		*/
		emitLookAhead() {
			let last = this.buffer.length - 1;
			if (last < 0 || this.buffer[last] != -4) this.buffer.push(this.lookAhead, this.pos, this.pos, -4);
		}
		updateContext(context) {
			if (context != this.curContext.context) {
				let newCx = new StackContext(this.curContext.tracker, context);
				if (newCx.hash != this.curContext.hash) this.emitContext();
				this.curContext = newCx;
			}
		}
		/**
		@internal
		*/
		setLookAhead(lookAhead) {
			if (lookAhead <= this.lookAhead) return false;
			this.emitLookAhead();
			this.lookAhead = lookAhead;
			return true;
		}
		/**
		@internal
		*/
		close() {
			if (this.curContext && this.curContext.tracker.strict) this.emitContext();
			if (this.lookAhead > 0) this.emitLookAhead();
		}
	};
	var StackContext = class {
		constructor(tracker, context) {
			this.tracker = tracker;
			this.context = context;
			this.hash = tracker.strict ? tracker.hash(context) : 0;
		}
	};
	var SimulatedStack = class {
		constructor(start) {
			this.start = start;
			this.state = start.state;
			this.stack = start.stack;
			this.base = this.stack.length;
		}
		reduce(action) {
			let term = action & 65535, depth = action >> 19;
			if (depth == 0) {
				if (this.stack == this.start.stack) this.stack = this.stack.slice();
				this.stack.push(this.state, 0, 0);
				this.base += 3;
			} else this.base -= (depth - 1) * 3;
			let goto = this.start.p.parser.getGoto(this.stack[this.base - 3], term, true);
			this.state = goto;
		}
	};
	var StackBufferCursor = class StackBufferCursor {
		constructor(stack, pos, index) {
			this.stack = stack;
			this.pos = pos;
			this.index = index;
			this.buffer = stack.buffer;
			if (this.index == 0) this.maybeNext();
		}
		static create(stack, pos = stack.bufferBase + stack.buffer.length) {
			return new StackBufferCursor(stack, pos, pos - stack.bufferBase);
		}
		maybeNext() {
			let next = this.stack.parent;
			if (next != null) {
				this.index = this.stack.bufferBase - next.bufferBase;
				this.stack = next;
				this.buffer = next.buffer;
			}
		}
		get id() {
			return this.buffer[this.index - 4];
		}
		get start() {
			return this.buffer[this.index - 3];
		}
		get end() {
			return this.buffer[this.index - 2];
		}
		get size() {
			return this.buffer[this.index - 1];
		}
		next() {
			this.index -= 4;
			this.pos -= 4;
			if (this.index == 0) this.maybeNext();
		}
		fork() {
			return new StackBufferCursor(this.stack, this.pos, this.index);
		}
	};
	function decodeArray(input, Type = Uint16Array) {
		if (typeof input != "string") return input;
		let array = null;
		for (let pos = 0, out = 0; pos < input.length;) {
			let value = 0;
			for (;;) {
				let next = input.charCodeAt(pos++), stop = false;
				if (next == 126) {
					value = 65535;
					break;
				}
				if (next >= 92) next--;
				if (next >= 34) next--;
				let digit = next - 32;
				if (digit >= 46) {
					digit -= 46;
					stop = true;
				}
				value += digit;
				if (stop) break;
				value *= 46;
			}
			if (array) array[out++] = value;
			else array = new Type(value);
		}
		return array;
	}
	var CachedToken = class {
		constructor() {
			this.start = -1;
			this.value = -1;
			this.end = -1;
			this.extended = -1;
			this.lookAhead = 0;
			this.mask = 0;
			this.context = 0;
		}
	};
	const nullToken = new CachedToken();
	/**
	[Tokenizers](#lr.ExternalTokenizer) interact with the input
	through this interface. It presents the input as a stream of
	characters, tracking lookahead and hiding the complexity of
	[ranges](#common.Parser.parse^ranges) from tokenizer code.
	*/
	var InputStream = class {
		/**
		@internal
		*/
		constructor(input, ranges) {
			this.input = input;
			this.ranges = ranges;
			/**
			@internal
			*/
			this.chunk = "";
			/**
			@internal
			*/
			this.chunkOff = 0;
			/**
			Backup chunk
			*/
			this.chunk2 = "";
			this.chunk2Pos = 0;
			/**
			The character code of the next code unit in the input, or -1
			when the stream is at the end of the input.
			*/
			this.next = -1;
			/**
			@internal
			*/
			this.token = nullToken;
			this.rangeIndex = 0;
			this.pos = this.chunkPos = ranges[0].from;
			this.range = ranges[0];
			this.end = ranges[ranges.length - 1].to;
			this.readNext();
		}
		/**
		@internal
		*/
		resolveOffset(offset, assoc) {
			let range = this.range, index = this.rangeIndex;
			let pos = this.pos + offset;
			while (pos < range.from) {
				if (!index) return null;
				let next = this.ranges[--index];
				pos -= range.from - next.to;
				range = next;
			}
			while (assoc < 0 ? pos > range.to : pos >= range.to) {
				if (index == this.ranges.length - 1) return null;
				let next = this.ranges[++index];
				pos += next.from - range.to;
				range = next;
			}
			return pos;
		}
		/**
		@internal
		*/
		clipPos(pos) {
			if (pos >= this.range.from && pos < this.range.to) return pos;
			for (let range of this.ranges) if (range.to > pos) return Math.max(pos, range.from);
			return this.end;
		}
		/**
		Look at a code unit near the stream position. `.peek(0)` equals
		`.next`, `.peek(-1)` gives you the previous character, and so
		on.
		
		Note that looking around during tokenizing creates dependencies
		on potentially far-away content, which may reduce the
		effectiveness incremental parsing—when looking forward—or even
		cause invalid reparses when looking backward more than 25 code
		units, since the library does not track lookbehind.
		*/
		peek(offset) {
			let idx = this.chunkOff + offset, pos, result;
			if (idx >= 0 && idx < this.chunk.length) {
				pos = this.pos + offset;
				result = this.chunk.charCodeAt(idx);
			} else {
				let resolved = this.resolveOffset(offset, 1);
				if (resolved == null) return -1;
				pos = resolved;
				if (pos >= this.chunk2Pos && pos < this.chunk2Pos + this.chunk2.length) result = this.chunk2.charCodeAt(pos - this.chunk2Pos);
				else {
					let i = this.rangeIndex, range = this.range;
					while (range.to <= pos) range = this.ranges[++i];
					this.chunk2 = this.input.chunk(this.chunk2Pos = pos);
					if (pos + this.chunk2.length > range.to) this.chunk2 = this.chunk2.slice(0, range.to - pos);
					result = this.chunk2.charCodeAt(0);
				}
			}
			if (pos >= this.token.lookAhead) this.token.lookAhead = pos + 1;
			return result;
		}
		/**
		Accept a token. By default, the end of the token is set to the
		current stream position, but you can pass an offset (relative to
		the stream position) to change that.
		*/
		acceptToken(token, endOffset = 0) {
			let end = endOffset ? this.resolveOffset(endOffset, -1) : this.pos;
			if (end == null || end < this.token.start) throw new RangeError("Token end out of bounds");
			this.token.value = token;
			this.token.end = end;
		}
		/**
		Accept a token ending at a specific given position.
		*/
		acceptTokenTo(token, endPos) {
			this.token.value = token;
			this.token.end = endPos;
		}
		getChunk() {
			if (this.pos >= this.chunk2Pos && this.pos < this.chunk2Pos + this.chunk2.length) {
				let { chunk, chunkPos } = this;
				this.chunk = this.chunk2;
				this.chunkPos = this.chunk2Pos;
				this.chunk2 = chunk;
				this.chunk2Pos = chunkPos;
				this.chunkOff = this.pos - this.chunkPos;
			} else {
				this.chunk2 = this.chunk;
				this.chunk2Pos = this.chunkPos;
				let nextChunk = this.input.chunk(this.pos);
				let end = this.pos + nextChunk.length;
				this.chunk = end > this.range.to ? nextChunk.slice(0, this.range.to - this.pos) : nextChunk;
				this.chunkPos = this.pos;
				this.chunkOff = 0;
			}
		}
		readNext() {
			if (this.chunkOff >= this.chunk.length) {
				this.getChunk();
				if (this.chunkOff == this.chunk.length) return this.next = -1;
			}
			return this.next = this.chunk.charCodeAt(this.chunkOff);
		}
		/**
		Move the stream forward N (defaults to 1) code units. Returns
		the new value of [`next`](#lr.InputStream.next).
		*/
		advance(n = 1) {
			this.chunkOff += n;
			while (this.pos + n >= this.range.to) {
				if (this.rangeIndex == this.ranges.length - 1) return this.setDone();
				n -= this.range.to - this.pos;
				this.range = this.ranges[++this.rangeIndex];
				this.pos = this.range.from;
			}
			this.pos += n;
			if (this.pos >= this.token.lookAhead) this.token.lookAhead = this.pos + 1;
			return this.readNext();
		}
		setDone() {
			this.pos = this.chunkPos = this.end;
			this.range = this.ranges[this.rangeIndex = this.ranges.length - 1];
			this.chunk = "";
			return this.next = -1;
		}
		/**
		@internal
		*/
		reset(pos, token) {
			if (token) {
				this.token = token;
				token.start = pos;
				token.lookAhead = pos + 1;
				token.value = token.extended = -1;
			} else this.token = nullToken;
			if (this.pos != pos) {
				this.pos = pos;
				if (pos == this.end) {
					this.setDone();
					return this;
				}
				while (pos < this.range.from) this.range = this.ranges[--this.rangeIndex];
				while (pos >= this.range.to) this.range = this.ranges[++this.rangeIndex];
				if (pos >= this.chunkPos && pos < this.chunkPos + this.chunk.length) this.chunkOff = pos - this.chunkPos;
				else {
					this.chunk = "";
					this.chunkOff = 0;
				}
				this.readNext();
			}
			return this;
		}
		/**
		@internal
		*/
		read(from, to) {
			if (from >= this.chunkPos && to <= this.chunkPos + this.chunk.length) return this.chunk.slice(from - this.chunkPos, to - this.chunkPos);
			if (from >= this.chunk2Pos && to <= this.chunk2Pos + this.chunk2.length) return this.chunk2.slice(from - this.chunk2Pos, to - this.chunk2Pos);
			if (from >= this.range.from && to <= this.range.to) return this.input.read(from, to);
			let result = "";
			for (let r of this.ranges) {
				if (r.from >= to) break;
				if (r.to > from) result += this.input.read(Math.max(r.from, from), Math.min(r.to, to));
			}
			return result;
		}
	};
	/**
	@internal
	*/
	var TokenGroup = class {
		constructor(data, id) {
			this.data = data;
			this.id = id;
		}
		token(input, stack) {
			let { parser } = stack.p;
			readToken(this.data, input, stack, this.id, parser.data, parser.tokenPrecTable);
		}
	};
	TokenGroup.prototype.contextual = TokenGroup.prototype.fallback = TokenGroup.prototype.extend = false;
	/**
	@hide
	*/
	var LocalTokenGroup = class {
		constructor(data, precTable, elseToken) {
			this.precTable = precTable;
			this.elseToken = elseToken;
			this.data = typeof data == "string" ? decodeArray(data) : data;
		}
		token(input, stack) {
			let start = input.pos, skipped = 0;
			for (;;) {
				let atEof = input.next < 0, nextPos = input.resolveOffset(1, 1);
				readToken(this.data, input, stack, 0, this.data, this.precTable);
				if (input.token.value > -1) break;
				if (this.elseToken == null) return;
				if (!atEof) skipped++;
				if (nextPos == null) break;
				input.reset(nextPos, input.token);
			}
			if (skipped) {
				input.reset(start, input.token);
				input.acceptToken(this.elseToken, skipped);
			}
		}
	};
	LocalTokenGroup.prototype.contextual = TokenGroup.prototype.fallback = TokenGroup.prototype.extend = false;
	/**
	`@external tokens` declarations in the grammar should resolve to
	an instance of this class.
	*/
	var ExternalTokenizer = class {
		/**
		Create a tokenizer. The first argument is the function that,
		given an input stream, scans for the types of tokens it
		recognizes at the stream's position, and calls
		[`acceptToken`](#lr.InputStream.acceptToken) when it finds
		one.
		*/
		constructor(token, options = {}) {
			this.token = token;
			this.contextual = !!options.contextual;
			this.fallback = !!options.fallback;
			this.extend = !!options.extend;
		}
	};
	function readToken(data, input, stack, group, precTable, precOffset) {
		let state = 0, groupMask = 1 << group, { dialect } = stack.p.parser;
		scan: for (;;) {
			if ((groupMask & data[state]) == 0) break;
			let accEnd = data[state + 1];
			for (let i = state + 3; i < accEnd; i += 2) if ((data[i + 1] & groupMask) > 0) {
				let term = data[i];
				if (dialect.allows(term) && (input.token.value == -1 || input.token.value == term || overrides(term, input.token.value, precTable, precOffset))) {
					input.acceptToken(term);
					break;
				}
			}
			let next = input.next, low = 0, high = data[state + 2];
			if (input.next < 0 && high > low && data[accEnd + high * 3 - 3] == 65535) {
				state = data[accEnd + high * 3 - 1];
				continue scan;
			}
			for (; low < high;) {
				let mid = low + high >> 1;
				let index = accEnd + mid + (mid << 1);
				let from = data[index], to = data[index + 1] || 65536;
				if (next < from) high = mid;
				else if (next >= to) low = mid + 1;
				else {
					state = data[index + 2];
					input.advance();
					continue scan;
				}
			}
			break;
		}
	}
	function findOffset(data, start, term) {
		for (let i = start, next; (next = data[i]) != 65535; i++) if (next == term) return i - start;
		return -1;
	}
	function overrides(token, prev, tableData, tableOffset) {
		let iPrev = findOffset(tableData, tableOffset, prev);
		return iPrev < 0 || findOffset(tableData, tableOffset, token) < iPrev;
	}
	const verbose = typeof process != "undefined" && process.env && /\bparse\b/.test(process.env.LOG);
	let stackIDs = null;
	function cutAt(tree, pos, side) {
		let cursor = tree.cursor(IterMode.IncludeAnonymous);
		cursor.moveTo(pos);
		for (;;) if (!(side < 0 ? cursor.childBefore(pos) : cursor.childAfter(pos))) for (;;) {
			if ((side < 0 ? cursor.to < pos : cursor.from > pos) && !cursor.type.isError) return side < 0 ? Math.max(0, Math.min(cursor.to - 1, pos - 25)) : Math.min(tree.length, Math.max(cursor.from + 1, pos + 25));
			if (side < 0 ? cursor.prevSibling() : cursor.nextSibling()) break;
			if (!cursor.parent()) return side < 0 ? 0 : tree.length;
		}
	}
	var FragmentCursor = class {
		constructor(fragments, minRepeat) {
			this.fragments = fragments;
			this.minRepeat = minRepeat;
			this.i = 0;
			this.fragment = null;
			this.safeFrom = -1;
			this.safeTo = -1;
			this.trees = [];
			this.start = [];
			this.index = [];
			this.lastRepeat = null;
			this.lastRepeatPos = -1;
			this.nextFragment();
		}
		nextFragment() {
			let fr = this.fragment = this.i == this.fragments.length ? null : this.fragments[this.i++];
			if (fr) {
				this.safeFrom = fr.openStart ? cutAt(fr.tree, fr.from + fr.offset, 1) - fr.offset : fr.from;
				this.safeTo = fr.openEnd ? cutAt(fr.tree, fr.to + fr.offset, -1) - fr.offset : fr.to;
				while (this.trees.length) {
					this.trees.pop();
					this.start.pop();
					this.index.pop();
				}
				this.trees.push(fr.tree);
				this.start.push(-fr.offset);
				this.index.push(0);
				this.nextStart = this.safeFrom;
			} else this.nextStart = 1e9;
		}
		nodeAt(pos) {
			if (pos < this.nextStart) return null;
			while (this.fragment && this.safeTo <= pos) this.nextFragment();
			if (!this.fragment) return null;
			for (;;) {
				let last = this.trees.length - 1;
				if (last < 0) {
					this.nextFragment();
					return null;
				}
				if (pos < this.safeFrom) return null;
				let top = this.trees[last], index = this.index[last];
				if (index == top.children.length) {
					this.trees.pop();
					this.start.pop();
					this.index.pop();
					continue;
				}
				let next = top.children[index];
				let start = this.start[last] + top.positions[index];
				if (start > pos) {
					this.nextStart = start;
					return null;
				}
				if (next instanceof Tree) {
					let storeRepeat = start > this.lastRepeatPos && next.type.id >= this.minRepeat;
					if (start == pos || storeRepeat) {
						let end = start + next.length, lookahead;
						if (start >= this.safeFrom && end <= this.safeTo && (!(lookahead = next.prop(NodeProp.lookAhead)) || end + lookahead < this.fragment.to)) {
							if (storeRepeat) {
								this.lastRepeat = next;
								this.lastRepeatPos = start;
							}
							if (start == pos) return next;
						}
					}
					this.index[last]++;
					if (start + next.length >= Math.max(this.safeFrom, pos)) {
						this.trees.push(next);
						this.start.push(start);
						this.index.push(0);
					}
				} else {
					this.index[last]++;
					this.nextStart = start + next.length;
				}
			}
		}
	};
	var TokenCache = class {
		constructor(parser, stream) {
			this.stream = stream;
			this.tokens = [];
			this.mainToken = null;
			this.actions = [];
			this.tokens = parser.tokenizers.map((_) => new CachedToken());
		}
		getActions(stack) {
			let actionIndex = 0;
			let main = null;
			let { parser } = stack.p, { tokenizers } = parser;
			let mask = parser.stateSlot(stack.state, 3);
			let context = stack.curContext ? stack.curContext.hash : 0;
			let lookAhead = 0;
			for (let i = 0; i < tokenizers.length; i++) {
				if ((1 << i & mask) == 0) continue;
				let tokenizer = tokenizers[i], token = this.tokens[i];
				if (main && !tokenizer.fallback) continue;
				if (tokenizer.contextual || token.start != stack.pos || token.mask != mask || token.context != context) {
					this.updateCachedToken(token, tokenizer, stack);
					token.mask = mask;
					token.context = context;
				}
				if (token.lookAhead > token.end + 25) lookAhead = Math.max(token.lookAhead, lookAhead);
				if (token.value != 0) {
					let startIndex = actionIndex;
					if (token.extended > -1) actionIndex = this.addActions(stack, token.extended, token.end, actionIndex);
					actionIndex = this.addActions(stack, token.value, token.end, actionIndex);
					if (!tokenizer.extend) {
						main = token;
						if (actionIndex > startIndex) break;
					}
				}
			}
			while (this.actions.length > actionIndex) this.actions.pop();
			if (lookAhead) stack.setLookAhead(lookAhead);
			if (!main && stack.pos == this.stream.end) {
				main = new CachedToken();
				main.value = stack.p.parser.eofTerm;
				main.start = main.end = stack.pos;
				actionIndex = this.addActions(stack, main.value, main.end, actionIndex);
			}
			this.mainToken = main;
			return this.actions;
		}
		getMainToken(stack) {
			if (this.mainToken) return this.mainToken;
			let main = new CachedToken(), { pos, p } = stack;
			main.start = pos;
			main.end = Math.min(pos + 1, p.stream.end);
			main.value = pos == p.stream.end ? p.parser.eofTerm : 0;
			return main;
		}
		updateCachedToken(token, tokenizer, stack) {
			let start = this.stream.clipPos(stack.pos);
			tokenizer.token(this.stream.reset(start, token), stack);
			if (token.value > -1) {
				let { parser } = stack.p;
				for (let i = 0; i < parser.specialized.length; i++) if (parser.specialized[i] == token.value) {
					let result = parser.specializers[i](this.stream.read(token.start, token.end), stack);
					if (result >= 0 && stack.p.parser.dialect.allows(result >> 1)) {
						if ((result & 1) == 0) token.value = result >> 1;
						else token.extended = result >> 1;
						break;
					}
				}
			} else {
				token.value = 0;
				token.end = this.stream.clipPos(start + 1);
			}
		}
		putAction(action, token, end, index) {
			for (let i = 0; i < index; i += 3) if (this.actions[i] == action) return index;
			this.actions[index++] = action;
			this.actions[index++] = token;
			this.actions[index++] = end;
			return index;
		}
		addActions(stack, token, end, index) {
			let { state } = stack, { parser } = stack.p, { data } = parser;
			for (let set = 0; set < 2; set++) for (let i = parser.stateSlot(state, set ? 2 : 1);; i += 3) {
				if (data[i] == 65535) {
					if (data[i + 1] == 1) i = pair(data, i + 2);
					else {
						if (index == 0 && data[i + 1] == 2) index = this.putAction(pair(data, i + 2), token, end, index);
						break;
					}
				}
				if (data[i] == token) index = this.putAction(pair(data, i + 1), token, end, index);
			}
			return index;
		}
	};
	var Parse = class {
		constructor(parser, input, fragments, ranges) {
			this.parser = parser;
			this.input = input;
			this.ranges = ranges;
			this.recovering = 0;
			this.nextStackID = 9812;
			this.minStackPos = 0;
			this.reused = [];
			this.stoppedAt = null;
			this.lastBigReductionStart = -1;
			this.lastBigReductionSize = 0;
			this.bigReductionCount = 0;
			this.stream = new InputStream(input, ranges);
			this.tokens = new TokenCache(parser, this.stream);
			this.topTerm = parser.top[1];
			let { from } = ranges[0];
			this.stacks = [Stack.start(this, parser.top[0], from)];
			this.fragments = fragments.length && this.stream.end - from > parser.bufferLength * 4 ? new FragmentCursor(fragments, parser.minRepeatTerm) : null;
		}
		get parsedPos() {
			return this.minStackPos;
		}
		advance() {
			let stacks = this.stacks, pos = this.minStackPos;
			let newStacks = this.stacks = [];
			let stopped, stoppedTokens;
			if (this.bigReductionCount > 300 && stacks.length == 1) {
				let [s] = stacks;
				while (s.forceReduce() && s.stack.length && s.stack[s.stack.length - 2] >= this.lastBigReductionStart);
				this.bigReductionCount = this.lastBigReductionSize = 0;
			}
			for (let i = 0; i < stacks.length; i++) {
				let stack = stacks[i];
				for (;;) {
					this.tokens.mainToken = null;
					if (stack.pos > pos) newStacks.push(stack);
					else if (this.advanceStack(stack, newStacks, stacks)) continue;
					else {
						if (!stopped) {
							stopped = [];
							stoppedTokens = [];
						}
						stopped.push(stack);
						let tok = this.tokens.getMainToken(stack);
						stoppedTokens.push(tok.value, tok.end);
					}
					break;
				}
			}
			if (!newStacks.length) {
				let finished = stopped && findFinished(stopped);
				if (finished) {
					if (verbose) console.log("Finish with " + this.stackID(finished));
					return this.stackToTree(finished);
				}
				if (this.parser.strict) {
					if (verbose && stopped) console.log("Stuck with token " + (this.tokens.mainToken ? this.parser.getName(this.tokens.mainToken.value) : "none"));
					throw new SyntaxError("No parse at " + pos);
				}
				if (!this.recovering) this.recovering = 5;
			}
			if (this.recovering && stopped) {
				let finished = this.stoppedAt != null && stopped[0].pos > this.stoppedAt ? stopped[0] : this.runRecovery(stopped, stoppedTokens, newStacks);
				if (finished) {
					if (verbose) console.log("Force-finish " + this.stackID(finished));
					return this.stackToTree(finished.forceAll());
				}
			}
			if (this.recovering) {
				let maxRemaining = this.recovering == 1 ? 1 : this.recovering * 3;
				if (newStacks.length > maxRemaining) {
					newStacks.sort((a, b) => b.score - a.score);
					while (newStacks.length > maxRemaining) newStacks.pop();
				}
				if (newStacks.some((s) => s.reducePos > pos)) this.recovering--;
			} else if (newStacks.length > 1) {
				outer: for (let i = 0; i < newStacks.length - 1; i++) {
					let stack = newStacks[i];
					for (let j = i + 1; j < newStacks.length; j++) {
						let other = newStacks[j];
						if (stack.sameState(other) || stack.buffer.length > 500 && other.buffer.length > 500) {
							if ((stack.score - other.score || stack.buffer.length - other.buffer.length) > 0) newStacks.splice(j--, 1);
							else {
								newStacks.splice(i--, 1);
								continue outer;
							}
						}
					}
				}
				if (newStacks.length > 12) {
					newStacks.sort((a, b) => b.score - a.score);
					newStacks.splice(12, newStacks.length - 12);
				}
			}
			this.minStackPos = newStacks[0].pos;
			for (let i = 1; i < newStacks.length; i++) if (newStacks[i].pos < this.minStackPos) this.minStackPos = newStacks[i].pos;
			return null;
		}
		stopAt(pos) {
			if (this.stoppedAt != null && this.stoppedAt < pos) throw new RangeError("Can't move stoppedAt forward");
			this.stoppedAt = pos;
		}
		tryReuse(stack, start, tree, repeatOnly) {
			if (!tree) return null;
			let strictCx = stack.curContext && stack.curContext.tracker.strict, cxHash = strictCx ? stack.curContext.hash : 0;
			for (; tree;) {
				let match = this.parser.nodeSet.types[tree.type.id] != tree.type ? -1 : this.parser.getGoto(stack.state, tree.type.id);
				if (match > -1 && tree.length && (!strictCx || (tree.prop(NodeProp.contextHash) || 0) == cxHash)) {
					stack.useNode(tree, match, start);
					return tree;
				}
				if (tree.children.length == 0 || tree.positions[0] > 0) break;
				let inner = tree.children[0];
				if (inner instanceof Tree && (!repeatOnly || inner.type.id >= this.parser.minRepeatTerm)) tree = inner;
				else break;
			}
			return null;
		}
		advanceStack(stack, stacks, split) {
			let start = stack.pos, { parser } = this;
			let base = verbose ? this.stackID(stack) + " -> " : "";
			if (this.stoppedAt != null && start > this.stoppedAt) return stack.forceReduce() ? stack : null;
			if (this.fragments) {
				let reused = stack.reducePos < start && stack.buffer.length && stack.buffer[stack.buffer.length - 2] <= stack.reducePos && this.fragments.lastRepeatPos == stack.reducePos && this.tryReuse(stack, stack.reducePos, this.fragments.lastRepeat, true) || this.tryReuse(stack, start, this.fragments.nodeAt(start), false);
				if (reused) {
					if (verbose) console.log(base + this.stackID(stack) + ` (via reuse of ${parser.getName(reused.type.id)})`);
					return true;
				}
			}
			let defaultReduce = parser.stateSlot(stack.state, 4);
			if (defaultReduce > 0) {
				stack.reduce(defaultReduce);
				if (verbose) console.log(base + this.stackID(stack) + ` (via always-reduce ${parser.getName(defaultReduce & 65535)})`);
				return true;
			}
			if (stack.stack.length >= 8400) while (stack.stack.length > 6e3 && stack.forceReduce());
			let actions = this.tokens.getActions(stack);
			for (let i = 0; i < actions.length;) {
				let action = actions[i++], term = actions[i++], end = actions[i++];
				let last = i == actions.length || !split;
				let localStack = last ? stack : stack.split();
				let main = this.tokens.mainToken;
				localStack.apply(action, term, main ? main.start : localStack.pos, end);
				if (verbose) console.log(base + this.stackID(localStack) + ` (via ${(action & 65536) == 0 ? "shift" : `reduce of ${parser.getName(action & 65535)}`} for ${parser.getName(term)} @ ${start}${localStack == stack ? "" : ", split"})`);
				if (last) return true;
				else if (localStack.pos > start) stacks.push(localStack);
				else split.push(localStack);
			}
			return false;
		}
		advanceFully(stack, newStacks) {
			let pos = stack.pos;
			for (;;) {
				if (!this.advanceStack(stack, null, null)) return false;
				if (stack.pos > pos) {
					pushStackDedup(stack, newStacks);
					return true;
				}
			}
		}
		runRecovery(stacks, tokens, newStacks) {
			let finished = null, restarted = false;
			for (let i = 0; i < stacks.length; i++) {
				let stack = stacks[i], token = tokens[i << 1], tokenEnd = tokens[(i << 1) + 1];
				let base = verbose ? this.stackID(stack) + " -> " : "";
				if (stack.deadEnd) {
					if (restarted) continue;
					restarted = true;
					stack.restart();
					if (verbose) console.log(base + this.stackID(stack) + " (restarted)");
					if (this.advanceFully(stack, newStacks)) continue;
				}
				let force = stack.split(), forceBase = base;
				for (let j = 0; j < 10 && force.forceReduce(); j++) {
					if (verbose) console.log(forceBase + this.stackID(force) + " (via force-reduce)");
					if (this.advanceFully(force, newStacks)) break;
					if (verbose) forceBase = this.stackID(force) + " -> ";
				}
				for (let insert of stack.recoverByInsert(token)) {
					if (verbose) console.log(base + this.stackID(insert) + " (via recover-insert)");
					this.advanceFully(insert, newStacks);
				}
				if (this.stream.end > stack.pos) {
					if (tokenEnd == stack.pos) {
						tokenEnd++;
						token = 0;
					}
					stack.recoverByDelete(token, tokenEnd);
					if (verbose) console.log(base + this.stackID(stack) + ` (via recover-delete ${this.parser.getName(token)})`);
					pushStackDedup(stack, newStacks);
				} else if (!finished || finished.score < force.score) finished = force;
			}
			return finished;
		}
		stackToTree(stack) {
			stack.close();
			return Tree.build({
				buffer: StackBufferCursor.create(stack),
				nodeSet: this.parser.nodeSet,
				topID: this.topTerm,
				maxBufferLength: this.parser.bufferLength,
				reused: this.reused,
				start: this.ranges[0].from,
				length: stack.pos - this.ranges[0].from,
				minRepeatType: this.parser.minRepeatTerm
			});
		}
		stackID(stack) {
			let id = (stackIDs || (stackIDs = /* @__PURE__ */ new WeakMap())).get(stack);
			if (!id) stackIDs.set(stack, id = String.fromCodePoint(this.nextStackID++));
			return id + stack;
		}
	};
	function pushStackDedup(stack, newStacks) {
		for (let i = 0; i < newStacks.length; i++) {
			let other = newStacks[i];
			if (other.pos == stack.pos && other.sameState(stack)) {
				if (newStacks[i].score < stack.score) newStacks[i] = stack;
				return;
			}
		}
		newStacks.push(stack);
	}
	var Dialect = class {
		constructor(source, flags, disabled) {
			this.source = source;
			this.flags = flags;
			this.disabled = disabled;
		}
		allows(term) {
			return !this.disabled || this.disabled[term] == 0;
		}
	};
	const id = (x) => x;
	function wrapContextOp(op) {
		if (!op) return id;
		if (op.length < 3) return op;
		return (context, arg, stack, input, pos) => op(context, arg, stack, input.reset(pos));
	}
	/**
	Context trackers are used to track stateful context (such as
	indentation in the Python grammar, or parent elements in the XML
	grammar) needed by external tokenizers. You declare them in a
	grammar file as `@context exportName from "module"`.
	
	Context values should be immutable, and can be updated (replaced)
	on shift or reduce actions.
	
	The export used in a `@context` declaration should be of this
	type.
	*/
	var ContextTracker = class {
		/**
		Define a context tracker.
		*/
		constructor(spec) {
			this.start = spec.start;
			this.shift = wrapContextOp(spec.shift);
			this.reduce = wrapContextOp(spec.reduce);
			this.reuse = wrapContextOp(spec.reuse);
			this.hash = spec.hash || (() => 0);
			this.strict = spec.strict !== false;
		}
	};
	/**
	Holds the parse tables for a given grammar, as generated by
	`lezer-generator`, and provides [methods](#common.Parser) to parse
	content with.
	*/
	var LRParser = class LRParser extends Parser {
		/**
		@internal
		*/
		constructor(spec) {
			super();
			/**
			@internal
			*/
			this.wrappers = [];
			if (spec.version != 14) throw new RangeError(`Parser version (${spec.version}) doesn't match runtime version (14)`);
			let nodeNames = spec.nodeNames.split(" ");
			this.minRepeatTerm = nodeNames.length;
			for (let i = 0; i < spec.repeatNodeCount; i++) nodeNames.push("");
			let topTerms = Object.keys(spec.topRules).map((r) => spec.topRules[r][1]);
			let nodeProps = [];
			for (let i = 0; i < nodeNames.length; i++) nodeProps.push([]);
			function setProp(nodeID, prop, value) {
				nodeProps[nodeID].push([prop, prop.deserialize(String(value))]);
			}
			if (spec.nodeProps) for (let propSpec of spec.nodeProps) {
				let prop = propSpec[0];
				if (typeof prop == "string") prop = NodeProp[prop];
				for (let i = 1; i < propSpec.length;) {
					let next = propSpec[i++];
					if (next >= 0) setProp(next, prop, propSpec[i++]);
					else {
						let value = propSpec[i + -next];
						for (let j = -next; j > 0; j--) setProp(propSpec[i++], prop, value);
						i++;
					}
				}
			}
			this.nodeSet = new NodeSet(nodeNames.map((name, i) => NodeType.define({
				name: i >= this.minRepeatTerm ? void 0 : name,
				id: i,
				props: nodeProps[i],
				top: topTerms.indexOf(i) > -1,
				error: i == 0,
				skipped: spec.skippedNodes && spec.skippedNodes.indexOf(i) > -1
			})));
			if (spec.propSources) this.nodeSet = this.nodeSet.extend(...spec.propSources);
			this.strict = false;
			this.bufferLength = DefaultBufferLength;
			let tokenArray = decodeArray(spec.tokenData);
			this.context = spec.context;
			this.specializerSpecs = spec.specialized || [];
			this.specialized = new Uint16Array(this.specializerSpecs.length);
			for (let i = 0; i < this.specializerSpecs.length; i++) this.specialized[i] = this.specializerSpecs[i].term;
			this.specializers = this.specializerSpecs.map(getSpecializer);
			this.states = decodeArray(spec.states, Uint32Array);
			this.data = decodeArray(spec.stateData);
			this.goto = decodeArray(spec.goto);
			this.maxTerm = spec.maxTerm;
			this.tokenizers = spec.tokenizers.map((value) => typeof value == "number" ? new TokenGroup(tokenArray, value) : value);
			this.topRules = spec.topRules;
			this.dialects = spec.dialects || {};
			this.dynamicPrecedences = spec.dynamicPrecedences || null;
			this.tokenPrecTable = spec.tokenPrec;
			this.termNames = spec.termNames || null;
			this.maxNode = this.nodeSet.types.length - 1;
			this.dialect = this.parseDialect();
			this.top = this.topRules[Object.keys(this.topRules)[0]];
		}
		createParse(input, fragments, ranges) {
			let parse = new Parse(this, input, fragments, ranges);
			for (let w of this.wrappers) parse = w(parse, input, fragments, ranges);
			return parse;
		}
		/**
		Get a goto table entry @internal
		*/
		getGoto(state, term, loose = false) {
			let table = this.goto;
			if (term >= table[0]) return -1;
			for (let pos = table[term + 1];;) {
				let groupTag = table[pos++], last = groupTag & 1;
				let target = table[pos++];
				if (last && loose) return target;
				for (let end = pos + (groupTag >> 1); pos < end; pos++) if (table[pos] == state) return target;
				if (last) return -1;
			}
		}
		/**
		Check if this state has an action for a given terminal @internal
		*/
		hasAction(state, terminal) {
			let data = this.data;
			for (let set = 0; set < 2; set++) for (let i = this.stateSlot(state, set ? 2 : 1), next;; i += 3) {
				if ((next = data[i]) == 65535) {
					if (data[i + 1] == 1) next = data[i = pair(data, i + 2)];
					else if (data[i + 1] == 2) return pair(data, i + 2);
					else break;
				}
				if (next == terminal || next == 0) return pair(data, i + 1);
			}
			return 0;
		}
		/**
		@internal
		*/
		stateSlot(state, slot) {
			return this.states[state * 6 + slot];
		}
		/**
		@internal
		*/
		stateFlag(state, flag) {
			return (this.stateSlot(state, 0) & flag) > 0;
		}
		/**
		@internal
		*/
		validAction(state, action) {
			return !!this.allActions(state, (a) => a == action ? true : null);
		}
		/**
		@internal
		*/
		allActions(state, action) {
			let deflt = this.stateSlot(state, 4);
			let result = deflt ? action(deflt) : void 0;
			for (let i = this.stateSlot(state, 1); result == null; i += 3) {
				if (this.data[i] == 65535) {
					if (this.data[i + 1] == 1) i = pair(this.data, i + 2);
					else break;
				}
				result = action(pair(this.data, i + 1));
			}
			return result;
		}
		/**
		Get the states that can follow this one through shift actions or
		goto jumps. @internal
		*/
		nextStates(state) {
			let result = [];
			for (let i = this.stateSlot(state, 1);; i += 3) {
				if (this.data[i] == 65535) {
					if (this.data[i + 1] == 1) i = pair(this.data, i + 2);
					else break;
				}
				if ((this.data[i + 2] & 1) == 0) {
					let value = this.data[i + 1];
					if (!result.some((v, i) => i & 1 && v == value)) result.push(this.data[i], value);
				}
			}
			return result;
		}
		/**
		Configure the parser. Returns a new parser instance that has the
		given settings modified. Settings not provided in `config` are
		kept from the original parser.
		*/
		configure(config) {
			let copy = Object.assign(Object.create(LRParser.prototype), this);
			if (config.props) copy.nodeSet = this.nodeSet.extend(...config.props);
			if (config.top) {
				let info = this.topRules[config.top];
				if (!info) throw new RangeError(`Invalid top rule name ${config.top}`);
				copy.top = info;
			}
			if (config.tokenizers) copy.tokenizers = this.tokenizers.map((t) => {
				let found = config.tokenizers.find((r) => r.from == t);
				return found ? found.to : t;
			});
			if (config.specializers) {
				copy.specializers = this.specializers.slice();
				copy.specializerSpecs = this.specializerSpecs.map((s, i) => {
					let found = config.specializers.find((r) => r.from == s.external);
					if (!found) return s;
					let spec = Object.assign(Object.assign({}, s), { external: found.to });
					copy.specializers[i] = getSpecializer(spec);
					return spec;
				});
			}
			if (config.contextTracker) copy.context = config.contextTracker;
			if (config.dialect) copy.dialect = this.parseDialect(config.dialect);
			if (config.strict != null) copy.strict = config.strict;
			if (config.wrap) copy.wrappers = copy.wrappers.concat(config.wrap);
			if (config.bufferLength != null) copy.bufferLength = config.bufferLength;
			return copy;
		}
		/**
		Tells you whether any [parse wrappers](#lr.ParserConfig.wrap)
		are registered for this parser.
		*/
		hasWrappers() {
			return this.wrappers.length > 0;
		}
		/**
		Returns the name associated with a given term. This will only
		work for all terms when the parser was generated with the
		`--names` option. By default, only the names of tagged terms are
		stored.
		*/
		getName(term) {
			return this.termNames ? this.termNames[term] : String(term <= this.maxNode && this.nodeSet.types[term].name || term);
		}
		/**
		The eof term id is always allocated directly after the node
		types. @internal
		*/
		get eofTerm() {
			return this.maxNode + 1;
		}
		/**
		The type of top node produced by the parser.
		*/
		get topNode() {
			return this.nodeSet.types[this.top[1]];
		}
		/**
		@internal
		*/
		dynamicPrecedence(term) {
			let prec = this.dynamicPrecedences;
			return prec == null ? 0 : prec[term] || 0;
		}
		/**
		@internal
		*/
		parseDialect(dialect) {
			let values = Object.keys(this.dialects), flags = values.map(() => false);
			if (dialect) for (let part of dialect.split(" ")) {
				let id = values.indexOf(part);
				if (id < 0) throw new Error(`Undefined dialect ${part} specified`);
				flags[id] = true;
			}
			let disabled = null;
			for (let i = 0; i < values.length; i++) if (!flags[i]) for (let j = this.dialects[values[i]], id; (id = this.data[j++]) != 65535;) (disabled || (disabled = new Uint8Array(this.maxTerm + 1)))[id] = 1;
			return new Dialect(dialect, flags, disabled);
		}
		/**
		Used by the output of the parser generator. Not available to
		user code. @hide
		*/
		static deserialize(spec) {
			return new LRParser(spec);
		}
	};
	function pair(data, off) {
		return data[off] | data[off + 1] << 16;
	}
	function findFinished(stacks) {
		let best = null;
		for (let stack of stacks) {
			let stopped = stack.p.stoppedAt;
			if ((stack.pos == stack.p.stream.end || stopped != null && stack.pos > stopped) && stack.p.parser.stateFlag(stack.state, 2) && (!best || best.score < stack.score)) best = stack;
		}
		return best;
	}
	function getSpecializer(spec) {
		if (spec.external) {
			let mask = spec.extend ? 1 : 0;
			return (value, stack) => spec.external(value, stack) << 1 | mask;
		}
		return spec.get;
	}
	// lezer/tokens.mjs
	const elementaryType = /^(bool|string|address|byte|var|u?int(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?|bytes([1-9]|[12][0-9]|3[0-2])?|u?fixed([0-9]+x[0-9]+)?)$/;
	function specializeElementary(name) {
		return elementaryType.test(name) ? 285 : -1;
	}
	// lezer/highlight.mjs
	const solidityHighlighting = styleTags({
		"pragma import using as from global layout at": tags.moduleKeyword,
		"contract interface library abstract struct enum event error modifier function constructor fallback receive type": tags.definitionKeyword,
		"if else for while do try catch return emit revert throw break continue unchecked assembly new delete is returns": tags.controlKeyword,
		"public private internal external": tags.modifier,
		"pure view payable constant immutable virtual override anonymous indexed transient": tags.modifier,
		"memory storage calldata": tags.modifier,
		"let switch case default leave mapping": tags.keyword,
		BooleanLiteral: tags.bool,
		Unit: tags.unit,
		Builtin: tags.standard(tags.variableName),
		ElementaryType: tags.typeName,
		"UserType PragmaName": tags.typeName,
		"TypeDefinition": tags.definition(tags.typeName),
		"FunctionDefinition": tags.definition(tags.function(tags.variableName)),
		"VariableDefinition": tags.definition(tags.variableName),
		"PropertyDefinition": tags.definition(tags.propertyName),
		VariableName: tags.variableName,
		"CallExpression/VariableName": tags.function(tags.variableName),
		"CallExpression/MemberExpression/PropertyName": tags.function(tags.propertyName),
		PropertyName: tags.propertyName,
		Number: tags.number,
		"String HexString UnicodeString": tags.string,
		PragmaValue: tags.special(tags.string),
		LineComment: tags.lineComment,
		BlockComment: tags.blockComment,
		DocComment: tags.docComment,
		"ArithOp BitOp": tags.operator,
		CompareOp: tags.compareOperator,
		LogicOp: tags.logicOperator,
		UpdateOp: tags.updateOperator,
		"( )": tags.paren,
		"[ ]": tags.squareBracket,
		"{ }": tags.brace,
		". ,": tags.separator,
		";": tags.separator
	});
	// lezer/parser.mjs
	const spec_identifier$1 = {
		__proto__: null,
		pragma: 14,
		import: 22,
		as: 26,
		from: 33,
		using: 46,
		for: 86,
		payable: 94,
		mapping: 100,
		wei: 113,
		gwei: 115,
		ether: 117,
		finney: 119,
		szabo: 121,
		seconds: 123,
		minutes: 125,
		hours: 127,
		days: 129,
		weeks: 131,
		years: 133,
		true: 142,
		false: 144,
		msg: 149,
		block: 151,
		tx: 153,
		abi: 155,
		this: 157,
		super: 159,
		type: 161,
		now: 163,
		sha3: 165,
		suicide: 167,
		memory: 174,
		storage: 176,
		calldata: 178,
		new: 186,
		delete: 212,
		function: 302,
		indexed: 308,
		public: 312,
		private: 314,
		internal: 316,
		external: 318,
		pure: 322,
		view: 324,
		constant: 326,
		returns: 330,
		global: 333,
		abstract: 336,
		contract: 338,
		interface: 340,
		library: 342,
		layout: 349,
		at: 351,
		is: 354,
		virtual: 364,
		override: 368,
		if: 376,
		else: 378,
		while: 388,
		do: 392,
		try: 396,
		catch: 400,
		return: 404,
		emit: 408,
		revert: 413,
		throw: 416,
		assembly: 420,
		let: 429,
		switch: 441,
		case: 445,
		default: 449,
		leave: 457,
		break: 458,
		continue: 460,
		unchecked: 468,
		constructor: 476,
		fallback: 480,
		receive: 482,
		modifier: 486,
		struct: 490,
		enum: 496,
		event: 500,
		anonymous: 502,
		error: 507,
		immutable: 512,
		transient: 515
	};
	const parser$1 = LRParser.deserialize({
		version: 14,
		states: "!;bQ`QPOOOOQO'#Cu'#CuO!dQPO'#CtOOQO'#DZ'#DZO$aQPO'#ImOOQO'#Im'#ImO%nQPO'#ImO&bQPO'#HuO&iQPO'#DYOOQO'#Ih'#IhOOQO'#Hx'#HxQ`QPOOO&zQPO'#CbO'PQPO'#CfO'[QPO'#D_O'aQPO'#FhO'iQPO'#CrO'qQPO'#HjO'qQPO'#HmO'dQPO'#HoO'dQPO'#HrO'qQPO'#HtO'qQPO'#FyO'vQPO'#FyO(RQPO'#HzO(WQPO,59`OOQO,59v,59vO,TQPO,5?XOOQO'#Cj'#CjOOQO'#JR'#JROOQO'#Ib'#IbO%sQPO,5>aO,[QPO,5>aOOQO'#Fm'#FmO,dQPO'#GZOOQO'#Ic'#IcO-kQPO,5>aOOQO-E;v-E;vOOQO'#Cd'#CdO-yQQO,58|O.RQPO,59QO.ZQPO,59QO.`QPO,59QO.hQPO,59yO.vQPO'#FjOOQO'#GX'#GXO0SQPO,5<SO0gQPO,5<rO0lQPO,59^O0qQPO,59^OOQO'#GO'#GOO0yQPO,5>UO1OQPO,5>XO0gQPO,5>ZO0gQPO,5>^O1TQPO,5>`O1YQPO,5<eO'qQPO,5<eOOQO'#Cw'#CwOOQO,5>f,5>fOOQO-E;x-E;xOOQO'#Co'#CoOOQO'#Io'#IoO1eQPO'#DqOOQO'#Dt'#DtO7QQPO'#ESO7XQPO'#EZO9xQPO1G4sOOQO'#Ef'#EfO*TQPO'#EeO>yQPO'#InOOQO'#In'#InOOQO1G4s1G4sOOQO'#Dw'#DwO*TQPO'#E[O@cQPO'#FgOOQO-E<`-E<`O@hQPO1G3{OOQO1G3{1G3{O*TQPO1G3{O@pQPO,5<uOOQO-E<a-E<aOOQO1G.h1G.hO@xQPO1G.hOOQO1G.l1G.lO&]QPO1G.lO&]QPO1G.lO@}QPO'#CnOAYQPO'#IjOAbQPO1G.lOAgQSO'#CtOAuQSO'#ImOBTQSO1G/eOOQO'#DY'#DYO0gQPO'#FhOBqQPO'#FkOCOQPO'#ItOCWQPO,5<UOOQO'#Iu'#IuOC]QPO'#ISOEtQPO1G1nOFkQPO'#G]OOQO'#Ix'#IxOOQO'#IV'#IVOGlQPO1G2^OHdQPO'#G^OOQO'#Fr'#FrO0gQPO'#FvOOQO1G1n1G1nOOQO1G2^1G2^OIgQPO1G2^OInQPO1G.xOJPQPO'#CxOJ[QPO'#IkOJdQPO1G.xOJiQPO1G3pOJzQPO1G3sOKSQPO1G3uOK[QPO1G3xOIqQPO1G3zOL_QPO'#GVOLfQPO'#GPOLkQPO'#GSOOQO1G2P1G2POLsQPO1G2POLxQPO1G2PO1YQPO1G2POOQO'#H|'#H|OMQQPO,5:]O!$mQPO,5:nO!%TQPO,5:oO!%YQPO'#IqO!%gQPO,5:uO(RQPO,5:xO!%lQPO,5:yO!%vQPO'#EbO(RQPO'#EdOOQO,5:{,5:{O!&QQPO,5:{OOQO,5;V,5;VOOQO'#Em'#EmOOQO'#Eo'#EoOOQO'#Ep'#EpOOQO'#Eq'#EqOOQO'#Er'#ErOOQO'#Es'#EsOOQO'#Et'#EtOOQO'#Ev'#EvOOQO'#Ex'#ExOOQO'#Ez'#EzOOQO'#E{'#E{OOQO'#E|'#E|OOQO'#E}'#E}OOQO'#FO'#FOOOQO'#FP'#FPOOQO'#FR'#FRO*TQPO,5;WO*TQPO,5;WO*TQPO,5;WO*TQPO,5;WO*TQPO,5;WO*TQPO,5;WO*TQPO,5;WO*TQPO,5;WO*TQPO,5;WO*TQPO,5;WOOQO'#FU'#FUO*TQPO,5;oOOQO'#FY'#FYOOQO'#F['#F[O*TQPO,5;sOOQO7+*_7+*_O!,OQPO,5;POOQO,5:P,5:PO!1^QPO,5:vOOQO,5<R,5<ROOQO7+)g7+)gO*TQPO7+)gO!6lQPO7+)gO!6sQPO'#IyO!6{QPO1G2aOOQO7+$S7+$SO!7QQPO7+$WO!7VQPO7+$WO&]QPO,59YO,OQPO'#HyO!7[QPO,5?UO!7dQSO,59`OIqQPO7+%PO!7rQSO7+%PO!8lQSO,5<SOOQO'#IQ'#IQO!8sQPO,5<VOOQO,5<V,5<VOOQO'#EU'#EUOIqQPO'#IRO!8}QPO,5?`OOQO1G1p1G1pO!9VQPO,5<SOOQO'#IS'#ISOOQO-E<Q-E<QOOQO7+'Y7+'YOOQO,5<w,5<wOOQO-E<T-E<TOOQO7+'x7+'xO!9sQPO'#GdOOQO'#Iz'#IzOOQO'#IX'#IXO!:ZQPO,5<xOOQO,5<x,5<xO!;^QPO'#G_O!;cQPO'#GbO!;hQPO'#GeO!;mQPO'#GgO*TQPO'#GiO!<mQPO'#GmO*TQPO'#GoO!<tQPO'#GqO!<{QPO'#GsO!=QQPO'#GuO!=]QPO'#H_O!=bQPO'#HaO!=gQPO'#HbOOQO,5<b,5<bO!=lQPO7+'xO!=sQPO7+'xO!={QPO7+$dO!>WQPO7+$dO!>`QPO,59dO!_QPO'#H{O!?aQPO,5?VO!?iQPO7+$dO!?nQPO'#I`O!?vQPO7+)[OOQO7+)[7+)[OOQO'#Hl'#HlO!@XQPO'#JQO!@aQPO7+)_OOQO7+)a7+)aO!@fQPO7+)aOOQO7+)d7+)dO!@kQPO7+)fOOQO'#Iw'#IwOOQO'#IU'#IUO!@sQPO,5<qOOQO,5<q,5<qO0gQPO'#HcO0gQPO'#HeO'dQPO'#HhO*TQPO,5<kO!@zQPO'#GUO!AVQPO'#IvOOQO,5<n,5<nOOQO7+'k7+'kOLsQPO7+'kOLxQPO7+'kOOQO-E;z-E;zOOQO1G0Y1G0YOOQO,5?[,5?[O&]QPO,5?[O!A_QPO'#H}O!AiQPO1G0ZO*TQPO'#IOO!AqQPO,5?]OOQO1G0a1G0aOOQO1G0d1G0dO!A|QPO1G0eOOQO1G0e1G0eO!BWQPO1G0eO!B_QPO,5:|O!BdQPO,5:|O!BlQPO'#EcO!BqQPO'#IsO!ByQPO,5;OOOQO1G0g1G0gO!COQPO1G0rO!H^QPO1G0rO!MlQPO1G0rO#$zQPO1G0rO#*YQPO1G0rO#/hQPO1G0rO#4vQPO1G0rO#:UQPO1G0rO#?dQPO1G0rO#DrQPO1G0rO#JQQPO1G1ZO#JXQPO1G1_O$ gQPO<<MROOQO<<MR<<MRO!_QPO'#IWO$ nQPO,5?eOOQO7+'{7+'{OOQO<<Gr<<GrO$ vQPO<<GrOOQO1G.t1G.tOOQO,5>e,5>eOOQO-E;w-E;wO$ {QPO<<HkOIqQPO<<HkO$!WQSO1G1nOOQO-E<O-E<OOOQO1G1q1G1qOOQO,5>m,5>mOOQO-E<P-E<PO$!_QPO,5<}O&]QPO,5<}OOQO,5=O,5=OO$!gQPO,5<}OOQO-E<V-E<VOOQO1G2d1G2dO*TQPO,5<yO$!uQPO,5<|O*TQPO,5=PO$!|QPO,5=RO$#RQPO,5=TO$%aQPO,5=XOOQO,5=X,5=XO$%hQPO,5=ZO$%oQPO,5=]OOQO,5=],5=]OOQO,5=_,5=_O$%vQPO'#GwO$&OQPO'#GxOOQO,5=a,5=aO$&uQPO,5=aO!=TQPO,5=aOOQO,5=y,5=yOOQO,5={,5={OOQO,5=|,5=|OOQO<<Kd<<KdO$&zQPO<<KdOOQO<<HO<<HOO$'SQPO<<HOOOQO'#Il'#IlOOQO1G/O1G/OOOQO,5>g,5>gOOQO-E;y-E;yO$'XQPO<<HOO$'jQPO,5>zOOQO-E<^-E<^OOQO<<Lv<<LvO!?qQPO'#IaO$'oQPO,5?lOOQO<<Ly<<LyOOQO<<L{<<L{OOQO<<MQ<<MQOOQO-E<S-E<SOOQO1G2]1G2]OGlQPO,5=}O$'wQPO,5>PO$(OQPO,5>SO$(aQPO1G2VOOQO,5<p,5<pO!_QPO'#ITO$(kQPO,5?bOOQO<<KV<<KVOLsQPO<<KVOOQO1G4v1G4vO$(sQPO'#IpOOQO,5>i,5>iOOQO-E;{-E;{OOQO7+%u7+%uO$)ZQPO,5>jOOQO-E;|-E;|OOQO7+&P7+&PO$)kQPO7+&PO$)rQPO7+&POOQO1G0h1G0hO$)yQPO'#IrO$*RQPO1G0hO*TQPO,5:}O(RQPO'#IPO$*WQPO,5?_OOQO1G0j1G0jOOQO'#FW'#FWO*TQPO7+&uOOQOANBmANBmOOQO,5>r,5>rOOQO-E<U-E<UO$*`QPOAN=^OOQOAN>VAN>VO$*eQPOAN>VO$*jQPOAN>VOOQO1G2i1G2iO*TQPO1G2iO$*uQPO1G2iO&]QPO1G2iO$*}QPO1G2eO$+UQPO1G2hO$+]QPO1G2kO$+dQPO1G2mO$.bQPO'#G^O$.lQPO1G2oO0gQPO1G2oOOQO1G2s1G2sOOQO1G2u1G2uOOQO1G2w1G2wO$.qQPO'#I{O$.yQPO,5=cO$/OQPO'#JOO$1gQPO'#InO$1nQPO'#G|OOQO'#I|'#I|OOQO'#I['#I[O$1sQPO,5=dOOQO,5=d,5=dO&]QPO'#GyO*TQPO'#G}O$&uQPO'#HOO*TQPO'#HPO'dQPO'#HVOOQO'#HX'#HXO@cQPO'#H]OOQO1G2{1G2{O$&uQPO1G2{OOQOANAOANAOOOQOAN=jAN=jO$2jQPOAN=jO$2uQPOAN=jOOQO1G4f1G4fOOQO,5>{,5>{OOQO-E<_-E<_OGlQPO1G3iOOQO1G3i1G3iO$2}QPO1G3kOOQO1G3k1G3kO$3UQPO1G3kOOQO'#I_'#I_O$3^QPO1G3nOOQO1G3n1G3nO$3^QPO1G3nOOQO,5>o,5>oOOQO-E<R-E<ROOQOAN@qAN@qO$3lQPO<<IkOOQO<<Ik<<IkO$3sQPO,5?^O$3{QPO7+&SO$4QQPO1G0iOOQO,5>k,5>kOOQO-E;}-E;}O$4[QPO<<JaOOQOG22xG22xOOQOG23qG23qO$9jQPOG23qO$9oQPO7+(TOOQO7+(T7+(TO*TQPO7+(TO$9vQPO7+(TO$:OQPO7+(PO$:VQPO7+(SO$:^QPO7+(SO$:OQPO7+(VO*TQPO7+(XO$=WQPO'#CoOOQO'#IY'#IYO$=hQPO7+(ZO$@mQPO'#GkO!=]QPO7+(ZO$@xQPO'#IZO$@}QPO,5?gOOQO1G2}1G2}O$AVQPO,5?jOOQO,5=x,5=xO*TQPO,5=hOOQO-E<Y-E<YOOQO1G3O1G3OO$A_QPO'#I}O$DWQPO,5=eO$F|QPO,5=iO*TQPO,5=jO$IXQPO,5=kO$IcQPO,5=qOOQO,5=w,5=wOOQO7+(g7+(gOOQOG23UG23UO$IhQPOG23UOOQO7+)T7+)TOOQO7+)V7+)VO$ImQPO7+)VOOQO-E<]-E<]OOQO7+)Y7+)YO$IuQPO7+)YOOQOAN?VAN?VOOQO<<In<<InOOQOLD)]LD)]OOQO<<Ko<<KoO$JTQPO<<KoO*TQPO<<KoO$J[QPO<<KkO$M^QPO<<KnO$MeQPO<<KnO$:OQPO<<KnOOQO<<Kq<<KqO$MlQPO<<KsOOQO-E<W-E<WOOQO,5=V,5=VO!=]QPO,5=VO0gQPO,5=VO$.lQPO<<KuOOQO,5>u,5>uOOQO-E<X-E<XO$MsQPO1G3SO&]QPO'#I]O%!UQPO,5?iO*TQPO1G3PO%&zQPO'#GxOOQO1G3T1G3TO$F|QPO1G3UOOQO'#I^'#I^O%'tQPO1G3VO*TQPO'#HRO$&uQPO'#HTOOQO1G3V1G3VO%*mQPO1G3]OOQOLD(pLD(pOOQO<<Lq<<LqOOQO<<Lt<<LtOOQOANAZANAZO%*uQPOANAZO$:OQPOANAVO%*|QPOANAYO$:OQPOANAYOOQOANAYANAYO%+TQPOANA_OOQO1G2q1G2qO!=]QPO1G2qO%+YQPOANAaOOQO,5>w,5>wOOQO-E<Z-E<ZO%._QPO7+(kO$&uQPO7+(pOOQO-E<[-E<[OOQO7+(q7+(qO$F|QPO,5=mOOQO,5=o,5=oO%0pQPO'#JPO%0xQPO7+(wOOQOG26uG26uOOQOG26qG26qO$:OQPOG26tOOQOG26tG26tOOQOG26yG26yOOQO7+(]7+(]OOQO<<L[<<L[OOQO1G3X1G3XO%0}QPO,5?kO%1VQSO<<LcOOQOLD,`LD,`OOQOANA}ANA}O&]QPOANA}O$&uQPOG27iOOQOLD-TLD-TO0gQPO'#FhO%1_QPO'#Co",
		stateData: "%3{~O'ZOSPOSQOSROS~OV[OZ]Og`O!S^O!reO$]_O$ngO$ofO$pfO$qfO&_aO&bbO&dcO&gdO'XRO']PO~OjhO!VhX$bhX$chX$dhX$ehX$ihX%OhX&jhX&khX']hX{hXdhX!QhX!yhX!zhX!{hX$`hXahX!PhX!ThX$ghX$hhX$|hX]hXehXThX$khX$lhX~O!PjO!V'aX$b'aX$c'aX$d'aX$e'aX$i'aX%O'aX&j'aX&k'aX']'aXd'aX!Q'aX!y'aX!z'aX!{'aX$`'aXT'aX$l'aX~O!VkO~O$bqO$cqO$dqO$eqO$imO%OrO&jmO&kmO']lO~O!V|X~P%sO%OrO&jsO&ksO']lO!V|X~O']vO~O[xO_yOazO~O!T{O~O!T|O']}O~Oa!RO']PO~O']!SO~O$o!ZO$p!ZO$q!ZO~O']![O~OjhO!Vha$bha$cha$dha$eha$iha%Oha&jha&kha']ha{hadha!Qha!yha!zha!{ha$`haaha!Pha!Tha$gha$hha$|ha]haehaTha$kha$lha~O[!`Om!gOn!gOt!gO!P!mO!S^O!T!cO!V!dO!W!hO!f!`O!g!`O!i!bO!j!bO!l!kO!m!kO!n!kO!o!kO!p!kO!q!kO!r!kO!s!kO!t!kO!u!kO#P!lO#Z!fO#[!gO#]!gO#^!gO'XRO']!_O~O!|!jO~P*TOT!pO#}!qO~O!T!rO$b$}X$c$}X$d$}X$e$}X$i$}X%O$}X&j$}X&k$}X']$}Xa$}X!P$}X$g$}X$h$}X$|$}XT$}X$k$}X~O%OrO&jsO&ksO']lO~OT!tOX!uO~OT!vO]!wO~O]!xO~O']!_Oe'^P~O!S^O$]#QO'XRO']PO~O!S^O$]-PO'XRO']PO!Q'hP~Oa#]O!P#^O$bqO$cqO$dqO$eqO$g#^O$h#^O$i#^O$k#_O$|#YO%OrO']PO~O!V$[a%O$[a&j$[a&k$[a']$[a~P/XO!T|O~O{#cO~O']POe'_P~Oa#gO~Oa#hO~O$w#kO~Oa#lO$t#mO$w#nO~O[!`O!f!`O!g!`O_!eXa!eXj!eXm!eXn!eXo!eXp!eXq!eXr!eXs!eXu!eXv!eXw!eXx!eXy!eXz!eX!T!eX!V!eX!|!eX#[!eX#]!eX#b!eX#i!eX#k!eX#m!eX#t!eX#v!eX#y!eX#}!eX$P!eX$Q!eX$R!eX$S!eX$T!eX$U!eX$V!eX$W!eX$X!eX$Y!eXd!eX!Q!eX!y!eX!z!eX!{!eX']!eXT!eX!P!eX#S!eX$k!eX$w!eXe!eXt!eX{!eX!S!eX!W!eX!i!eX!j!eX!l!eX!m!eX!n!eX!o!eX!p!eX!q!eX!r!eX!s!eX!t!eX!u!eX#P!eX#Z!eX#^!eX$]!eX%S!eX%b!eX%n!eX%o!eX%t!eX%|!eX%}!eX&O!eX'X!eX%v!eX%x!eX~Od'dP~P*TO!|'eP~P*TO_$ROa#|Oj#yOm$UOn$VOo$SOp$TOq$ZOr$]Os$[Ou$_Ov$_Ow$^Ox$^Oy$^Oz$^O!T#{O!V#zO#[$PO#]$PO#b$QO#i$WO#k$XO#m$YO#t$`O#v$aO#y$lO#}$nO$P$oO$Q$oO$R$oO$S$oO$T$oO$U$oO$V$oO$W$oO$X$oO$Y$oO~O!|$qO~P7`O_'bXa'bXj'bXm'bXn'bXo'bXp'bXq'bXr'bXs'bXu'bXv'bXw'bXx'bXy'bXz'bX!T'bX!V'bX#['bX#]'bX#b'bX#i'bX#k'bX#m'bX#t'bX#v'bX#y'bX#}'bX$P'bX$Q'bX$R'bX$S'bX$T'bX$U'bX$V'bX$W'bX$X'bX$Y'bXd'bX']'bX!P'bX['bXe'bXt'bX{'bX!S'bX!W'bX!f'bX!g'bX!i'bX!j'bX!l'bX!m'bX!n'bX!o'bX!p'bX!q'bX!r'bX!s'bX!t'bX!u'bX#P'bX#Z'bX#^'bX$]'bX%S'bX%b'bX%n'bX%o'bX%t'bX%|'bX%}'bX&O'bX'X'bX~O!Y$sO!Z$sO![$sO!]$sO!^$sO!_$sO!`$sO!a$sO!b$sO!c$sO!d$sO!|'bX!Q'bX!y'bX!z'bX!{'bXT'bX#S'bX$k'bX$w'bX%v'bX%x'bX~P:PO!T#{O~OT$vO#}$wO~O']PO!Q'mP~OT${O~O]%OOdbXebX~Od%POe'^X~Oe$}O~OjhO!UhX!VhX']hX~O!PjO!U'aX!V'aX']'aX~O!U%SO!VkO']lO~O!y%YO!z%YO!{%YO$`%VO']lO~O!VkOd$_X!Q$_X~PB`Od%ZO!Q'hX~O!Q%]O~Oa'lX!P&vX!P'lX!V&vX$b&vX$b'lX$c&vX$c'lX$d&vX$d'lX$e&vX$e'lX$g&vX$g'lX$h&vX$h'lX$i&vX$i'lX$k&vX$|'lX%O&vX%O'lX&j&vX&k&vX']&vX']'lX~O!P#^O$bqO$cqO$dqO$eqO$g#^O$h#^O$i#^O$k#_O!V$[i']$[i~O%O$[i&j$[i&k$[id$[i!Q$[i!y$[i!z$[i!{$[i$`$[iT$[i$l$[i~PEPO!T#{Oa%PX!P%PX$b%PX$c%PX$d%PX$e%PX$g%PX$h%PX$i%PX$|%PX%O%PX']%PXT%PX$k%PX~Oa#]O!P#^O$bqO$cqO$dqO$eqO$g#^O$h#^O$i#^O$|#YO%OrO']PO~Oa#]Oe%iO{%kO%S%jO%Y%lO%[%mO%^%nO%b%oO%d%pO%f%qO%h%rO%j%sO%}%uO&O%vO&S%tO~P*TOT%dO~P/XO_%{O!S^O$]-PO'XRO']PO~O]%|OdlXelX~Od%}Oe'_X~Oe&PO~Oe&SO!S^O$]-PO'XRO']PO~O']&TOe'tP~OT&WO&e&XO~OT&YO~Og`O!S^O!reO$]_O&W&`O&Y&aO&Z&aO&]&bO&_aO&bbO&dcO&gdO'XRO']PO~Oe&_O~PKaO$u&cO~O']POa'jP~Oa#lO~Oa#lO$w#nO~O[!`O!f!`O!g!`O_!eaa!eaj!eam!ean!eao!eap!eaq!ear!eas!eau!eav!eaw!eax!eay!eaz!ea!T!ea!V!ea!|!ea#[!ea#]!ea#b!ea#i!ea#k!ea#m!ea#t!ea#v!ea#y!ea#}!ea$P!ea$Q!ea$R!ea$S!ea$T!ea$U!ea$V!ea$W!ea$X!ea$Y!ead!ea!Q!ea!y!ea!z!ea!{!ea']!eaT!ea!P!ea#S!ea$k!ea$w!eae!eat!ea{!ea!S!ea!W!ea!i!ea!j!ea!l!ea!m!ea!n!ea!o!ea!p!ea!q!ea!r!ea!s!ea!t!ea!u!ea#P!ea#Z!ea#^!ea$]!ea%S!ea%b!ea%n!ea%o!ea%t!ea%|!ea%}!ea&O!ea'X!ea%v!ea%x!ea~O!Q&kO!y%YO!z%YO!{%YO']lOd'dX~P7`Od&nO~Od&pO!|'eX!Q'eX~P7`O!|&rO~O!|&uO#S&vO~P*TOa&xO!Q'eP~P*TO!T#{O_#Taa#Taj#Tam#Tan#Tao#Tap#Taq#Tar#Tas#Tau#Tav#Taw#Tax#Tay#Taz#Ta!V#Ta!|#Ta#[#Ta#]#Ta#b#Ta#i#Ta#k#Ta#m#Ta#t#Ta#v#Ta#y#Ta#}#Ta$P#Ta$Q#Ta$R#Ta$S#Ta$T#Ta$U#Ta$V#Ta$W#Ta$X#Ta$Y#Tad#Ta!Q#Ta!y#Ta!z#Ta!{#Ta']#TaT#Ta!P#Ta#S#Ta$k#Ta$w#Ta[#Tae#Tat#Ta{#Ta!S#Ta!W#Ta!f#Ta!g#Ta!i#Ta!j#Ta!l#Ta!m#Ta!n#Ta!o#Ta!p#Ta!q#Ta!r#Ta!s#Ta!t#Ta!u#Ta#P#Ta#Z#Ta#^#Ta$]#Ta%S#Ta%b#Ta%n#Ta%o#Ta%t#Ta%|#Ta%}#Ta&O#Ta'X#Ta%v#Ta%x#Ta~Oj#yO!T#{O!V#zO#[$PO#]$PO~O_#Xaa#Xam#Xan#Xao#Xap#Xaq#Xar#Xas#Xau#Xav#Xaw#Xax#Xay#Xaz#Xa!|#Xa#b#Xa#i#Xa#k#Xa#m#Xa#t#Xa#v#Xa#y#Xa#}#Xa$P#Xa$Q#Xa$R#Xa$S#Xa$T#Xa$U#Xa$V#Xa$W#Xa$X#Xa$Y#Xad#Xa!Q#Xa!y#Xa!z#Xa!{#Xa']#XaT#Xa!P#Xa#S#Xa$k#Xa$w#Xa[#Xae#Xat#Xa{#Xa!S#Xa!W#Xa!f#Xa!g#Xa!i#Xa!j#Xa!l#Xa!m#Xa!n#Xa!o#Xa!p#Xa!q#Xa!r#Xa!s#Xa!t#Xa!u#Xa#P#Xa#Z#Xa#^#Xa$]#Xa%S#Xa%b#Xa%n#Xa%o#Xa%t#Xa%|#Xa%}#Xa&O#Xa'X#Xa%v#Xa%x#Xa~P!+mO_#Oaa#Oam#Oan#Oao#Oap#Oaq#Oar#Oas#Oau#Oav#Oaw#Oax#Oay#Oaz#Oa!|#Oa#b#Oa#i#Oa#k#Oa#m#Oa#t#Oa#v#Oa#y#Oa#}#Oa$P#Oa$Q#Oa$R#Oa$S#Oa$T#Oa$U#Oa$V#Oa$W#Oa$X#Oa$Y#Oad#Oa!Q#Oa!y#Oa!z#Oa!{#Oa']#OaT#Oa!P#Oa#S#Oa$k#Oa$w#Oa[#Oae#Oat#Oa{#Oa!S#Oa!W#Oa!f#Oa!g#Oa!i#Oa!j#Oa!l#Oa!m#Oa!n#Oa!o#Oa!p#Oa!q#Oa!r#Oa!s#Oa!t#Oa!u#Oa#P#Oa#Z#Oa#^#Oa$]#Oa%S#Oa%b#Oa%n#Oa%o#Oa%t#Oa%|#Oa%}#Oa&O#Oa'X#Oa%v#Oa%x#Oa~P!+mOT'[O~P7`Od']O!Q'mX~O!Q'_O~OT'`O~O`'aO~Od%POe'^a~OjhO!Uha!Vha']ha~O!U'fO~O!P#^O$bqO$cqO$dqO$eqO$g#^O$h#^O$i#^O$k#_O!V$[a']$[a~O!U$[a~P!7wOd$_a!Q$_a~PB`Od%ZO!Q'ha~Od$[a!Q$[a!y$[a!z$[a!{$[a$`$[aT$[a$l$[a~P!7wOT'nO!P'oO!y%YO!z%YO!{%YO']lO~P7`Oa#]Oe'qO{%kO%S%jO%Y%lO%[%mO%^%nO%b%oO%d%pO%f%qO%h%rO%j%sO%}%uO&O%vO&S%tO~P*TO!T'rO~O!T'sO~O!T'tO~Oa#]O{%kO%S%jO%Y%lO%[%mO%^%nO%b%oO%d%pO%f%qO%h%rO%j%sO%}%uO&O%vO&S%tO~P*TOT'xO~P*TOT'{O~P*TOT'|O~O[(ROa(OO!T'}O~Oa#]O~OT(TO~OT(UO~OT(VO~P/XOT(VOa#]O~OT(XO!VkO$l(YO~OT(XO$l(YO~O_(ZOm(ZOn(ZOo(ZOp(ZOq(ZOr(ZOs(ZOt(ZOu(ZOv(ZOw(ZOx(ZOy(ZOz(ZO~Od%}Oe'_a~O{(_O~O!VkO']&TO~Oe(bO!S^O$]-PO'XRO']PO~Od(cOe'tX~Oe(eO~OT(fO~OT(gO!VkO~Oe(iO~PKaO!T#{Oa$xXd$xX~Od(oOa'jX~Od'dP!Q'dP~P*TOd&nO!Q(wO~Od&pO!|'ea!Q'ea~O!|(zO#S({O~P7`O!|(zO~P*TO!Q(}O~O']![Oe'fP~O#S)QO~Od)ROe'gX~Oe)TO~O#b$QO_#`ia#`im#`in#`io#`ip#`iq#`ir#`is#`iu#`iv#`iw#`ix#`iy#`iz#`i!|#`i#i#`i#k#`i#m#`i#t#`i#v#`i#y#`i#}#`i$P#`i$Q#`i$R#`i$S#`i$T#`i$U#`i$V#`i$W#`i$X#`i$Y#`id#`i!Q#`i!y#`i!z#`i!{#`i']#`iT#`i!P#`i#S#`i$k#`i$w#`i[#`ie#`it#`i{#`i!S#`i!W#`i!f#`i!g#`i!i#`i!j#`i!l#`i!m#`i!n#`i!o#`i!p#`i!q#`i!r#`i!s#`i!t#`i!u#`i#P#`i#Z#`i#^#`i$]#`i%S#`i%b#`i%n#`i%o#`i%t#`i%|#`i%}#`i&O#`i'X#`i%v#`i%x#`i~P!+mO_$ROo$SOp$TO#b$QOa#`im#`in#`iq#`ir#`is#`iu#`iv#`iw#`ix#`iy#`iz#`i!|#`i#i#`i#k#`i#m#`i#t#`i#v#`i#y#`i#}#`i$P#`i$Q#`i$R#`i$S#`i$T#`i$U#`i$V#`i$W#`i$X#`i$Y#`id#`i!Q#`i!y#`i!z#`i!{#`i']#`iT#`i!P#`i#S#`i$k#`i$w#`i[#`ie#`it#`i{#`i!S#`i!W#`i!f#`i!g#`i!i#`i!j#`i!l#`i!m#`i!n#`i!o#`i!p#`i!q#`i!r#`i!s#`i!t#`i!u#`i#P#`i#Z#`i#^#`i$]#`i%S#`i%b#`i%n#`i%o#`i%t#`i%|#`i%}#`i&O#`i'X#`i%v#`i%x#`i~P!+mO_$ROm$UOn$VOo$SOp$TO#b$QOa#`iq#`ir#`is#`iu#`iv#`iw#`ix#`iy#`iz#`i!|#`i#i#`i#k#`i#m#`i#t#`i#v#`i#y#`i#}#`i$P#`i$Q#`i$R#`i$S#`i$T#`i$U#`i$V#`i$W#`i$X#`i$Y#`id#`i!Q#`i!y#`i!z#`i!{#`i']#`iT#`i!P#`i#S#`i$k#`i$w#`i[#`ie#`it#`i{#`i!S#`i!W#`i!f#`i!g#`i!i#`i!j#`i!l#`i!m#`i!n#`i!o#`i!p#`i!q#`i!r#`i!s#`i!t#`i!u#`i#P#`i#Z#`i#^#`i$]#`i%S#`i%b#`i%n#`i%o#`i%t#`i%|#`i%}#`i&O#`i'X#`i%v#`i%x#`i~P!+mO_$ROm$UOn$VOo$SOp$TO#b$QO#i$WO#k$XO#m$YOa#`iq#`ir#`is#`iu#`iv#`iw#`ix#`iy#`iz#`i!|#`i#t#`i#v#`i#y#`i#}#`i$P#`i$Q#`i$R#`i$S#`i$T#`i$U#`i$V#`i$W#`i$X#`i$Y#`id#`i!Q#`i!y#`i!z#`i!{#`i']#`iT#`i!P#`i#S#`i$k#`i$w#`i[#`ie#`it#`i{#`i!S#`i!W#`i!f#`i!g#`i!i#`i!j#`i!l#`i!m#`i!n#`i!o#`i!p#`i!q#`i!r#`i!s#`i!t#`i!u#`i#P#`i#Z#`i#^#`i$]#`i%S#`i%b#`i%n#`i%o#`i%t#`i%|#`i%}#`i&O#`i'X#`i%v#`i%x#`i~P!+mO_$ROm$UOn$VOo$SOp$TOq$ZO#b$QO#i$WO#k$XO#m$YOa#`ir#`is#`iu#`iv#`iw#`ix#`iy#`iz#`i!|#`i#t#`i#v#`i#y#`i#}#`i$P#`i$Q#`i$R#`i$S#`i$T#`i$U#`i$V#`i$W#`i$X#`i$Y#`id#`i!Q#`i!y#`i!z#`i!{#`i']#`iT#`i!P#`i#S#`i$k#`i$w#`i[#`ie#`it#`i{#`i!S#`i!W#`i!f#`i!g#`i!i#`i!j#`i!l#`i!m#`i!n#`i!o#`i!p#`i!q#`i!r#`i!s#`i!t#`i!u#`i#P#`i#Z#`i#^#`i$]#`i%S#`i%b#`i%n#`i%o#`i%t#`i%|#`i%}#`i&O#`i'X#`i%v#`i%x#`i~P!+mO_$ROm$UOn$VOo$SOp$TOq$ZOs$[O#b$QO#i$WO#k$XO#m$YOa#`ir#`iu#`iv#`iw#`ix#`iy#`iz#`i!|#`i#t#`i#v#`i#y#`i#}#`i$P#`i$Q#`i$R#`i$S#`i$T#`i$U#`i$V#`i$W#`i$X#`i$Y#`id#`i!Q#`i!y#`i!z#`i!{#`i']#`iT#`i!P#`i#S#`i$k#`i$w#`i[#`ie#`it#`i{#`i!S#`i!W#`i!f#`i!g#`i!i#`i!j#`i!l#`i!m#`i!n#`i!o#`i!p#`i!q#`i!r#`i!s#`i!t#`i!u#`i#P#`i#Z#`i#^#`i$]#`i%S#`i%b#`i%n#`i%o#`i%t#`i%|#`i%}#`i&O#`i'X#`i%v#`i%x#`i~P!+mO_$ROm$UOn$VOo$SOp$TOq$ZOr$]Os$[O#b$QO#i$WO#k$XO#m$YOa#`iu#`iv#`iw#`ix#`iy#`iz#`i!|#`i#t#`i#v#`i#y#`i#}#`i$P#`i$Q#`i$R#`i$S#`i$T#`i$U#`i$V#`i$W#`i$X#`i$Y#`id#`i!Q#`i!y#`i!z#`i!{#`i']#`iT#`i!P#`i#S#`i$k#`i$w#`i[#`ie#`it#`i{#`i!S#`i!W#`i!f#`i!g#`i!i#`i!j#`i!l#`i!m#`i!n#`i!o#`i!p#`i!q#`i!r#`i!s#`i!t#`i!u#`i#P#`i#Z#`i#^#`i$]#`i%S#`i%b#`i%n#`i%o#`i%t#`i%|#`i%}#`i&O#`i'X#`i%v#`i%x#`i~P!+mO_$ROm$UOn$VOo$SOp$TOq$ZOr$]Os$[Ow$^Ox$^Oy$^Oz$^O#b$QO#i$WO#k$XO#m$YOa#`iu#`iv#`i!|#`i#t#`i#v#`i#y#`i#}#`i$P#`i$Q#`i$R#`i$S#`i$T#`i$U#`i$V#`i$W#`i$X#`i$Y#`id#`i!Q#`i!y#`i!z#`i!{#`i']#`iT#`i!P#`i#S#`i$k#`i$w#`i[#`ie#`it#`i{#`i!S#`i!W#`i!f#`i!g#`i!i#`i!j#`i!l#`i!m#`i!n#`i!o#`i!p#`i!q#`i!r#`i!s#`i!t#`i!u#`i#P#`i#Z#`i#^#`i$]#`i%S#`i%b#`i%n#`i%o#`i%t#`i%|#`i%}#`i&O#`i'X#`i%v#`i%x#`i~P!+mO_$ROm$UOn$VOo$SOp$TOq$ZOr$]Os$[Ou$_Ov$_Ow$^Ox$^Oy$^Oz$^O#b$QO#i$WO#k$XO#m$YOa#`i!|#`i#t#`i#v#`i#y#`i#}#`i$P#`i$Q#`i$R#`i$S#`i$T#`i$U#`i$V#`i$W#`i$X#`i$Y#`id#`i!Q#`i!y#`i!z#`i!{#`i']#`iT#`i!P#`i#S#`i$k#`i$w#`i[#`ie#`it#`i{#`i!S#`i!W#`i!f#`i!g#`i!i#`i!j#`i!l#`i!m#`i!n#`i!o#`i!p#`i!q#`i!r#`i!s#`i!t#`i!u#`i#P#`i#Z#`i#^#`i$]#`i%S#`i%b#`i%n#`i%o#`i%t#`i%|#`i%}#`i&O#`i'X#`i%v#`i%x#`i~P!+mO_$ROm$UOn$VOo$SOp$TOq$ZOr$]Os$[Ou$_Ov$_Ow$^Ox$^Oy$^Oz$^O#b$QO#i$WO#k$XO#m$YO#t$`Oa#`i!|#`i#v#`i#y#`i#}#`i$P#`i$Q#`i$R#`i$S#`i$T#`i$U#`i$V#`i$W#`i$X#`i$Y#`id#`i!Q#`i!y#`i!z#`i!{#`i']#`iT#`i!P#`i#S#`i$k#`i$w#`i[#`ie#`it#`i{#`i!S#`i!W#`i!f#`i!g#`i!i#`i!j#`i!l#`i!m#`i!n#`i!o#`i!p#`i!q#`i!r#`i!s#`i!t#`i!u#`i#P#`i#Z#`i#^#`i$]#`i%S#`i%b#`i%n#`i%o#`i%t#`i%|#`i%}#`i&O#`i'X#`i%v#`i%x#`i~P!+mO#S)UO~P7`O_$ROm$UOn$VOo$SOp$TOq$ZOr$]Os$[Ou$_Ov$_Ow$^Ox$^Oy$^Oz$^O#b$QO#i$WO#k$XO#m$YO#t$`O#v$aO#y$lO#}$nO$P$oO$Q$oO$R$oO$S$oO$T$oO$U$oO$V$oO$W$oO$X$oO$Y$oOa#{i!|#{id#{i!Q#{i!y#{i!z#{i!{#{i']#{iT#{i!P#{i#S#{i$k#{i$w#{i[#{ie#{it#{i{#{i!S#{i!W#{i!f#{i!g#{i!i#{i!j#{i!l#{i!m#{i!n#{i!o#{i!p#{i!q#{i!r#{i!s#{i!t#{i!u#{i#P#{i#Z#{i#^#{i$]#{i%S#{i%b#{i%n#{i%o#{i%t#{i%|#{i%}#{i&O#{i'X#{i%v#{i%x#{i~P!+mOT)WO~P7`Od']O!Q'ma~O[)ZO~O!Q)[O!VkO']lO~O!U$[i~PEPOT)_O#})`O~O!y%YO!z%YO!{%YO']lO~OT)dO~P*TO%Y)fO~O_$ROa)gOm$UOn$VOo$SOp$TOq$ZOr$]Os$[Ou$_Ov$_Ow$^Ox$^Oy$^Oz$^O#b$QO#i$WO#k$XO#m$YO#t$`O#v$aO#y$lO#}$nO$P$oO$Q$oO$R$oO$S$oO$T$oO$U$oO$V$oO$W$oO$X$oO$Y$oO$k)iO~P!+mOT)jO~P7`OT)kO~P7`OT)lO~P7`O[)mO!Q'oP~Oa(OOe)uO{)xO$])zO%S)wO%b)|O%n)vO%t)yO%|){O%})rO&O)rO~P*TOa(OO~OT*POa#]O~OT*QO~O_*SO!S^O$]-PO'XRO']PO~OT*TO~Od(cOe'ta~OT*ZO~P/XOT*_Oa#]O!T|O$|*]O%OrO~Oa$si$w$si~P7`Od(oOa'ja~O!y%YO!z%YO!{%YO']lOd'dX!Q'dX~P7`Od&ra!|&ra!Q&ra%o&ra~P7`O!|*eO~P*TO!|*eO~P7`Od)ROe'fX~Oe*gO~Od)ROe'ga~OT*lO~O!Q*mO~O!Q*mO!VkO']lO~OT*pO#}*qO~O!Q*sO~P7`OT*uO~P*TO!Q*vO~P7`O!T*wO~O[!`Oa#]Om!gOn!gOt!gO{%kO!P!mO!S^O!T!cO!V!dO!W!hO!f!`O!g!`O!i!bO!j!bO!l!kO!m!kO!n!kO!o!kO!p!kO!q!kO!r!kO!s!kO!t!kO!u!kO#P!lO#Z!fO#[!gO#]!gO#^!gO%S%jO%Y%lO%[%mO%^%nO%b%oO%d%pO%f%qO%h%rO%j%sO%}%uO&O%vO&S%tO'XRO~Oe%iO']*xO~P$+iO%`*{O~Od*}O!Q'oX~O!Q+PO~Od&pO['pXa'pXe'pXt'pX{'pX!P'pX!S'pX!W'pX!f'pX!g'pX!i'pX!j'pX!l'pX!m'pX!n'pX!o'pX!p'pX!q'pX!r'pX!s'pX!t'pX!u'pX#P'pX#Z'pX#^'pX$]'pX%S'pX%b'pX%n'pX%o'rX%t'pX%|'pX%}'pX&O'pX'X'pX']'pX~P7`O#S+RO~P:PO%o+SO~Oa(OOe+UO{)xO$])zO%S)wO%b)|O%n)vO%t)yO%|){O%})rO&O)rO~P*TOT+_O!VkO$l+`O~OT+_O$l+`O~OT+bO~P/XOT+bOa#]O~OT+eOa#]O$|*]O%OrO~O!|+gO~P7`Od)ROe'fa~O!Q+hO~Od#Vie#Vi~P7`O_$ROm$UOn$VOo$SOp$TOq$ZOr$]Os$[Ou$_Ov$_Ow$^Ox$^Oy$^Oz$^O#b$QO#i$WO#k$XO#m$YO#t$`O#v$aO#y$lOa#wy!|#wy#}#wy$P#wy$Q#wy$R#wy$S#wy$T#wy$U#wy$V#wy$W#wy$X#wy$Y#wyd#wy!Q#wy!y#wy!z#wy!{#wy']#wyT#wy!P#wy#S#wy$k#wy$w#wy[#wye#wyt#wy{#wy!S#wy!W#wy!f#wy!g#wy!i#wy!j#wy!l#wy!m#wy!n#wy!o#wy!p#wy!q#wy!r#wy!s#wy!t#wy!u#wy#P#wy#Z#wy#^#wy$]#wy%S#wy%b#wy%n#wy%o#wy%t#wy%|#wy%}#wy&O#wy'X#wy%v#wy%x#wy~P!+mO!Q+iO~OT+jO~P7`OT+jO#}+lO~O']!_O~P$+iOT+nO~P7`O!Q+pO~P*TO_cXacXjcXmcXncXocXpcXqcXrcXscXucXvcXwcXxcXycXzcX!PcX!TcX!VcX#SkX#[cX#]cX#bcX#icX#kcX#mcX#tcX#vcX#ycX#}cX$PcX$QcX$RcX$ScX$TcX$UcX$VcX$WcX$XcX$YcX']cX~OTcX!ycX!zcX!{cX~P$:eO%`*{O[%]qa%]qe%]qm%]qn%]qt%]q{%]q!P%]q!S%]q!T%]q!V%]q!W%]q!f%]q!g%]q!i%]q!j%]q!l%]q!m%]q!n%]q!o%]q!p%]q!q%]q!r%]q!s%]q!t%]q!u%]q#P%]q#Z%]q#[%]q#]%]q#^%]q%S%]q%Y%]q%[%]q%^%]q%b%]q%d%]q%f%]q%h%]q%j%]q%}%]q&O%]q&S%]q'X%]q']%]q%T%]q~Oa#]O!T|O']+vO~O[+xO~Od*}O!Q'oa~Od&pO%o'ra~Od+{O['qXa'qXe'qXm'qXn'qXt'qX{'qX!P'qX!S'qX!T'qX!V'qX!W'qX!f'qX!g'qX!i'qX!j'qX!l'qX!m'qX!n'qX!o'qX!p'qX!q'qX!r'qX!s'qX!t'qX!u'qX#P'qX#Z'qX#['qX#]'qX#^'qX$]'qX%S'qX%b'qX%n'qX%o'qX%t'qX%|'qX%}'qX&O'qX'X'qX']'qX~O%o+}O[%maa%mae%mam%man%mat%ma{%ma!P%ma!S%ma!T%ma!V%ma!W%ma!f%ma!g%ma!i%ma!j%ma!l%ma!m%ma!n%ma!o%ma!p%ma!q%ma!r%ma!s%ma!t%ma!u%ma#P%ma#Z%ma#[%ma#]%ma#^%ma$]%ma%S%ma%b%ma%n%ma%t%ma%|%ma%}%ma&O%ma'X%ma']%ma~O_$ROa,OOm$UOn$VOo$SOp$TOq$ZOr$]Os$[Ou$_Ov$_Ow$^Ox$^Oy$^Oz$^O#b$QO#i$WO#k$XO#m$YO#t$`O#v$aO#y$lO#}$nO$P$oO$Q$oO$R$oO$S$oO$T$oO$U$oO$V$oO$W$oO$X$oO$Y$oO~P!+mO%v,TO%x,UO~P7`O!T,WO~OT,XO~OT,YOa#]O~OT,ZOa#]O$|*]O%OrO~OT,[O~P7`O%T,^O[%Rya%Rye%Rym%Ryn%Ryt%Ry{%Ry!P%Ry!S%Ry!T%Ry!V%Ry!W%Ry!f%Ry!g%Ry!i%Ry!j%Ry!l%Ry!m%Ry!n%Ry!o%Ry!p%Ry!q%Ry!r%Ry!s%Ry!t%Ry!u%Ry#P%Ry#Z%Ry#[%Ry#]%Ry#^%Ry%S%Ry%Y%Ry%[%Ry%^%Ry%b%Ry%d%Ry%f%Ry%h%Ry%j%Ry%}%Ry&O%Ry&S%Ry'X%Ry']%Ry~O!Q,`O~P*TO!Q,`O~P7`O!Q,bO~P7`O[%pia%pie%pit%pi{%pi!P%pi!S%pi!W%pi!f%pi!g%pi!i%pi!j%pi!l%pi!m%pi!n%pi!o%pi!p%pi!q%pi!r%pi!s%pi!t%pi!u%pi#P%pi#Z%pi#^%pi$]%pi%S%pi%b%pi%n%pi%t%pi%|%pi%}%pi&O%pi'X%pi']%pi~P7`Od+{O['qaa'qae'qam'qan'qat'qa{'qa!P'qa!S'qa!T'qa!V'qa!W'qa!f'qa!g'qa!i'qa!j'qa!l'qa!m'qa!n'qa!o'qa!p'qa!q'qa!r'qa!s'qa!t'qa!u'qa#P'qa#Z'qa#['qa#]'qa#^'qa$]'qa%S'qa%b'qa%n'qa%o'qa%t'qa%|'qa%}'qa&O'qa'X'qa']'qa~O[!`Om!gOn!gOt!gO!P!mO!S^O!T!cO!V!dO!W!hO!f!`O!g!`O!i!bO!j!bO!l!kO!m!kO!n!kO!o!kO!p!kO!q!kO!r!kO!s!kO!t!kO!u!kO#P!lO#Z!fO#[!gO#]!gO#^!gO'XRO~Oa(OOe)uO{)xO$])zO%S)wO%b)|O%n)vO%t)yO%|){O%})rO&O)rO']-QO~P%$}O%v,TO%x,UO[%sia%sie%sim%sin%sit%si{%si!P%si!S%si!T%si!V%si!W%si!f%si!g%si!i%si!j%si!l%si!m%si!n%si!o%si!p%si!q%si!r%si!s%si!t%si!u%si#P%si#Z%si#[%si#]%si#^%si$]%si%S%si%b%si%n%si%t%si%|%si%}%si&O%si'X%si']%si~O']lO!Q'sP~OT,pO~P7`O!Q,rO~P7`OT,tO~O%`*{O[%]!Ra%]!Re%]!Rm%]!Rn%]!Rt%]!R{%]!R!P%]!R!S%]!R!T%]!R!V%]!R!W%]!R!f%]!R!g%]!R!i%]!R!j%]!R!l%]!R!m%]!R!n%]!R!o%]!R!p%]!R!q%]!R!r%]!R!s%]!R!t%]!R!u%]!R#P%]!R#Z%]!R#[%]!R#]%]!R#^%]!R%S%]!R%Y%]!R%[%]!R%^%]!R%b%]!R%d%]!R%f%]!R%h%]!R%j%]!R%}%]!R&O%]!R&S%]!R'X%]!R']%]!R%T%]!R~O[%mqa%mqe%mqt%mq{%mq!P%mq!S%mq!W%mq!f%mq!g%mq!i%mq!j%mq!l%mq!m%mq!n%mq!o%mq!p%mq!q%mq!r%mq!s%mq!t%mq!u%mq#P%mq#Z%mq#^%mq$]%mq%S%mq%b%mq%n%mq%t%mq%|%mq%}%mq&O%mq'X%mq']%mq~P7`Od+{O!Q'sX~O!Q,yO~Od+{O!Q'sa~Oa(OO%z,|O~O[cXdcXecXtcX{cX!ScX!WcX!fcX!gcX!icX!jcX!lcX!mcX!ncX!ocX!pcX!qcX!rcX!scX!tcX!ucX#PcX#ScX#ZcX#^cX$]cX%ScX%bcX%ncX%ocX%tcX%|cX%}cX&OcX'XcX~P$:eORPQ!f!g']!W$Soj~",
		goto: "!(^'vPPPPPP'wP'{P'wPPP(OPPP)])cPP*zP+S,PP,r-PPPPPPPPPPPPPPPP-V-w/lPP/|PPPPP0^PPPPPPPPPPP0^PP0^PP0^PPPPPPPPPP0^0^1oPPPP0^0^P0^0^P0^1}3b3m0^4cPPPP0^0^5tP6v6v6v7w7w8wP8wP8wP9v:t;q<m=h>bP?ZP0^@RP@y0^@|P@|PPPPPPPPPP0^AsPBVCOPCUPPPPCYPPPChPP'wPPPPC}D^PPDdPDnDt*zETPEdPE|FWGpPPGpG|G|GpPGpPGpPH]PGpPGpPGpPGpPGpPHcHiIbPPIbIbIbIbPIgPIkPIbPIbPPPIbIbGpPGpGp+OP+OPP+OP*zPIq*zP*zPP*zP*z*zPPIzJQJWJbJhJnJtKOKYK`KfKqKwK}LaLgLnLxMOMVMaMgMqMwM}NTPPPPNZPN_NbNeNhNz!$_!%t!%z!&Q!&T!&Y!&]!&o!&r!&v!'Q!'T!'o!'r!'w!'}!(S!(V!(YTXOZRw[SpVWS!ootQ$|!wQ$}!xQ%T#OQ%X#RS&l#u(tQ'b%OQ'i%WQ'l%eQ(s&mQ)]'eS)a'm'oQ*n)^Q*r)bS+V)v,|Q,f+{R,n,WQ!zzR'c%P#h!ik!c!d!g!l!q#]#z#{$b$c$d$e$f$g$h$i$j$k$m$p$w%h%m%n%o%p%q&c&n&p&v'r's't({)Q)V)`)d)g)w)y*q*s*u*v*w+S+Y+l+n+p+},T,^,`,rS!yz%PV)p(O)t,OSXOZT&[#l&^lTOZ{|#c#g#k#l%S%Z&R&^'f(_Q!Q``#X!O#[#b%x(j(k*W*YS#d!R%}Q$y!rS&d#n(oR)X']!YQOZ`|!O!R!r#[#b#c#g#k#l#n%S%Z%x%}&R&^']'f(_(j(k(o*W*YR!|{Q!]hQ&s#yZ&y#|&x)R)g,OQ#e!RR(]%}WUOZ#l&^Q#O{S#R|%ZQ%z#cS&Q#g&RQ&Z#kQ'e%SQ)^'fR*R(_jSOZ|#c#g#k#l%S%Z&R&^'f(_#n!ik!c!d!g!l!q#]#z#{$b$c$d$e$f$g$h$i$j$k$m$p$w%h%m%n%o%p%q&c&n&p&v'r's't(O({)Q)V)`)d)g)t)w)y*q*s*u*v*w+S+Y+l+n+p+},O,T,^,`,rR!}{mTOZ{|#c#g#k#l%S%Z&R&^'f(_lTOZ{|#c#g#k#l%S%Z&R&^'f(_#o!ik!c!d!g!l!q#]#z#{$b$c$d$e$f$g$h$i$j$k$m$p$w%h%m%n%o%p%q&c&n&p&v'r's't(O({)Q)V)`)d)g)t)w)y*q*s*u*v*w+S+Y+l+n+p+},O,T,^,`,rS%V#R%WS&m#u(tQ'm%eR)b'o#S#}!e#u#w$r$t$x%e&t&}'O'P'Q'R'S'T'U'V'W'X'Y'Z'v'w'y'z(m(t(x(|)c)e)o*d*h*k*o*t+X+Z+k+o+r+z,Q,],_,h,lQ$u!mQ%b#XQ&|$OQ(n&dR+])|U&z#|)g,OQ)O&xR*i)R!g$O!e#u#w$x%e&t'X'Z'v'w'y'z(m(t(x(|)c)e)o*d*h*o*t+X+Z+k+o+r+z,Q,],_,h,l#o!gk!c!d!g!l!q#]#z#{$b$c$d$e$f$g$h$i$j$k$m$p$w%h%m%n%o%p%q&c&n&p&v'r's't(O({)Q)V)`)d)g)t)w)y*q*s*u*v*w+S+Y+l+n+p+},O,T,^,`,r#P$b!e#u#w$x%e&t&}'O'P'Q'R'S'T'U'V'W'X'Y'Z'v'w'y'z(m(t(x(|)c)e)o*d*h*k*o*t+X+Z+k+o+r+z,Q,],_,h,l!}$b!e#u#w$x%e&t'O'P'Q'R'S'T'U'V'W'X'Y'Z'v'w'y'z(m(t(x(|)c)e)o*d*h*k*o*t+X+Z+k+o+r+z,Q,],_,h,l!{$c!e#u#w$x%e&t'P'Q'R'S'T'U'V'W'X'Y'Z'v'w'y'z(m(t(x(|)c)e)o*d*h*k*o*t+X+Z+k+o+r+z,Q,],_,h,l!y$d!e#u#w$x%e&t'Q'R'S'T'U'V'W'X'Y'Z'v'w'y'z(m(t(x(|)c)e)o*d*h*k*o*t+X+Z+k+o+r+z,Q,],_,h,l!w$e!e#u#w$x%e&t'R'S'T'U'V'W'X'Y'Z'v'w'y'z(m(t(x(|)c)e)o*d*h*k*o*t+X+Z+k+o+r+z,Q,],_,h,l!u$f!e#u#w$x%e&t'S'T'U'V'W'X'Y'Z'v'w'y'z(m(t(x(|)c)e)o*d*h*k*o*t+X+Z+k+o+r+z,Q,],_,h,l!s$g!e#u#w$x%e&t'T'U'V'W'X'Y'Z'v'w'y'z(m(t(x(|)c)e)o*d*h*k*o*t+X+Z+k+o+r+z,Q,],_,h,l!q$h!e#u#w$x%e&t'U'V'W'X'Y'Z'v'w'y'z(m(t(x(|)c)e)o*d*h*k*o*t+X+Z+k+o+r+z,Q,],_,h,l!o$i!e#u#w$x%e&t'V'W'X'Y'Z'v'w'y'z(m(t(x(|)c)e)o*d*h*k*o*t+X+Z+k+o+r+z,Q,],_,h,l!m$j!e#u#w$x%e&t'W'X'Y'Z'v'w'y'z(m(t(x(|)c)e)o*d*h*k*o*t+X+Z+k+o+r+z,Q,],_,h,l!k$k!e#u#w$x%e&t'X'Y'Z'v'w'y'z(m(t(x(|)c)e)o*d*h*k*o*t+X+Z+k+o+r+z,Q,],_,h,l!k$m!e#u#w$x%e&t'X'Y'Z'v'w'y'z(m(t(x(|)c)e)o*d*h*k*o*t+X+Z+k+o+r+z,Q,],_,h,lR)V'X!i$p!e#u#w$x%e&t'X'Y'Z'v'w'y'z(m(t(x(|)c)e)o*d*h*o*t+X+Z+k+o+r+z,Q,],_,h,lWWOZ#l&^e#P{|#c#g#k%S%Z&R'f(_Q!O_Q#b!PQ#i!VQ#j!WQ%U#QQ%^-PQ%w#_Q(j&`Q(k&aQ*`(lQ*|)iQ+u*{R,d+vQ#S|R'j%ZSnVoi#U!O#W#[#b%U%^%x'g(j(k*W*YU#`!O%U%^S%a#W'gQ%y#bQ(W%xQ*[(kR+c*YQ!TaQ!UbQ!XeQ!YfR#r!ZQ#q!YR&i#rQ#p!YS&h#q#rR(r&iQ&e#nR*a(oQ#o!YU&g#p#q#rS(q&h&iR*c(rQ!P_Q!VcQ!WdQ(l&bR+[)zSmVoSsWt`#Y!O#[#b%x(j(k*W*YX*](l*^*`+fa#Y!O#[#b%x(j(k*W*YQ#a!OS%d#[#bd%f#]%h%m)g*s*v+p,^,`,rQ(S%tS(V%x%yQ)h'vQ*P(WQ*X(jQ*Z(kQ*_(lQ+a*WS+b*Y*[S+e*^*`Q+t*{Q+w*|Q,Y+cQ,Z+fQ,c+uR,u,de%f#]%h%m)g*s*v+p,^,`,rd%f#]%h%m)g*s*v+p,^,`,rR)d'sX*y)h*z+w,eQ(Q%sR*O(RQ(P%sU)r(O)t,OS)}(Q(RQ+Y)xQ+^*OQ,P+XQ,i,QQ,m,UQ,v,iQ,w,lQ,{,yR-O,}V)r(O)t,OT,R+Z,SQ,V+ZR,k,SQ&U#hQ(`&QR*U(cQZORuZQ%Q!zR'd%QQiQS!^i%RR%R!|Q&O#eR(^&OQ#t!aR&j#tQ&o#vR(v&oQ&q#wS(y&q+QR+Q)oQ)S&zQ*f)OT*j)S*fQ%W#RR'h%WQ%[#SR'k%[S#W!O%^S%`#W'gR'g%UQ(p&eR*b(pQ&^#lR(h&^Q#[!OW%c#[%x*W*YQ%x#bQ*W(jR*Y(kQ'^$yR)Y'^S%h#])gR'p%hQ*z)hS+s*z,eR,e+wQ+O)mR+y+OS)t(O,OR+T)tQ+|+VS,g+|,xR,x,nQ,S+ZR,j,SQ*^(lS+d*^+fR+f*`Q&R#gR(a&RQ(d&UR*V(dQoVR!noQtWR!stTYOZR!{zR#f!RR([%|WVOZ#l&^e#P{|#c#g#k%S%Z&R'f(_Q!ekQ#u!cS#w!d#{Q$r!gQ$t!lQ$x!qf%e#]%h%m's)g*s*v+p,^,`,rQ&t#zQ&}$bQ'O$cQ'P$dQ'Q$eQ'R$fQ'S$gQ'T$hQ'U$iQ'V$jQ'W$kQ'X$mQ'Y$pQ'Z$wQ'v%nQ'w%oQ'y%pQ'z%qQ(m&cQ(t&nQ(x&pQ(|&vQ)c'rQ)e'tU)o(O)t,OQ*d({Q*h)QQ*k)VQ*o)`Q*t)dQ+X)wQ+Z)yQ+k*qQ+o*uQ+r*wQ+z+SQ,Q+YQ,]+lQ,_+nQ,h+}R,l,T#n!ak!c!d!g!l!q#]#z#{$b$c$d$e$f$g$h$i$j$k$m$p$w%h%m%n%o%p%q&c&n&p&v'r's't(O({)Q)V)`)d)g)t)w)y*q*s*u*v*w+S+Y+l+n+p+},O,T,^,`,rT#s!a#tQ#v!cR(u&nQ#x!dR&w#{R)P&xV&{#|)g,OR#T|Q#V!O^#Y#[#b%x(j(k*W*YX%_#W%U%^'gR&f#nT&]#l&^a#Z!O#[#b%x(j(k*W*YR$z!rU%g#]%h)gQ'u%mQ+m*sQ+q*vQ,a+pQ,q,^Q,s,`R,z,rR)n'}V)s(O)t,OQ+W)vR,},|V)q(O)t,OR,o,WR&V#hTnVo",
		nodeNames: "⚠ LineComment BlockComment DocComment SourceFile ; PragmaDirective pragma PragmaName PragmaValue ImportDirective import String as VariableDefinition * from { ImportedName VariableName , } UsingDirective using TypePath UserType . PropertyName UsingItem + - / % & | ^ ~ == != < <= > >= for Type ElementaryType PayableType payable ) MappingType mapping ( => [ Number NumberWithUnit Unit Unit Unit Unit Unit Unit Unit Unit Unit Unit Unit StringLiteral HexString UnicodeString Boolean BooleanLiteral BooleanLiteral Builtin msg block tx abi this super type now sha3 suicide ParenthesizedExpression TupleExpression DataLocation memory storage calldata ] ArrayExpression NewExpression new MemberExpression IndexExpression : CallExpression ArgumentList NamedArgument CallOptions UnaryExpression LogicOp ! ++ -- delete PostfixExpression BinaryExpression ArithOp ** ArithOp ArithOp ArithOp ArithOp ArithOp BitOp << BitOp >> BitOp >>> BitOp BitOp BitOp CompareOp CompareOp LogicOp && LogicOp || ConditionalExpression LogicOp ? LogicOp AssignmentExpression UpdateOp = UpdateOp += -= *= /= %= &= |= ^= <<= >>= PayableCall FunctionType function ParameterList Parameter indexed Visibility public private internal external StateMutability pure view constant Returns returns global ContractDeclaration abstract contract interface library TypeDefinition StorageLayout layout at Inheritance is InheritanceItem ContractBody FunctionDeclaration FunctionDefinition virtual Override override ModifierInvocation Block IfStatement if else ForStatement LocalDeclaration ExpressionStatement WhileStatement while DoStatement do TryStatement try CatchClause catch ReturnStatement return EmitStatement emit RevertStatement revert ThrowStatement throw AssemblyStatement assembly YulFlags YulBlock YulVariable let := YulAssignment YulIf YulFor YulSwitch switch YulCase case YulDefault default YulFunction -> YulLeave leave break continue YulReturn YulLabel UncheckedBlock unchecked BreakStatement ContinueStatement ConstructorDeclaration constructor SpecialFunctionDeclaration fallback receive ModifierDeclaration modifier StructDeclaration struct PropertyDefinition EnumDeclaration enum EventDeclaration event anonymous ErrorDeclaration error TypeDeclaration VariableDeclaration immutable transient",
		maxTerm: 313,
		nodeProps: [
			[
				"group",
				-6,
				6,
				10,
				167,
				237,
				239,
				242,
				"Declaration",
				-21,
				19,
				45,
				49,
				54,
				55,
				67,
				70,
				73,
				84,
				85,
				91,
				92,
				94,
				95,
				97,
				101,
				107,
				108,
				131,
				135,
				149,
				"Expression",
				-8,
				22,
				180,
				244,
				247,
				249,
				252,
				254,
				255,
				"Declaration Declaration",
				-16,
				186,
				187,
				190,
				191,
				192,
				193,
				195,
				197,
				201,
				203,
				205,
				207,
				209,
				233,
				235,
				236,
				"Statement"
			],
			[
				"closedBy",
				17,
				"}",
				51,
				")",
				53,
				"]"
			],
			[
				"openedBy",
				21,
				"{",
				48,
				"(",
				90,
				"["
			]
		],
		propSources: [solidityHighlighting],
		skippedNodes: [
			0,
			1,
			2,
			3
		],
		repeatNodeCount: 26,
		tokenData: "!Cd~R!SOX$_XY$vYZ$vZ]$_]^$v^p$_pq$vqr%Xrs&Vst$_tu*cuv+fvw,dwx-{xy1oyz2Sz{2g{|4O|}5g}!O5z!O!P7y!P!Q<j!Q!RCy!R![FP![!]Ic!]!^Ja!^!_Jf!_!`Lb!`!aMv!a!b!!]!b!c$_!c!}*c!}#O!!p#O#P$_#P#Q!#T#Q#R!#h#R#S*c#S#T$_#T#[*c#[#]!$f#]#i*c#i#j!0X#j#o*c#o#p!@p#p#q!AT#q#r!Bl#r#s!CP#s;'S$_;'S;=`$p<%lO$_Q$dSXQO!]$_!^;'S$_;'S;=`$p<%lO$_Q$sP;=`<%l$_~${S'Z~XY$vYZ$v]^$vpq$vR%`U#ZPXQO!]$_!^!_$_!_!`%r!`;'S$_;'S;=`$p<%lO$_R%ySvPXQO!]$_!^;'S$_;'S;=`$p<%lO$_R&[ZXQOY&VYZ$_Zr&Vrs&}s!]&V!]!^'b!^#O&V#O#P)U#P;'S&V;'S;=`*]<%lO&VR'USXQ[PO!]$_!^;'S$_;'S;=`$p<%lO$_P'eWOY'bZr'brs'}s#O'b#O#P(S#P;'S'b;'S;=`)O<%lO'bP(SO[PP(VRO;'S'b;'S;=`(`;=`O'bP(cXOY'bZr'brs'}s#O'b#O#P(S#P;'S'b;'S;=`)O;=`<%l'b<%lO'bP)RP;=`<%l'bR)ZUXQO!]&V!]!^'b!^;'S&V;'S;=`)m;=`<%l'b<%lO&VR)pXOY'bZr'brs'}s#O'b#O#P(S#P;'S'b;'S;=`)O;=`<%l&V<%lO'bR*`P;=`<%l&VV*j^XQ']TOt$_tu*cu!Q$_!Q![*c![!]$_!^!c$_!c!}*c!}#R$_#R#S*c#S#T$_#T#o*c#o;'S$_;'S;=`$p<%lO$_R+mUpPXQO!]$_!^!_$_!_!`,P!`;'S$_;'S;=`$p<%lO$_R,WS$TPXQO!]$_!^;'S$_;'S;=`$p<%lO$_R,kWqPXQOv$_vw-Tw!]$_!^!_$_!_!`-h!`;'S$_;'S;=`$p<%lO$_R-[S#tPXQO!]$_!^;'S$_;'S;=`$p<%lO$_R-oS$UPXQO!]$_!^;'S$_;'S;=`$p<%lO$_R.QZXQOY-{YZ$_Zw-{wx&}x!]-{!]!^.s!^#O-{#O#P0b#P;'S-{;'S;=`1i<%lO-{P.vWOY.sZw.swx'}x#O.s#O#P/`#P;'S.s;'S;=`0[<%lO.sP/cRO;'S.s;'S;=`/l;=`O.sP/oXOY.sZw.swx'}x#O.s#O#P/`#P;'S.s;'S;=`0[;=`<%l.s<%lO.sP0_P;=`<%l.sR0gUXQO!]-{!]!^.s!^;'S-{;'S;=`0y;=`<%l.s<%lO-{R0|XOY.sZw.swx'}x#O.s#O#P/`#P;'S.s;'S;=`0[;=`<%l-{<%lO.sR1lP;=`<%l-{R1vS!TPXQO!]$_!^;'S$_;'S;=`$p<%lO$_R2ZS!QPXQO!]$_!^;'S$_;'S;=`$p<%lO$_R2nW_PXQOz$_z{3W{!]$_!^!_$_!_!`3k!`;'S$_;'S;=`$p<%lO$_R3_S#bPXQO!]$_!^;'S$_;'S;=`$p<%lO$_R3rS$RPXQO!]$_!^;'S$_;'S;=`$p<%lO$_R4VWmPXQO{$_{|4o|!]$_!^!_$_!_!`5S!`;'S$_;'S;=`$p<%lO$_R4vS#[PXQO!]$_!^;'S$_;'S;=`$p<%lO$_R5ZS$PPXQO!]$_!^;'S$_;'S;=`$p<%lO$_R5nSdPXQO!]$_!^;'S$_;'S;=`$p<%lO$_V6RXnPXQO}$_}!O6n!O!]$_!^!_$_!_!`7R!`!a7f!a;'S$_;'S;=`$p<%lO$_R6uS#]PXQO!]$_!^;'S$_;'S;=`$p<%lO$_R7YS$QPXQO!]$_!^;'S$_;'S;=`$p<%lO$_U7mS%zSXQO!]$_!^;'S$_;'S;=`$p<%lO$_V8QUXQjTO!Q$_!Q![8d![!]$_!^;'S$_;'S;=`$p<%lO$_R8k[XQ!WPO!Q$_!Q![8d![!]$_!^!g$_!g!h9a!h#R$_#R#S;{#S#X$_#X#Y9a#Y;'S$_;'S;=`$p<%lO$_R9fYXQO{$_{|:U|}$_}!O:U!O!Q$_!Q![:m![!]$_!^;'S$_;'S;=`$p<%lO$_R:ZUXQO!Q$_!Q![:m![!]$_!^;'S$_;'S;=`$p<%lO$_R:tWXQ!WPO!Q$_!Q![:m![!]$_!^#R$_#R#S;^#S;'S$_;'S;=`$p<%lO$_R;cWXQO!Q$_!Q![:m![!]$_!^#R$_#R#S;^#S;'S$_;'S;=`$p<%lO$_R<QWXQO!Q$_!Q![8d![!]$_!^#R$_#R#S;{#S;'S$_;'S;=`$p<%lO$_~<oRo~z{<x!P!QBZ!_!`Ct~<{TOz=[z{>c{;'S=[;'S;=`>]<%lO=[~=_TOz=[z{=n{;'S=[;'S;=`>]<%lO=[~=qVOz=[z{=n{!P=[!P!Q>W!Q;'S=[;'S;=`>]<%lO=[~>]OQ~~>`P;=`<%l=[~>fVOz>{z{@U{!P>{!P!Q@n!Q;'S>{;'S;=`@O<%lO>{~?OTOz>{z{?_{;'S>{;'S;=`@O<%lO>{~?bVOz>{z{?_{!P>{!P!Q?w!Q;'S>{;'S;=`@O<%lO>{~@OOR~Q~~@RP;=`<%l>{~@XVOz>{z{?_{!P>{!P!Q@n!Q;'S>{;'S;=`@O<%lO>{~@sTQ~OzASz{Af{;'SAS;'S;=`BT<%lOAS~AVTOzASz{Af{;'SAS;'S;=`BT<%lOAS~AiVOzASz{Af{!PAS!P!QBO!Q;'SAS;'S;=`BT<%lOAS~BTOR~~BWP;=`<%lAS~B`UP~OYBrZ!PBr!P!QCZ!Q;'SBr;'S;=`CT<%lOBr~BwSP~OYBrZ;'SBr;'S;=`CT<%lOBr~CWP;=`<%lBr~CbSR~P~OYCZZ;'SCZ;'S;=`Cn<%lOCZ~CqP;=`<%lCZ~CyO$S~RDQbXQ!WPO!O$_!O!PEY!P!Q$_!Q![FP![!]$_!^!g$_!g!h9a!h!z$_!z!{Gq!{#R$_#R#SGS#S#X$_#X#Y9a#Y#l$_#l#mGq#m;'S$_;'S;=`$p<%lO$_REaYXQ!WPO!Q$_!Q![8d![!]$_!^!g$_!g!h9a!h#X$_#X#Y9a#Y;'S$_;'S;=`$p<%lO$_RFW^XQ!WPO!O$_!O!PEY!P!Q$_!Q![FP![!]$_!^!g$_!g!h9a!h#R$_#R#SGS#S#X$_#X#Y9a#Y;'S$_;'S;=`$p<%lO$_RGXWXQO!Q$_!Q![FP![!]$_!^#R$_#R#SGS#S;'S$_;'S;=`$p<%lO$_RGvYXQO!Q$_!Q![Hf![!]$_!^!c$_!c!iHf!i#T$_#T#ZHf#Z;'S$_;'S;=`$p<%lO$_RHm[XQ!WPO!Q$_!Q![Hf![!]$_!^!c$_!c!iHf!i#R$_#R#SHf#S#T$_#T#ZHf#Z;'S$_;'S;=`$p<%lO$_RIjU#SPXQO!]$_!^!_$_!_!`I|!`;'S$_;'S;=`$p<%lO$_RJTS%oPXQO!]$_!^;'S$_;'S;=`$p<%lO$_~JfOT~RJmUwPXQO!]$_!^!_KP!_!`K}!`;'S$_;'S;=`$p<%lO$_RKWU#iPXQO!]$_!^!_$_!_!`Kj!`;'S$_;'S;=`$p<%lO$_RKqS$XPXQO!]$_!^;'S$_;'S;=`$p<%lO$_RLUSxPXQO!]$_!^;'S$_;'S;=`$p<%lO$_VLiV#}PXQO!]$_!^!_$_!_!`MO!`!aMc!a;'S$_;'S;=`$p<%lO$_RMVSuPXQO!]$_!^;'S$_;'S;=`$p<%lO$_UMjS!USXQO!]$_!^;'S$_;'S;=`$p<%lO$_RM}VyPXQO!]$_!^!_$_!_!`Nd!`!aNw!a;'S$_;'S;=`$p<%lO$_RNkSzPXQO!]$_!^;'S$_;'S;=`$p<%lO$_R! OV#kPXQO!]$_!^!_$_!_!`! e!`!a! x!a;'S$_;'S;=`$p<%lO$_R! lS$YPXQO!]$_!^;'S$_;'S;=`$p<%lO$_R!!PS#mPXQO!]$_!^;'S$_;'S;=`$p<%lO$_R!!dS#yPXQO!]$_!^;'S$_;'S;=`$p<%lO$_V!!wS!VTXQO!]$_!^;'S$_;'S;=`$p<%lO$_R!#[S!|PXQO!]$_!^;'S$_;'S;=`$p<%lO$_R!#oUsPXQO!]$_!^!_$_!_!`!$R!`;'S$_;'S;=`$p<%lO$_R!$YS$WPXQO!]$_!^;'S$_;'S;=`$p<%lO$_V!$m`XQ']TOt$_tu*cu!Q$_!Q![*c![!]$_!^!c$_!c!}*c!}#R$_#R#S*c#S#T$_#T#X*c#X#Y!%o#Y#o*c#o;'S$_;'S;=`$p<%lO$_V!%v`XQ']TOt$_tu*cu!Q$_!Q![*c![!]$_!^!c$_!c!}*c!}#R$_#R#S*c#S#T$_#T#l*c#l#m!&x#m#o*c#o;'S$_;'S;=`$p<%lO$_V!'PbXQ']TOr$_rs!(Xst$_tu*cuw$_wx!,ex!Q$_!Q![*c![!]$_!^!c$_!c!}*c!}#R$_#R#S*c#S#T$_#T#o*c#o;'S$_;'S;=`$p<%lO$_R!(^ZXQOY!(XYZ$_Zr!(Xrs!)Ps!]!(X!]!^!)d!^#O!(X#O#P!+W#P;'S!(X;'S;=`!,_<%lO!(XR!)WSXQ!fPO!]$_!^;'S$_;'S;=`$p<%lO$_P!)gWOY!)dZr!)drs!*Ps#O!)d#O#P!*U#P;'S!)d;'S;=`!+Q<%lO!)dP!*UO!fPP!*XRO;'S!)d;'S;=`!*b;=`O!)dP!*eXOY!)dZr!)drs!*Ps#O!)d#O#P!*U#P;'S!)d;'S;=`!+Q;=`<%l!)d<%lO!)dP!+TP;=`<%l!)dR!+]UXQO!]!(X!]!^!)d!^;'S!(X;'S;=`!+o;=`<%l!)d<%lO!(XR!+rXOY!)dZr!)drs!*Ps#O!)d#O#P!*U#P;'S!)d;'S;=`!+Q;=`<%l!(X<%lO!)dR!,bP;=`<%l!(XR!,jZXQOY!,eYZ$_Zw!,ewx!)Px!]!,e!]!^!-]!^#O!,e#O#P!.z#P;'S!,e;'S;=`!0R<%lO!,eP!-`WOY!-]Zw!-]wx!*Px#O!-]#O#P!-x#P;'S!-];'S;=`!.t<%lO!-]P!-{RO;'S!-];'S;=`!.U;=`O!-]P!.XXOY!-]Zw!-]wx!*Px#O!-]#O#P!-x#P;'S!-];'S;=`!.t;=`<%l!-]<%lO!-]P!.wP;=`<%l!-]R!/PUXQO!]!,e!]!^!-]!^;'S!,e;'S;=`!/c;=`<%l!-]<%lO!,eR!/fXOY!-]Zw!-]wx!*Px#O!-]#O#P!-x#P;'S!-];'S;=`!.t;=`<%l!,e<%lO!-]R!0UP;=`<%l!,eV!0``XQ']TOt$_tu*cu!Q$_!Q![*c![!]$_!^!c$_!c!}*c!}#R$_#R#S*c#S#T$_#T#b*c#b#c!1b#c#o*c#o;'S$_;'S;=`$p<%lO$_V!1i`XQ']TOt$_tu*cu!Q$_!Q![*c![!]$_!^!c$_!c!}*c!}#R$_#R#S*c#S#T$_#T#]*c#]#^!2k#^#o*c#o;'S$_;'S;=`$p<%lO$_V!2r`XQ']TOt$_tu*cu!Q$_!Q![*c![!]$_!^!c$_!c!}*c!}#R$_#R#S*c#S#T$_#T#V*c#V#W!3t#W#o*c#o;'S$_;'S;=`$p<%lO$_V!3{`XQ']TOt$_tu*cu!Q$_!Q![*c![!]$_!^!c$_!c!}*c!}#R$_#R#S*c#S#T$_#T#c*c#c#d!4}#d#o*c#o;'S$_;'S;=`$p<%lO$_V!5U`XQ']TOt$_tu*cu!Q$_!Q![*c![!]$_!^!c$_!c!}*c!}#R$_#R#S*c#S#T$_#T#W*c#W#X!6W#X#o*c#o;'S$_;'S;=`$p<%lO$_V!6_`XQ']TOt$_tu*cu!Q$_!Q![*c![!]$_!^!c$_!c!}*c!}#R$_#R#S*c#S#T$_#T#X*c#X#Y!7a#Y#o*c#o;'S$_;'S;=`$p<%lO$_V!7hbXQ']TOr$_rs!8pst$_tu*cuw$_wx!<|x!Q$_!Q![*c![!]$_!^!c$_!c!}*c!}#R$_#R#S*c#S#T$_#T#o*c#o;'S$_;'S;=`$p<%lO$_R!8uZXQOY!8pYZ$_Zr!8prs!9hs!]!8p!]!^!9{!^#O!8p#O#P!;o#P;'S!8p;'S;=`!<v<%lO!8pR!9oSXQ!gPO!]$_!^;'S$_;'S;=`$p<%lO$_P!:OWOY!9{Zr!9{rs!:hs#O!9{#O#P!:m#P;'S!9{;'S;=`!;i<%lO!9{P!:mO!gPP!:pRO;'S!9{;'S;=`!:y;=`O!9{P!:|XOY!9{Zr!9{rs!:hs#O!9{#O#P!:m#P;'S!9{;'S;=`!;i;=`<%l!9{<%lO!9{P!;lP;=`<%l!9{R!;tUXQO!]!8p!]!^!9{!^;'S!8p;'S;=`!<W;=`<%l!9{<%lO!8pR!<ZXOY!9{Zr!9{rs!:hs#O!9{#O#P!:m#P;'S!9{;'S;=`!;i;=`<%l!8p<%lO!9{R!<yP;=`<%l!8pR!=RZXQOY!<|YZ$_Zw!<|wx!9hx!]!<|!]!^!=t!^#O!<|#O#P!?c#P;'S!<|;'S;=`!@j<%lO!<|P!=wWOY!=tZw!=twx!:hx#O!=t#O#P!>a#P;'S!=t;'S;=`!?]<%lO!=tP!>dRO;'S!=t;'S;=`!>m;=`O!=tP!>pXOY!=tZw!=twx!:hx#O!=t#O#P!>a#P;'S!=t;'S;=`!?];=`<%l!=t<%lO!=tP!?`P;=`<%l!=tR!?hUXQO!]!<|!]!^!=t!^;'S!<|;'S;=`!?z;=`<%l!=t<%lO!<|R!?}XOY!=tZw!=twx!:hx#O!=t#O#P!>a#P;'S!=t;'S;=`!?];=`<%l!<|<%lO!=tR!@mP;=`<%l!<|V!@wSaTXQO!]$_!^;'S$_;'S;=`$p<%lO$_R!A[WrPXQO!]$_!^!_$_!_!`!At!`#p$_#p#q!BX#q;'S$_;'S;=`$p<%lO$_R!A{S$VPXQO!]$_!^;'S$_;'S;=`$p<%lO$_R!B`S#vPXQO!]$_!^;'S$_;'S;=`$p<%lO$_R!BsSePXQO!]$_!^;'S$_;'S;=`$p<%lO$_R!CWStPXQO!]$_!^;'S$_;'S;=`$p<%lO$_",
		tokenizers: [
			0,
			1,
			2
		],
		topRules: { "SourceFile": [0, 4] },
		specialized: [{
			term: 289,
			get: (value, stack) => specializeElementary(value, stack) << 1,
			external: specializeElementary
		}, {
			term: 289,
			get: (value) => spec_identifier$1[value] || -1
		}],
		tokenPrec: 9324
	});
	// lezer/index.mjs
	const solidityLanguage = LRLanguage.define({
		name: "solidity",
		parser: parser$1.configure({ props: [indentNodeProp.add({ "ContractBody Block YulBlock ParameterList ArgumentList": delimitedIndent({ closing: "}" }) }), foldNodeProp.add({ "ContractBody Block YulBlock": foldInside })] }),
		languageData: {
			commentTokens: {
				line: "//",
				block: {
					open: "/*",
					close: "*/"
				}
			},
			closeBrackets: { brackets: [
				"(",
				"[",
				"{",
				"'",
				"\""
			] },
			indentOnInput: /^\s*\}$/
		}
	});
	function solidity() {
		return new LanguageSupport(solidityLanguage);
	}
	// node_modules/@lezer/javascript/dist/index.js
	const noSemi = 317;
	const noSemiType = 318;
	const incdec = 1;
	const incdecPrefix = 2;
	const questionDot = 3;
	const JSXStartTag = 4;
	const insertSemi = 319;
	const spaces = 321;
	const newline = 322;
	const LineComment = 5;
	const BlockComment = 6;
	const Dialect_jsx = 0;
	const space = [
		9,
		10,
		11,
		12,
		13,
		32,
		133,
		160,
		5760,
		8192,
		8193,
		8194,
		8195,
		8196,
		8197,
		8198,
		8199,
		8200,
		8201,
		8202,
		8232,
		8233,
		8239,
		8287,
		12288
	];
	const braceR = 125;
	const semicolon = 59;
	const slash = 47;
	const star = 42;
	const plus = 43;
	const minus = 45;
	const lt = 60;
	const comma = 44;
	const question = 63;
	const dot = 46;
	const bracketL = 91;
	const trackNewline = new ContextTracker({
		start: false,
		shift(context, term) {
			return term == LineComment || term == BlockComment || term == spaces ? context : term == newline;
		},
		strict: false
	});
	const insertSemicolon = new ExternalTokenizer((input, stack) => {
		let { next } = input;
		if (next == braceR || next == -1 || stack.context) input.acceptToken(insertSemi);
	}, {
		contextual: true,
		fallback: true
	});
	const noSemicolon = new ExternalTokenizer((input, stack) => {
		let { next } = input, after;
		if (space.indexOf(next) > -1) return;
		if (next == slash && ((after = input.peek(1)) == slash || after == star)) return;
		if (next != braceR && next != semicolon && next != -1 && !stack.context) input.acceptToken(noSemi);
	}, { contextual: true });
	const noSemicolonType = new ExternalTokenizer((input, stack) => {
		if (input.next == bracketL && !stack.context) input.acceptToken(noSemiType);
	}, { contextual: true });
	const operatorToken = new ExternalTokenizer((input, stack) => {
		let { next } = input;
		if (next == plus || next == minus) {
			input.advance();
			if (next == input.next) {
				input.advance();
				let mayPostfix = !stack.context && stack.canShift(incdec);
				input.acceptToken(mayPostfix ? incdec : incdecPrefix);
			}
		} else if (next == question && input.peek(1) == dot) {
			input.advance();
			input.advance();
			if (input.next < 48 || input.next > 57) input.acceptToken(questionDot);
		}
	}, { contextual: true });
	function identifierChar(ch, start) {
		return ch >= 65 && ch <= 90 || ch >= 97 && ch <= 122 || ch == 95 || ch >= 192 || !start && ch >= 48 && ch <= 57;
	}
	const jsx = new ExternalTokenizer((input, stack) => {
		if (input.next != lt || !stack.dialectEnabled(Dialect_jsx)) return;
		input.advance();
		if (input.next == slash) return;
		let back = 0;
		while (space.indexOf(input.next) > -1) {
			input.advance();
			back++;
		}
		if (identifierChar(input.next, true)) {
			input.advance();
			back++;
			while (identifierChar(input.next, false)) {
				input.advance();
				back++;
			}
			while (space.indexOf(input.next) > -1) {
				input.advance();
				back++;
			}
			if (input.next == comma) return;
			for (let i = 0;; i++) {
				if (i == 7) {
					if (!identifierChar(input.next, true)) return;
					break;
				}
				if (input.next != "extends".charCodeAt(i)) break;
				input.advance();
				back++;
			}
		}
		input.acceptToken(JSXStartTag, -back);
	});
	const jsHighlight = styleTags({
		"get set async static": tags.modifier,
		"for while do if else switch try catch finally return throw break continue default case defer": tags.controlKeyword,
		"in of await yield void typeof delete instanceof as satisfies": tags.operatorKeyword,
		"let var const using function class extends": tags.definitionKeyword,
		"import export from": tags.moduleKeyword,
		"with debugger new": tags.keyword,
		TemplateString: tags.special(tags.string),
		super: tags.atom,
		BooleanLiteral: tags.bool,
		this: tags.self,
		null: tags.null,
		Star: tags.modifier,
		VariableName: tags.variableName,
		"CallExpression/VariableName TaggedTemplateExpression/VariableName": tags.function(tags.variableName),
		VariableDefinition: tags.definition(tags.variableName),
		Label: tags.labelName,
		PropertyName: tags.propertyName,
		PrivatePropertyName: tags.special(tags.propertyName),
		"CallExpression/MemberExpression/PropertyName": tags.function(tags.propertyName),
		"FunctionDeclaration/VariableDefinition": tags.function(tags.definition(tags.variableName)),
		"ClassDeclaration/VariableDefinition": tags.definition(tags.className),
		"NewExpression/VariableName": tags.className,
		PropertyDefinition: tags.definition(tags.propertyName),
		PrivatePropertyDefinition: tags.definition(tags.special(tags.propertyName)),
		UpdateOp: tags.updateOperator,
		"LineComment Hashbang": tags.lineComment,
		BlockComment: tags.blockComment,
		Number: tags.number,
		String: tags.string,
		Escape: tags.escape,
		ArithOp: tags.arithmeticOperator,
		LogicOp: tags.logicOperator,
		BitOp: tags.bitwiseOperator,
		CompareOp: tags.compareOperator,
		RegExp: tags.regexp,
		Equals: tags.definitionOperator,
		Arrow: tags.function(tags.punctuation),
		": Spread": tags.punctuation,
		"( )": tags.paren,
		"[ ]": tags.squareBracket,
		"{ }": tags.brace,
		"InterpolationStart InterpolationEnd": tags.special(tags.brace),
		".": tags.derefOperator,
		", ;": tags.separator,
		"@": tags.meta,
		TypeName: tags.typeName,
		TypeDefinition: tags.definition(tags.typeName),
		"type enum interface implements namespace module declare": tags.definitionKeyword,
		"abstract global Privacy readonly override": tags.modifier,
		"is keyof unique infer asserts": tags.operatorKeyword,
		JSXAttributeValue: tags.attributeValue,
		JSXText: tags.content,
		"JSXStartTag JSXStartCloseTag JSXSelfCloseEndTag JSXEndTag": tags.angleBracket,
		"JSXIdentifier JSXNameSpacedName": tags.tagName,
		"JSXAttribute/JSXIdentifier JSXAttribute/JSXNameSpacedName": tags.attributeName,
		"JSXBuiltin/JSXIdentifier": tags.standard(tags.tagName)
	});
	const spec_identifier = {
		__proto__: null,
		export: 20,
		as: 25,
		from: 33,
		default: 36,
		async: 41,
		function: 42,
		in: 52,
		out: 55,
		const: 56,
		extends: 60,
		this: 64,
		true: 72,
		false: 72,
		null: 84,
		void: 88,
		typeof: 92,
		super: 108,
		new: 142,
		delete: 154,
		yield: 163,
		await: 167,
		class: 172,
		public: 237,
		private: 237,
		protected: 237,
		readonly: 239,
		instanceof: 258,
		satisfies: 261,
		import: 294,
		keyof: 351,
		unique: 355,
		infer: 361,
		asserts: 397,
		is: 399,
		abstract: 419,
		implements: 421,
		type: 423,
		let: 426,
		var: 428,
		using: 431,
		interface: 437,
		enum: 441,
		namespace: 447,
		module: 449,
		declare: 453,
		global: 457,
		defer: 473,
		for: 478,
		of: 487,
		while: 490,
		with: 494,
		do: 498,
		if: 502,
		else: 504,
		switch: 508,
		case: 514,
		try: 520,
		catch: 524,
		finally: 528,
		return: 532,
		throw: 536,
		break: 540,
		continue: 544,
		debugger: 548
	};
	const spec_word = {
		__proto__: null,
		async: 129,
		get: 131,
		set: 133,
		declare: 195,
		public: 197,
		private: 197,
		protected: 197,
		static: 199,
		abstract: 201,
		override: 203,
		readonly: 209,
		accessor: 211,
		new: 403
	};
	const spec_LessThan = {
		__proto__: null,
		"<": 193
	};
	const parser = LRParser.deserialize({
		version: 14,
		states: "$G`Q%TQlOOO%[QlOOO'_QpOOP(lO`OOO*zQ!0MxO'#CiO+RO#tO'#CjO+aO&jO'#CjO+oO#@ItO'#DaO.QQlO'#DgO.bQlO'#DrO%[QlO'#DzO0fQlO'#ESOOQ!0Lf'#E['#E[O1PQ`O'#EXOOQO'#Ep'#EpOOQO'#Im'#ImO1XQ`O'#GtO1dQ`O'#EoO1iQ`O'#EoO3hQ!0MxO'#JsO6[Q!0MxO'#JtO6uQ`O'#F^O6zQ,UO'#FuOOQ!0Lf'#Fg'#FgO7VO7dO'#FgO9XQMhO'#F}O9`Q`O'#F|OOQ!0Lf'#Jt'#JtOOQ!0Lb'#Js'#JsO9eQ`O'#GxOOQ['#Ka'#KaO9pQ`O'#IZO9uQ!0LrO'#I[OOQ['#Ja'#JaOOQ['#I`'#I`Q`QlOOQ`QlOOO9}Q!L^O'#DvO:UQlO'#EOO:]QlO'#EQO9kQ`O'#GtO:dQMhO'#CoO:rQ`O'#EnO:}Q`O'#EzO;hQMhO'#FfO;xQ`O'#GtOOQO'#Kb'#KbO;}Q`O'#KbO<]Q`O'#G|O<]Q`O'#G}O<]Q`O'#HPO<bQ`O'#HSO=_Q`O'#HVO>vQ`O'#CeO?WQ`O'#HdO?`Q`O'#HjO?`Q`O'#HlO`QlO'#HnO?`Q`O'#HpO?`Q`O'#HsO?eQ`O'#HyO?jQ!0LsO'#IPO%[QlO'#IRO?uQ!0LsO'#ITO@QQ!0LsO'#IVO9uQ!0LrO'#IXO@]Q!0MxO'#CiOA_QpO'#DlQOQ`OOO%[QlO'#EQOAuQ`O'#ETO:dQMhO'#EnOBQQ`O'#EnOB]Q!bO'#FfOOQ['#Cg'#CgOOQ!0Lb'#Dq'#DqOOQ!0Lb'#Jw'#JwO%[QlO'#JwOOQO'#Jz'#JzOOQO'#Ii'#IiOC]QpO'#EgOOQ!0Lb'#Ef'#EfOOQ!0Lb'#KO'#KOODXQ!0MSO'#EgODcQpO'#EWOOQO'#Jy'#JyODwQpO'#JzOFUQpO'#EWODcQpO'#EgPFcO&2DjO'#CbPOOO)CEO)CEOOOOO'#Ia'#IaOFnO#tO,59UOOQ!0Lh,59U,59UOOOO'#Ib'#IbOF|O&jO,59UOG[Q!L^O'#DcOOOO'#Id'#IdOGcO#@ItO,59{OOQ!0Lf,59{,59{OGqQlO'#IeOHUQ`O'#JuOJTQ!fO'#JuO+}QlO'#JuOJ[Q`O,5:ROJuQ`O'#EpOKPQ`O'#KUOK[Q`O'#KTOK[Q`O'#KTOKdQ`O,5;^OKiQ`O'#KSOOQ!0Ln,5:^,5:^OKpQlO,5:^OMnQ!0MxO,5:fON_Q`O,5:nONdQ!0LrO'#KRON{Q`O'#KQO9eQ`O'#KQO! aQ`O'#KQO! iQ`O,5;]O! nQ`O'#KQO!#sQ!fO'#JtOOQ!0Lh'#Ci'#CiO%[QlO'#ESO!$cQ!fO,5:sOOQS'#J{'#J{OOQO-E<k-E<kO9kQ`O,5=`O!$yQ`O,5=`O!%OQlO,5;ZO!'RQMhO'#EkO!(lQ`O,5;ZO!(qQlO'#DyO!({QpO,5;eO!)TQpO,5;eO%[QlO,5;eOOQ['#FU'#FUOOQ['#FW'#FWO%[QlO,5;fO%[QlO,5;fO%[QlO,5;fO%[QlO,5;fO%[QlO,5;fO%[QlO,5;fO%[QlO,5;fO%[QlO,5;fO%[QlO,5;fO%[QlO,5;fOOQ['#F['#F[O!)cQlO,5;uOOQ!0Lf,5;z,5;zOOQ!0Lf,5;{,5;{OOQ!0Lf,5;},5;}O%[QlO'#IqO!+fQ!0LrO,5<jO%[QlO,5;fO!'RQMhO,5;fO!,TQMhO,5;fO!-uQMhO'#E^O%[QlO,5;xOOQ!0Lf,5;|,5;|O!-|Q,UO'#FkO!.yQ,UO'#KZO!.eQ,UO'#KZO!/QQ,UO'#KZOOQO'#KZ'#KZO!/fQ,UO,5<TOOOW,5<a,5<aO!/wQlO'#FwOOOW'#Ip'#IpO7VO7dO,5<RO!0OQ,UO'#FyOOQ!0Lf,5<R,5<RO!0oQ$IUO'#CyOOQ!0Lh'#C}'#C}O!1SO#@ItO'#DRO!1pQMjO,5<fO!1wQ`O,5<iO!3aQ(CWO'#GYO!3qQ`O'#GZO!3vQ`O'#GZO!5fQ(CWO'#G_O!6kQpO'#GcOOQO'#Go'#GoO!,[QMhO'#GnOOQO'#Gq'#GqO!,[QMhO'#GpO!7^Q$IUO'#JmOOQ!0Lh'#Jm'#JmO!7hQ`O'#JlO!7vQ`O'#JkO!8OQ`O'#CuOOQ!0Lh'#C{'#C{O!8aQ`O'#C}OOQ!0Lh'#DV'#DVOOQ!0Lh'#DX'#DXO!8fQ`O,5<fO1SQ`O'#DZO!,[QMhO'#GQO!,[QMhO'#GSO!8nQ`O'#GUO!8sQ`O'#GVO!3vQ`O'#G]O!,[QMhO'#GbO<]Q`O'#JlO!8xQ`O'#EqO!9gQ`O,5<hOOQ!0Lb'#Cr'#CrO!9oQ`O'#ErO!:iQpO'#EsOOQ!0Lb'#KS'#KSO!:pQ!0LrO'#KcO9uQ!0LrO,5=dO`QlO,5>uOOQ['#Ji'#JiOOQ[,5>v,5>vOOQ[-E<^-E<^O!<oQ!0MxO,5:bO!=cQpO,5:`O!?_Q!0MxO,5:jO%[QlO,5:jO!AuQ!0MxO,5:lOOQO,5@|,5@|O!BfQMhO,5=`O!BtQ!0LrO'#JjO9`Q`O'#JjO!CVQ!0LrO,59ZO!CbQpO,59ZO!CjQMhO,59ZO:dQMhO,59ZO!CuQ`O,5;ZO!C}Q`O'#HcO!DcQ`O'#KfO%[QlO,5<OO!=cQpO,5<QO!DkQ`O,5={O!DpQ`O,5={O!DuQ`O,5={O!ETQ`O,5={O9uQ!0LrO,5={O<]Q`O,5=kOOQO'#Cy'#CyO!E[QpO,5=hO!EdQMhO,5=iO!EoQ`O,5=kO!EtQ!bO,5=nO!E|Q`O'#KbO?eQ`O'#HXO9kQ`O'#HZO!FRQ`O'#HZO:dQMhO'#H]O!FWQ`O'#H]OOQ[,5=q,5=qO!F]Q`O'#H^O!FnQ`O'#CoO!FsQ`O,59PO!F}Q`O,59PO!ISQlO,59POOQ[,59P,59PO!IdQ!0LrO,59PO%[QlO,59PO!KoQlO'#HfOOQ['#Hg'#HgOOQ['#Hh'#HhO`QlO,5>OO!LVQ`O,5>OO`QlO,5>UO`QlO,5>WO!L[Q`O,5>YO`QlO,5>[O!LaQ`O,5>_O!LfQlO,5>eOOQ[,5>k,5>kO%[QlO,5>kO9uQ!0LrO,5>mOOQ[,5>o,5>oO#!pQ`O,5>oOOQ[,5>q,5>qO#!pQ`O,5>qOOQ[,5>s,5>sO##^QpO'#D_O%[QlO'#JwO##hQpO'#JwO#$SQpO'#DmO#$eQpO'#DmO#&vQlO'#DmO#&}Q`O'#JvO#'VQ`O,5:WO#'[Q`O'#EtO#'gQ`O'#EtO#'lQ`O'#KVO#'tQ`O,5;_O#'yQpO'#DmO#(WQpO'#EVOOQ!0Lf,5:o,5:oO%[QlO,5:oO#(_Q`O,5:oO?eQ`O,5;YO!CbQpO,5;YO!CjQMhO,5;YO:dQMhO,5;YO#(gQ`O,5@cO#(lQ07dO,5:sOOQO-E<g-E<gO#)rQ!0MSO,5;RODcQpO,5:rO#)|QpO,5:rODcQpO,5;RO!CVQ!0LrO,5:rOOQ!0Lb'#Ej'#EjOOQO,5;R,5;RO%[QlO,5;RO#*ZQ!0LrO,5;RO#*fQ!0LrO,5;RO!CbQpO,5:rOOQO,5;X,5;XO#*tQ!0LrO,5;RPOOO'#I_'#I_P#+YO&2DjO,58|POOO,58|,58|OOOO-E<_-E<_OOQ!0Lh1G.p1G.pOOOO-E<`-E<`OOOO,59},59}O#+eQ!bO,59}OOOO-E<b-E<bOOQ!0Lf1G/g1G/gO#+jQ!fO,5?PO+}QlO,5?POOQO,5?V,5?VO#+tQlO'#IeOOQO-E<c-E<cO#,RQ`O,5@aO#,ZQ!fO,5@aO#,bQ`O,5@oOOQ!0Lf1G/m1G/mO%[QlO,5@pO#,jQ`O'#IkOOQO-E<i-E<iO#,bQ`O,5@oOOQ!0Lb1G0x1G0xOOQ!0Ln1G/x1G/xOOQ!0Ln1G0Y1G0YO%[QlO,5@mO#-OQ!0LrO,5@mO#-aQ!0LrO,5@mO#-hQ`O,5@lO9eQ`O,5@lO#-pQ`O,5@lO#.OQ`O'#InO#-hQ`O,5@lOOQ!0Lb1G0w1G0wO!({QpO,5:uO!)WQpO,5:uOOQS,5:w,5:wO#.pQdO,5:wO#.xQMhO1G2zO9kQ`O1G2zOOQ!0Lf1G0u1G0uO#/WQ!0MxO1G0uO#0]Q!0MvO,5;VOOQ!0Lh'#GX'#GXO#0yQ!0MzO'#JmO!%OQlO1G0uO#3UQ!fO'#JxO%[QlO'#JxO#3`Q`O,5:eOOQ!0Lh'#D_'#D_OOQ!0Lf1G1P1G1PO%[QlO1G1POOQ!0Lf1G1g1G1gO#3eQ`O1G1PO#5yQ!0MxO1G1QO#6QQ!0MxO1G1QO#8hQ!0MxO1G1QO#8oQ!0MxO1G1QO#;VQ!0MxO1G1QO#=mQ!0MxO1G1QO#=tQ!0MxO1G1QO#={Q!0MxO1G1QO#@cQ!0MxO1G1QO#@jQ!0MxO1G1QO#BwQ?MtO'#CiO#DrQ?MtO1G1aO#DyQ?MtO'#JtO#E^Q!0MxO,5?]OOQ!0Lb-E<o-E<oO#GkQ!0MxO1G1QO#HhQ!0MzO1G1QOOQ!0Lf1G1Q1G1QO#IkQMjO'#J}O#IuQ`O,5:xO#IzQ!0MxO1G1dO#JnQ,UO,5<XO#JvQ,UO,5<YO#KOQ,UO'#FpO#KgQ`O'#FoOOQO'#K['#K[OOQO'#Io'#IoO#KlQ,UO1G1oOOQ!0Lf1G1o1G1oOOOW1G1z1G1zO#K}Q?MtO'#JsO#LXQ`O,5<cO!)cQlO,5<cOOOW-E<n-E<nOOQ!0Lf1G1m1G1mO#L^QpO'#KZOOQ!0Lf,5<e,5<eO#LfQpO,5<eO#LkQMhO'#DTOOOO'#Ic'#IcO#LrO#@ItO,59mOOQ!0Lh,59m,59mO%[QlO1G2QO!8sQ`O'#IsO#L}Q`O,5<{OOQ!0Lh,5<x,5<xO!,[QMhO'#IvO#MkQMjO,5=YO!,[QMhO'#IxO#N^QMjO,5=[O!'RQMhO,5=^OOQO1G2T1G2TO#NhQ!dO'#CrO#N{Q(CWO'#ErOOQO'#KW'#KWO$!TQpO'#GcO$!kQ!dO,5<tO$!rQ`O'#K^O9eQ`O'#K^O$#QQ`O,5<vO$#hQ!dO'#C{O!,[QMhO,5<uO$#rQ`O'#G[O$$WQ`O,5<uO$$]Q!dO'#GXO$$jQ!dO'#K_O$$tQ`O'#K_O!'RQMhO'#K_O$$yQ`O,5<yO$%OQlO'#JwO$%YQpO'#GdO#$eQpO'#GdO$%kQ`O'#GhO!3vQ`O'#GlO$%pQ!0LrO'#IuO$%{QpO,5<}OOQ!0Lp,5<},5<}O$&SQpO'#GdO$&aQpO'#GeO$&rQpO'#GeO$&wQMjO,5=YO$'XQMjO,5=[OOQ!0Lh,5=_,5=_O!,[QMhO,5@WO!,[QMhO,5@WO$'iQ`O'#IzO$'}Q`O,5@VO$(VQ`O,59aOOQ!0Lh,59i,59iO$([Q`O,5@WO$)[Q$IYO,59uOOQ!0Lh'#Jq'#JqO$)}QMjO,5<lO$*pQMjO,5<nO<eQ`O,5<pOOQ!0Lh,5<q,5<qO$*zQ`O,5<wO$+PQMjO,5<|O$+aQ`O'#KQO!%OQlO1G2SO$+fQ`O1G2SO9eQ`O'#KTO$+kQ`O'#D_O9eQ`O'#EtO%[QlO'#EtO9eQ`O'#I|O$+yQ!0LrO,5@}OOQ[1G3O1G3OOOQ[1G4a1G4aOOQ!0Lf1G/|1G/|OOQ!0Lf1G/z1G/zO$-{Q!0MxO1G0UOOQ[1G2z1G2zO!'RQMhO1G2zO%[QlO1G2zO#.{Q`O1G2zO$0PQMhO'#EkOOQ!0Lb,5@U,5@UO$0^Q!0LrO,5@UOOQ[1G.u1G.uO!CVQ!0LrO1G.uO!CbQpO1G.uO!CjQMhO1G.uO$0oQ`O1G0uO$0tQ`O'#CiO$1PQ`O'#KgO$1XQ`O,5=}O$1^Q`O'#KgO$1cQ`O'#KgO$1qQ`O'#JSO$2PQ`O,5AQO$2XQ!fO1G1jOOQ!0Lf1G1l1G1lO9kQ`O1G3gO<eQ`O1G3gO$2`Q`O1G3gO$2eQ`O1G3gO!DuQ`O1G3gO9uQ!0LrO1G3gOOQ[1G3g1G3gO!EoQ`O1G3VO!'RQMhO1G3SO$2jQ`O1G3SOOQ[1G3T1G3TO!'RQMhO1G3TO$2oQ`O1G3TO$2wQpO'#HROOQ[1G3V1G3VO!6fQpO'#JOO!EtQ!bO1G3YOOQ[1G3Y1G3YOOQ[,5=s,5=sO$3PQMhO,5=uO9kQ`O,5=uO$%kQ`O,5=wO9`Q`O,5=wO!CbQpO,5=wO!CjQMhO,5=wO:dQMhO,5=wO$3_Q`O'#KeO$3jQ`O,5=xOOQ[1G.k1G.kO$3oQ!0LrO1G.kO<eQ`O1G.kO$3zQ`O1G.kO9uQ!0LrO1G.kO$6SQ!fO,5ASO$6aQ`O,5ASO9eQ`O,5ASO$6lQlO,5>QO$6sQ`O,5>QOOQ[1G3j1G3jO`QlO1G3jOOQ[1G3p1G3pOOQ[1G3r1G3rO?`Q`O1G3tO$6xQlO1G3vO$:|QlO'#HuOOQ[1G3y1G3yO$;ZQ`O'#H{O?eQ`O'#H}OOQ[1G4P1G4PO$;cQlO1G4PO9uQ!0LrO1G4VOOQ[1G4X1G4XOOQ!0Lb'#G`'#G`O9uQ!0LrO1G4ZO9uQ!0LrO1G4]O$?jQ`O,5@cO9eQ`O,5;`O?eQ`O,5:XO!)cQlO,5:XO!CbQpO,5:XO$?oQ?MtO,5:XOOQO,5;`,5;`O$?yQpO'#IfO$@aQ`O,5@bOOQ!0Lf1G/r1G/rO!)cQlO,5;`O$@iQpO'#IlO$@sQ`O,5@qOOQ!0Lb1G0y1G0yO#$eQpO,5:XOOQO'#Ih'#IhO$@{QpO,5:qOOQ!0Ln,5:q,5:qO#(bQ`O1G0ZOOQ!0Lf1G0Z1G0ZO%[QlO1G0ZOOQ!0Lf1G0t1G0tO?eQ`O1G0tO!CbQpO1G0tO!CjQMhO1G0tOOQ!0Lb1G5}1G5}O!CVQ!0LrO1G0^OOQO1G0m1G0mO%[QlO1G0mO$ASQ!0LrO1G0mO$A_Q!0LrO1G0mO!CbQpO1G0^ODcQpO1G0^O$AmQ!0LrO1G0mOOQO1G0^1G0^O$BRQ!0MxO1G0mPOOO-E<]-E<]POOO1G.h1G.hOOOO1G/i1G/iO$B]Q!bO,5<jO$BeQ!fO1G4kOOQO1G4q1G4qO%[QlO,5?PO$BoQ`O1G5{O$BwQ`O1G6ZO$CPQ!fO1G6[O9eQ`O,5?VO$CZQ!0MxO1G6XO%[QlO1G6XO$CkQ!0LrO1G6XO$C|Q`O1G6WO$C|Q`O1G6WO9eQ`O1G6WO$DUQ`O,5?YO9eQ`O,5?YOOQO,5?Y,5?YO$DjQ`O,5?YO$+aQ`O,5?YOOQO-E<l-E<lOOQS1G0a1G0aOOQS1G0c1G0cO#.sQ`O1G0cOOQ[7+(f7+(fO!'RQMhO7+(fO%[QlO7+(fO$DxQ`O7+(fO$ETQMhO7+(fO$EcQ!0MzO,5=YO$GnQ!0MzO,5=[O$IyQ!0MzO,5=YO$L[Q!0MzO,5=[O$NmQ!0MzO,59uO%!rQ!0MzO,5<lO%$}Q!0MzO,5<nO%'YQ!0MzO,5<|OOQ!0Lf7+&a7+&aO%)kQ!0MxO7+&aO%*_QlO'#IgO%*lQ`O,5@dO%*tQ!fO,5@dOOQ!0Lf1G0P1G0PO%+OQ`O7+&kOOQ!0Lf7+&k7+&kO%+TQ?MtO,5:fO%[QlO7+&{O%+_Q?MtO,5:bO%+lQ?MtO,5:jO%+vQ?MtO,5:lO%,QQMhO'#IjO%,[Q`O,5@iOOQ!0Lh1G0d1G0dOOQO1G1s1G1sOOQO1G1t1G1tO%,dQ!jO,5<[O!)cQlO,5<ZOOQO-E<m-E<mOOQ!0Lf7+'Z7+'ZOOOW7+'f7+'fOOOW1G1}1G1}O%,oQ`O1G1}OOQ!0Lf1G2P1G2POOOO,59o,59oO%,tQ!dO,59oOOOO-E<a-E<aOOQ!0Lh1G/X1G/XO%,{Q!0MxO7+'lOOQ!0Lh,5?_,5?_O%-oQMhO1G2gP%-vQ`O'#IsPOQ!0Lh-E<q-E<qO%.dQMjO,5?bOOQ!0Lh-E<t-E<tO%/VQMjO,5?dOOQ!0Lh-E<v-E<vO%/aQ!dO1G2xO%/hQ!dO'#CrO%0OQMhO'#KTO$%OQlO'#JwOOQ!0Lh1G2`1G2`O%0YQ`O'#IrO%0qQ`O,5@xO%0qQ`O,5@xO%0yQ`O,5@xO%1UQ`O,5@xOOQO1G2b1G2bO%1dQMjO1G2aO$+aQ`O'#K^O!,[QMhO1G2aO%1tQ(CWO'#ItO%2RQ`O,5@yO!'RQMhO,5@yO%2ZQ!dO,5@yOOQ!0Lh1G2e1G2eO%4kQ!fO'#CiO%4uQ`O,5=QOOQ!0Lb,5=O,5=OO%4}QpO,5=OOOQ!0Lb,5=P,5=PODSQ`O,5=OO%5YQpO,5=OOOQ!0Lb,5=S,5=SO$+aQ`O,5=WOOQO,5?a,5?aOOQO-E<s-E<sOOQ!0Lp1G2i1G2iO#$eQpO,5=OO$%OQlO,5=QO%5hQ`O,5=PO%5sQpO,5=PO!,[QMhO'#IvO%6mQMjO1G2tO!,[QMhO'#IxO%7`QMjO1G2vO%7jQMjO1G5rO%7tQMjO1G5rOOQO,5?f,5?fOOQO-E<x-E<xOOQO1G.{1G.{O!,[QMhO1G5rO!,[QMhO1G5rO!=cQpO,59wO%[QlO,59wOOQ!0Lh,5<k,5<kO%8RQ`O1G2[O!,[QMhO1G2cO%8WQ!0MxO7+'nOOQ!0Lf7+'n7+'nO!%OQlO7+'nO%8zQ`O,5;`OOQ!0Lb,5?h,5?hOOQ!0Lb-E<z-E<zO%9PQ!dO'#K`O#(bQ`O7+(fO4UQ!fO7+(fO$D{Q`O7+(fO%9ZQ!0MvO'#CiO%9nQ!0MvO,5=TO%:RQ`O,5=TO%:ZQ`O,5=TOOQ!0Lb1G5p1G5pOOQ[7+$a7+$aO!CVQ!0LrO7+$aO!CbQpO7+$aO!%OQlO7+&aO%:`Q`O'#JRO%:wQ`O,5AROOQO1G3i1G3iO9kQ`O,5ARO%:wQ`O,5ARO%;PQ`O,5AROOQO,5?n,5?nOOQO-E=Q-E=QOOQ!0Lf7+'U7+'UO%;UQ`O7+)RO9uQ!0LrO7+)RO9kQ`O7+)RO<eQ`O7+)RO%;ZQ`O7+)ROOQ[7+)R7+)ROOQ[7+(q7+(qO%;`Q!0MvO7+(nO!'RQMhO7+(nO!EjQ`O7+(oOOQ[7+(o7+(oO!'RQMhO7+(oO%;jQ`O'#KdO%;uQ`O,5=mOOQO,5?j,5?jOOQO-E<|-E<|OOQ[7+(t7+(tO%=XQpO'#H[OOQ[1G3a1G3aO!'RQMhO1G3aO%[QlO1G3aO%=`Q`O1G3aO%=kQMhO1G3aO9uQ!0LrO1G3cO$%kQ`O1G3cO9`Q`O1G3cO!CbQpO1G3cO!CjQMhO1G3cO%=yQ`O'#JQO%>_Q`O,5APO%>gQpO,5APOOQ!0Lb1G3d1G3dOOQ[7+$V7+$VO<eQ`O7+$VO9uQ!0LrO7+$VO%>rQ`O7+$VO%[QlO1G6nO%[QlO1G6oO%>wQ!0LrO'#KWO%?cQ`O1G6nO%?kQlO1G3lO%?rQ`O1G3lO%?wQlO1G3lOOQ[7+)U7+)UO9uQ!0LrO7+)`O`QlO7+)bOOQ['#Kj'#KjOOQ['#JT'#JTO%@OQlO,5>aOOQ[,5>a,5>aO%[QlO'#HvO%@]Q`O'#HxOOQ[,5>g,5>gO9eQ`O,5>gOOQ[,5>i,5>iOOQ[7+)k7+)kOOQ[7+)q7+)qOOQ[7+)u7+)uOOQ[7+)w7+)wO%@bQpO1G5}O%@|Q`O1G0zOOQO1G/s1G/sO%AXQ?MtO1G/sO?eQ`O1G/sO!)cQlO'#DmOOQO,5?Q,5?QOOQO-E<d-E<dO%AcQ?MtO1G0zOOQO,5?W,5?WOOQO-E<j-E<jO!CbQpO1G/sOOQO-E<f-E<fOOQ!0Ln1G0]1G0]OOQ!0Lf7+%u7+%uO#(bQ`O7+%uOOQ!0Lf7+&`7+&`O?eQ`O7+&`O!CbQpO7+&`OOQO7+%x7+%xO$BRQ!0MxO7+&XOOQO7+&X7+&XO%[QlO7+&XO%AmQ!0LrO7+&XO!CVQ!0LrO7+%xO!CbQpO7+%xO%AxQ!0LrO7+&XO%BWQ!0MxO7++sO%[QlO7++sO%BhQ`O7++rO%BhQ`O7++rOOQO1G4t1G4tO9eQ`O1G4tO%BpQ`O1G4tOOQS7+%}7+%}O#(bQ`O<<LQO4UQ!fO<<LQO%COQ`O<<LQOOQ[<<LQ<<LQO!'RQMhO<<LQO%[QlO<<LQO%CWQ`O<<LQO%CcQ!0MzO,5?bO%EnQ!0MzO,5?dO%GyQ!0MzO1G2aO%J[Q!0MzO1G2tO%LgQ!0MzO1G2vO%NrQ!fO,5?RO%[QlO,5?ROOQO-E<e-E<eO%N|Q`O1G6OOOQ!0Lf<<JV<<JVO& UQ?MtO1G0uO&#]Q?MtO1G1QO&#dQ?MtO1G1QO&%eQ?MtO1G1QO&%lQ?MtO1G1QO&'mQ?MtO1G1QO&)nQ?MtO1G1QO&)uQ?MtO1G1QO&)|Q?MtO1G1QO&+}Q?MtO1G1QO&,UQ?MtO1G1QO&,]Q!0MxO<<JgO&.TQ?MtO1G1QO&/QQ?MvO1G1QO&0TQ?MvO'#JmO&2ZQ?MtO1G1dO&2hQ?MtO1G0UO&2rQMjO,5?UOOQO-E<h-E<hO!)cQlO'#FrOOQO'#K]'#K]OOQO1G1v1G1vO&2|Q`O1G1uO&3RQ?MtO,5?]OOOW7+'i7+'iOOOO1G/Z1G/ZO&3]Q!dO1G4yOOQ!0Lh7+(R7+(RP!'RQMhO,5?_O!,[QMhO7+(dO&3dQ`O,5?^O9eQ`O,5?^O$+aQ`O,5?^OOQO-E<p-E<pO&3rQ`O1G6dO&3rQ`O1G6dO&3zQ`O1G6dO&4VQMjO7+'{O&4gQ!dO,5?`O&4qQ`O,5?`O!'RQMhO,5?`OOQO-E<r-E<rO&4vQ!dO1G6eO&5QQ`O1G6eO&5YQ`O1G2lO!'RQMhO1G2lOOQ!0Lb1G2j1G2jOOQ!0Lb1G2k1G2kO%4}QpO1G2jO!CbQpO1G2jODSQ`O1G2jOOQ!0Lb1G2r1G2rO&5_QpO1G2jO&5mQ`O1G2lO$+aQ`O1G2kODSQ`O1G2kO$%OQlO1G2lO&5uQ`O1G2kO&6iQMjO,5?bOOQ!0Lh-E<u-E<uO&7[QMjO,5?dOOQ!0Lh-E<w-E<wO!,[QMhO7++^O&7fQMjO7++^O&7pQMjO7++^OOQ!0Lh1G/c1G/cO&7}Q`O1G/cOOQ!0Lh7+'v7+'vO&8SQMjO7+'}O&8dQ!0MxO<<KYOOQ!0Lf<<KY<<KYO&9WQ`O1G0zO!'RQMhO'#I{O&9]Q`O,5@zO&;_Q!fO<<LQO!'RQMhO1G2oO&;fQ!0LrO1G2oOOQ[<<G{<<G{O!CVQ!0LrO<<G{O&;wQ!0MxO<<I{OOQ!0Lf<<I{<<I{OOQO,5?m,5?mO&<kQ`O,5?mO&<pQ`O,5?mOOQO-E=P-E=PO&=OQ`O1G6mO&=OQ`O1G6mO9kQ`O1G6mO<eQ`O<<LmOOQ[<<Lm<<LmO&=WQ`O<<LmO9uQ!0LrO<<LmO9kQ`O<<LmOOQ[<<LY<<LYO%;`Q!0MvO<<LYOOQ[<<LZ<<LZO!EjQ`O<<LZO&=]QpO'#I}O&=hQ`O,5AOO!)cQlO,5AOOOQ[1G3X1G3XOOQO'#JP'#JPO9uQ!0LrO'#JPO&=pQpO,5=vOOQ[,5=v,5=vO&=wQpO'#EgO&>OQpO'#GfO&>TQ`O7+({O&>YQ`O7+({OOQ[7+({7+({O!'RQMhO7+({O%[QlO7+({O&>bQ`O7+({OOQ[7+(}7+(}O9uQ!0LrO7+(}O$%kQ`O7+(}O9`Q`O7+(}O!CbQpO7+(}O&>mQ`O,5?lOOQO-E=O-E=OOOQO'#H_'#H_O&>xQ`O1G6kO9uQ!0LrO<<GqOOQ[<<Gq<<GqO<eQ`O<<GqO&?QQ`O7+,YO&?VQ`O7+,ZO%[QlO7+,YO%[QlO7+,ZOOQ[7+)W7+)WO&?[Q`O7+)WO&?aQlO7+)WO&?hQ`O7+)WOOQ[<<Lz<<LzOOQ[<<L|<<L|OOQ[-E=R-E=ROOQ[1G3{1G3{O&?mQ`O,5>bOOQ[,5>d,5>dO&?rQ`O1G4RO9eQ`O7+&fO!)cQlO7+&fOOQO7+%_7+%_O&?wQ?MtO1G6[O?eQ`O7+%_OOQ!0Lf<<Ia<<IaOOQ!0Lf<<Iz<<IzO?eQ`O<<IzOOQO<<Is<<IsO$BRQ!0MxO<<IsO%[QlO<<IsOOQO<<Id<<IdO!CVQ!0LrO<<IdO&@RQ!0LrO<<IsO&@^Q!0MxO<= _O&@nQ`O<= ^OOQO7+*`7+*`O9eQ`O7+*`OOQ[ANAlANAlO&@vQ!fOANAlO!'RQMhOANAlO#(bQ`OANAlO4UQ!fOANAlO&@}Q`OANAlO%[QlOANAlO&AVQ!0MzO7+'{O&ChQ!0MzO,5?bO&EsQ!0MzO,5?dO&HOQ!0MzO7+'}O&JaQ!fO1G4mO&JkQ?MtO7+&aO&LoQ?MvO,5=YO&NvQ?MvO,5=[O' WQ?MvO,5=YO' hQ?MvO,5=[O' xQ?MvO,59uO'$OQ?MvO,5<lO'&RQ?MvO,5<nO'(gQ?MvO,5<|O'*]Q?MtO7+'lO'*jQ?MtO7+'nO'*wQ`O,5<^OOQO7+'a7+'aOOQ!0Lh7+*e7+*eO'*|QMjO<<LOOOQO1G4x1G4xO'+TQ`O1G4xO'+`Q`O1G4xO'+nQ`O7+,OO'+nQ`O7+,OO!'RQMhO1G4zO'+vQ!dO1G4zO',QQ`O7+,PO',YQ`O7+(WO',eQ!dO7+(WOOQ!0Lb7+(U7+(UOOQ!0Lb7+(V7+(VO!CbQpO7+(UODSQ`O7+(UO',oQ`O7+(WO!'RQMhO7+(WO$+aQ`O7+(VO',tQ`O7+(WODSQ`O7+(VO',|QMjO<<NxO!,[QMhO<<NxOOQ!0Lh7+$}7+$}O'-WQ!dO,5?gOOQO-E<y-E<yO'-bQ!0MvO7+(ZO!'RQMhO7+(ZOOQ[AN=gAN=gO9kQ`O1G5XOOQO1G5X1G5XO'-rQ`O1G5XO'-wQ`O7+,XO'-wQ`O7+,XO9uQ!0LrOANBXO<eQ`OANBXOOQ[ANBXANBXO'.PQ`OANBXOOQ[ANAtANAtOOQ[ANAuANAuO'.UQ`O,5?iOOQO-E<{-E<{O'.aQ?MtO1G6jOOQO,5?k,5?kOOQO-E<}-E<}OOQ[1G3b1G3bO'.kQ`O,5=QOOQ[<<Lg<<LgO!'RQMhO<<LgO&>TQ`O<<LgO'.pQ`O<<LgO%[QlO<<LgOOQ[<<Li<<LiO9uQ!0LrO<<LiO$%kQ`O<<LiO9`Q`O<<LiO'.xQpO1G5WO'/TQ`O7+,VOOQ[AN=]AN=]O9uQ!0LrOAN=]OOQ[<= t<= tOOQ[<= u<= uO'/]Q`O<= tO'/bQ`O<= uOOQ[<<Lr<<LrO'/gQ`O<<LrO'/lQlO<<LrOOQ[1G3|1G3|O?eQ`O7+)mO'/sQ`O<<JQO'0OQ?MtO<<JQOOQO<<Hy<<HyOOQ!0LfAN?fAN?fOOQOAN?_AN?_O$BRQ!0MxOAN?_OOQOAN?OAN?OO%[QlOAN?_OOQO<<Mz<<MzOOQ[G27WG27WO!'RQMhOG27WO#(bQ`OG27WO'0YQ!fOG27WO4UQ!fOG27WO'0aQ`OG27WO'0iQ?MtO<<JgO'0vQ?MvO1G2aO'2lQ?MvO,5?bO'4oQ?MvO,5?dO'6rQ?MvO1G2tO'8uQ?MvO1G2vO':xQ?MtO<<KYO';VQ?MtO<<I{OOQO1G1x1G1xO!,[QMhOANAjOOQO7+*d7+*dO';dQ`O7+*dO';oQ`O<= jO';wQ!dO7+*fOOQ!0Lb<<Kr<<KrO$+aQ`O<<KrODSQ`O<<KrO'<RQ`O<<KrO!'RQMhO<<KrOOQ!0Lb<<Kp<<KpO!CbQpO<<KpO'<^Q!dO<<KrOOQ!0Lb<<Kq<<KqO'<hQ`O<<KrO!'RQMhO<<KrO$+aQ`O<<KqO'<mQMjOANDdO'<wQ!0MvO<<KuOOQO7+*s7+*sO9kQ`O7+*sO'=XQ`O<= sOOQ[G27sG27sO9uQ!0LrOG27sO<eQ`OG27sO!)cQlO1G5TO'=aQ`O7+,UO'=iQ`O1G2lO&>TQ`OANBROOQ[ANBRANBRO!'RQMhOANBRO'=nQ`OANBROOQ[ANBTANBTO9uQ!0LrOANBTO$%kQ`OANBTOOQO'#H`'#H`OOQO7+*r7+*rOOQ[G22wG22wOOQ[ANE`ANE`OOQ[ANEaANEaOOQ[ANB^ANB^O'=vQ`OANB^OOQ[<<MX<<MXO!)cQlOAN?lOOQOG24yG24yO$BRQ!0MxOG24yO#(bQ`OLD,rOOQ[LD,rLD,rO!'RQMhOLD,rO'={Q!fOLD,rO'>SQ?MvO7+'{O'?xQ?MvO,5?bO'A{Q?MvO,5?dO'DOQ?MvO7+'}O'EtQMjOG27UOOQO<<NO<<NOOOQ!0LbANA^ANA^O$+aQ`OANA^ODSQ`OANA^O'FUQ!dOANA^OOQ!0LbANA[ANA[O'F]Q`OANA^O!'RQMhOANA^O'FhQ!dOANA^OOQ!0LbANA]ANA]OOQO<<N_<<N_OOQ[LD-_LD-_O9uQ!0LrOLD-_O'FrQ?MtO7+*oOOQO'#Gg'#GgOOQ[G27mG27mO&>TQ`OG27mO!'RQMhOG27mOOQ[G27oG27oO9uQ!0LrOG27oOOQ[G27xG27xO'F|Q?MtOG25WOOQOLD*eLD*eOOQ[!$(!^!$(!^O#(bQ`O!$(!^O!'RQMhO!$(!^O'GWQ!0MzOG27UOOQ!0LbG26xG26xO$+aQ`OG26xO'IiQ`OG26xODSQ`OG26xO'ItQ!dOG26xO!'RQMhOG26xOOQ[!$(!y!$(!yOOQ[LD-XLD-XO&>TQ`OLD-XOOQ[LD-ZLD-ZOOQ[!)9Ex!)9ExO#(bQ`O!)9ExOOQ!0LbLD,dLD,dO$+aQ`OLD,dODSQ`OLD,dO'I{Q`OLD,dO'JWQ!dOLD,dOOQ[!$(!s!$(!sOOQ[!.K;d!.K;dO'J_Q?MvOG27UOOQ!0Lb!$(!O!$(!OO$+aQ`O!$(!OODSQ`O!$(!OO'LTQ`O!$(!OOOQ!0Lb!)9Ej!)9EjO$+aQ`O!)9EjODSQ`O!)9EjOOQ!0Lb!.K;U!.K;UO$+aQ`O!.K;UOOQ!0Lb!4/0p!4/0pO!)cQlO'#DzO1PQ`O'#EXO'L`Q!fO'#JsO'LgQ!L^O'#DvO'LnQlO'#EOO'LuQ!fO'#CiO( ]Q!fO'#CiO!)cQlO'#EQO( mQlO,5;ZO!)cQlO,5;fO!)cQlO,5;fO!)cQlO,5;fO!)cQlO,5;fO!)cQlO,5;fO!)cQlO,5;fO!)cQlO,5;fO!)cQlO,5;fO!)cQlO,5;fO!)cQlO,5;fO!)cQlO'#IqO(#pQ`O,5<jO!)cQlO,5;fO(#xQMhO,5;fO(%cQMhO,5;fO!)cQlO,5;xO!'RQMhO'#GnO(#xQMhO'#GnO!'RQMhO'#GpO(#xQMhO'#GpO1SQ`O'#DZO1SQ`O'#DZO!'RQMhO'#GQO(#xQMhO'#GQO!'RQMhO'#GSO(#xQMhO'#GSO!'RQMhO'#GbO(#xQMhO'#GbO!)cQlO,5:jO(%jQpO'#D_O!)cQlO,5@pO( mQlO1G0uO(%tQ?MtO'#CiO!)cQlO1G2QO!'RQMhO'#IvO(#xQMhO'#IvO!'RQMhO'#IxO(#xQMhO'#IxO(&OQ!dO'#CrO!'RQMhO,5<uO(#xQMhO,5<uO( mQlO1G2SO!)cQlO7+&{O!'RQMhO1G2aO(#xQMhO1G2aO!'RQMhO'#IvO(#xQMhO'#IvO!'RQMhO'#IxO(#xQMhO'#IxO!'RQMhO1G2cO(#xQMhO1G2cO( mQlO7+'nO( mQlO7+&aO!'RQMhOANAjO(#xQMhOANAjO(&cQ`O'#EoO(&hQ`O'#EoO(&pQ`O'#F^O(&uQ`O'#EzO(&zQ`O'#KUO('VQ`O'#KSO('eQ`O,5;ZO('jQMjO,5<fO('qQ`O'#GZO('vQ`O'#GZO('{Q`O,5<fO((TQ`O,5<hO((]Q`O,5;ZO((eQ?MtO1G1aO((lQ`O,5<uO((qQ`O,5<uO((vQ`O,5<wO(({Q`O,5<wO()QQ`O1G2SO()VQ`O1G0uO()[QMjO<<LOO()cQMjO<<LOO()jQMhO'#F}O9`Q`O'#F|OBQQ`O'#EnO!)cQlO,5;uO!3vQ`O'#GZO!3vQ`O'#GZO!3vQ`O'#G]O!3vQ`O'#G]O!,[QMhO7+(dO!,[QMhO7+(dO%/aQ!dO1G2xO%/aQ!dO1G2xO!'RQMhO,5=^O!'RQMhO,5=^",
		stateData: "(*o~O'}OS(OOSTOS(PRQ~OPYOQYOSfOY!VOaqOdzOeyOl!POpkOrYOskOtkOzkO|YO!OYO!SWO!WkO!XkO!_XO!iuO!lZO!oYO!pYO!qYO!svO!uwO!xxO!|]O$X|O$oiO%i}O%k!QO%m!OO%n!OO%o!OO%r!RO%t!SO%w!TO%x!TO%z!UO&X!WO&_!XO&a!YO&c!ZO&e![O&h!]O&n!^O&t!_O&v!`O&x!aO&z!bO&|!cO(USO(WTO(ZUO(bVO(p[O~OWtO~P`OPYOQYOSfOd!jOe!iOpkOrYOskOtkOzkO|YO!OYO!SWO!WkO!XkO!_!eO!iuO!lZO!oYO!pYO!qYO!svO!u!gO!x!hO$X!kO$oiO(U!dO(WTO(ZUO(bVO(p[O~Oa!wOs!nO!S!oO!b!yO!c!vO!d!vO!|<ZO#T!pO#U!pO#V!xO#W!pO#X!pO#[!zO#]!zO(V!lO(WTO(ZUO(f!mO(p!sO~O(P!{O~OP]XR]X[]Xa]Xj]Xr]X!Q]X!S]X!]]X!l]X!p]X#R]X#S]X#`]X#lfX#o]X#p]X#q]X#r]X#s]X#t]X#u]X#v]X#w]X#y]X#{]X#|]X$R]X'{]X(b]X(s]X({]X(|]X~O!g%SX~P(qO_!}O(W#PO(X!}O(Y#PO~O_#QO(Y#PO(Z#PO([#QO~Ox#SO!U#TO(c#TO(d#VO~OPYOQYOSfOd!jOe!iOpkOrYOskOtkOzkO|YO!OYO!SWO!WkO!XkO!_!eO!iuO!lZO!oYO!pYO!qYO!svO!u!gO!x!hO$X!kO$oiO(U<_O(WTO(ZUO(bVO(p[O~O![#ZO!]#WO!Y(iP!Y(wP~P+}O!^#cO~P`OPYOQYOSfOd!jOe!iOrYOskOtkOzkO|YO!OYO!SWO!WkO!XkO!_!eO!iuO!lZO!oYO!pYO!qYO!svO!u!gO!x!hO$X!kO$oiO(WTO(ZUO(bVO(p[O~Op#mO![#iO!|]O#j#lO#k#iO(U<`O!k(tP~P.iO!l#oO(U#nO~O!x#sO!|]O%i#tO~O#l#uO~O!g#vO#l#uO~OP$[OR#zO[$cOj$ROr$aO!Q#yO!S#{O!]$_O!l#xO!p$[O#R$RO#o$OO#p$PO#q$PO#r$PO#s$QO#t$RO#u$RO#v$bO#w$SO#y$UO#{$WO#|$XO(bVO(s$YO({#|O(|#}O~Oa(gX'{(gX'x(gX!k(gX!Y(gX!_(gX%j(gX!g(gX~P1qO#S$dO#`$eO$R$eOP(hXR(hX[(hXj(hXr(hX!Q(hX!S(hX!](hX!l(hX!p(hX#R(hX#o(hX#p(hX#q(hX#r(hX#s(hX#t(hX#u(hX#v(hX#w(hX#y(hX#{(hX#|(hX(b(hX(s(hX({(hX(|(hX!_(hX%j(hX~Oa(hX'{(hX'x(hX!Y(hX!k(hXv(hX!g(hX~P4UO#`$eO~O$^$hO$`$gO$g$mO~OSfO!_$nO$j$oO$l$qO~Oh%VOj%dOk%dOp%WOr%XOs$tOt$tOz%YO|%ZO!O%]O!S${O!_$|O!i%bO!l$xO#k%cO$X%`O$u%^O$w%_O$z%aO(U$sO(WTO(ZUO(b$uO({$}O(|%POg(_P~Ol%[O~P7eO!l%eO~O!S%hO!_%iO(U%gO~O!g%mO~Oa%nO'{%nO~O!Q%rO~P%[O(V!lO~P%[O%o%vO~P%[Oh%VO!l%eO(U%gO(V!lO~Oe%}O!l%eO(U%gO~Oj$RO~O!_&PO(U%gO(V!lO(WTO(ZUO`)YP~O!Q&SO!l&RO%k&VO&U&WO~P;SO!x#sO~O%t&YO!S)UX!_)UX(U)UX~O(U&ZO~O(U%gO(WTO(ZUO~Ol!PO!u&`O%k!QO%m!OO%n!OO%o!OO%r!RO%t!SO%w!TO%x!TO~Od&eOe&dO!x&bO%i&cO%|&aO~P<mOd&hOeyOl!PO!_&gO!u&`O!xxO!|]O%i}O%m!OO%n!OO%o!OO%r!RO%t!SO%w!TO%x!TO%z!UO~Ob&kO#`&nO%k&iO(V!lO~P=rO!l&oO!u&sO~O!l#oO~O!_XO~Oa%nO'y&{O'{%nO~Oa%nO'y'OO'{%nO~Oa%nO'y'QO'{%nO~O'x]X!Y]Xv]X!k]X&]]X!_]X%j]X!g]X~P(qO!b'`O!c'WO!d'WO(V!lO(WTO(ZUO~Os'UO!S'TO!['XO(f'SO!^(jP!^(yP~P@yOn'cO!_'aO(U%gO~Oe'hO!l%eO(U%gO~O!Q&SO!l&RO~Os!nO!S!oO!|<ZO#T!pO#U!pO#W!pO#X!pO(V!lO(WTO(ZUO(f!mO(p!sO~O!b'nO!c'mO!d'mO#V!pO#['oO#]'oO~PBeOa%nOh%VO!g#vO!l%eO'{%nO(s'qO~O!p'uO#`'sO~PCsOs!nO!S!oO(WTO(ZUO(f!mO(p!sO~O!_XOs(nX!S(nX!b(nX!c(nX!d(nX!|(nX#T(nX#U(nX#V(nX#W(nX#X(nX#[(nX#](nX(V(nX(W(nX(Z(nX(f(nX(p(nX~O!c'mO!d'mO(V!lO~PDcO(Q'yO(R'yO(S'{O~O_!}O(W'}O(X!}O(Y'}O~O_#QO(Y'}O(Z'}O([#QO~Ov(PO~P%[Ox#SO!U#TO(c#TO(d(SO~O![(UO!Y'XX!Y'_X!]'XX!]'_X~P+}O!](WO!Y(iX~OP$[OR#zO[$cOj$ROr$aO!Q#yO!S#{O!](WO!l#xO!p$[O#R$RO#o$OO#p$PO#q$PO#r$PO#s$QO#t$RO#u$RO#v$bO#w$SO#y$UO#{$WO#|$XO(bVO(s$YO({#|O(|#}O~O!Y(iX~PH^O!Y(]O~O!Y(vX!](vX#`(vX!g(vX!k(vX(s(vX~O#l#dX!^(vX~PJaO#`(^O!Y(xX!](xX~O!](_O!Y(wX~O!Y(bO~O#`$eO~PJaO!^(cO~P`OR#zO!Q#yO!S#{O!l#xO(bVOP!na[!naj!nar!na!]!na!p!na#R!na#o!na#p!na#q!na#r!na#s!na#t!na#u!na#v!na#w!na#y!na#{!na#|!na(s!na({!na(|!na~Oa!na'{!na'x!na!Y!na!k!nav!na!_!na%j!na!g!na~PKwO!k(dO~O!g#vO#`(eO(s'qO!](uX!k(uXa(uX'{(uX~O!S%hO!_%iO!|]O#j(jO#k(iO(U%gO~O!](kO!k(tX~O!k(mO~O!S%hO!_%iO#k(iO(U%gO~OP(hXR(hX[(hXj(hXr(hX!Q(hX!S(hX!](hX!l(hX!p(hX#R(hX#o(hX#p(hX#q(hX#r(hX#s(hX#t(hX#u(hX#v(hX#w(hX#y(hX#{(hX#|(hX(b(hX(s(hX({(hX(|(hX~O!g#vO!k(hX~P! |OR(oO!Q(nO!l#xO#S$dO!|!{a!S!{a~O!x!{a%i!{a!_!{a#j!{a#k!{a(U!{a~P!#}O!x(sO~OPYOQYOSfOd!jOe!iOpkOrYOskOtkOzkO|YO!OYO!SWO!WkO!XkO!_XO!iuO!lZO!oYO!pYO!qYO!svO!u!gO!x!hO$X!kO$oiO(U!dO(WTO(ZUO(bVO(p[O~Oh%VOp%WOr%XOs$tOt$tOz%YO|%ZO!O<wO!S${O!_$|O!i>YO!l$xO#k<}O$X%`O$u<yO$w<{O$z%aO(U(wO(WTO(ZUO(b$uO({$}O(|%PO~O#l(yO~O![({O!k(lP~P%[O(f(}O(p[O~O!S)PO!l#xO(f(}O(p[O~OP<YOQ<YOSfOd>UOe!iOpkOr<YOskOtkOzkO|<YO!O<YO!SWO!WkO!XkO!_!eO!i<]O!lZO!o<YO!p<YO!q<YO!s<^O!u<aO!x!hO$X!kO$o>SO(U)^O(WTO(ZUO(bVO(p[O~O!]$_Oa$ra'{$ra'x$ra!k$ra!Y$ra!_$ra%j$ra!g$ra~Ol)eO~P!'ROh%VOp%WOr%XOs$tOt$tOz%YO|%ZO!O%]O!S${O!_$|O!i%bO!l$xO#k%cO$X%`O$u%^O$w%_O$z%aO(U(wO(WTO(ZUO(b$uO({$}O(|%PO~Og(qP~P!,[O!Q)jO!g)iO!_$_X$[$_X$^$_X$`$_X$g$_X~O!g)iO!_(}X$[(}X$^(}X$`(}X$g(}X~O!Q)jO~P!.eO!Q)jO!_(}X$[(}X$^(}X$`(}X$g(}X~O!_)lO$[)pO$^)kO$`)kO$g)qO~O![)tO~P!)cO$^$hO$`$gO$g)xO~On${X!Q${X#S${X'z${X({${X(|${X~OgmXg${XnmX!]mX#`mX~P!0ZOx)zO(c){O(d)}O~On*WO!Q*PO'z*QO({$}O(|%PO~Og*OO~P!1_Og*XO~Oh%VOr%XOs$tOt$tOz%YO|%ZO!O<wO!S*ZO!_*]O!i>YO!l$xO#k<}O$X%`O$u<yO$w<{O$z%aO(WTO(ZUO(b$uO({$}O(|%PO~Op*bO![*`O(U*YO!k)QP~P!1|O#l*cO~O!l*dO~Oh%VOp%WOr%XOs$tOt$tOz%YO|%ZO!O<wO!S${O!_$|O!i>YO!l$xO#k<}O$X%`O$u<yO$w<{O$z%aO(U*fO(WTO(ZUO(b$uO({$}O(|%PO~O![*iO!Y)RP~P!3{Or*uOs!nO!S*kO!b*sO!c*mO!d*mO!l*dO#[*tO%a*oO(V!lO(WTO(ZUO(f!mO~O!^*rO~P!5pO#S$dOn(aX!Q(aX'z(aX({(aX(|(aX!](aX#`(aX~Og(aX$P(aX~P!6rOn*zO#`*yOg(`X!](`X~O!]*{Og(_X~Oj%dOk%dOl%dO(U&ZOg(_P~Os+OO~Og*OO(U&ZO~O!l+UO~O(U(wO~Op+YO!S%hO![#iO!_%iO!|]O#j#lO#k#iO(U%gO!k(tP~O!g#vO#l+ZO~O!S%hO![+]O!](_O!_%iO(U%gO!Y(wP~Os']O!S+`O![+_O(WTO(ZUO(f+^O~O!^(yP~P!:TO!]+aOa)VX'{)VX~OP$[OR#zO[$cOj$ROr$aO!Q#yO!S#{O!l#xO!p$[O#R$RO#o$OO#p$PO#q$PO#r$PO#s$QO#t$RO#u$RO#v$bO#w$SO#y$UO#{$WO#|$XO(bVO(s$YO({#|O(|#}O~Oa!ja!]!ja'{!ja'x!ja!Y!ja!k!jav!ja!_!ja%j!ja!g!ja~P!:{O(f(}O~OR#zO!Q#yO!S#{O!l#xO(bVOP!ra[!raj!rar!ra!]!ra!p!ra#R!ra#o!ra#p!ra#q!ra#r!ra#s!ra#t!ra#u!ra#v!ra#w!ra#y!ra#{!ra#|!ra(s!ra({!ra(|!ra~Oa!ra'{!ra'x!ra!Y!ra!k!rav!ra!_!ra%j!ra!g!ra~P!=hOR#zO!Q#yO!S#{O!l#xO(bVOP!ta[!taj!tar!ta!]!ta!p!ta#R!ta#o!ta#p!ta#q!ta#r!ta#s!ta#t!ta#u!ta#v!ta#w!ta#y!ta#{!ta#|!ta(s!ta({!ta(|!ta~Oa!ta'{!ta'x!ta!Y!ta!k!tav!ta!_!ta%j!ta!g!ta~P!@OOh%VOn+jO!_'aO%j+iO~O!g+lOa(^X!_(^X'{(^X!](^X~Oa%nO!_XO'{%nO~Oh%VO!l%eO~Oh%VO!l%eO(U%gO~O!g#vO#l(yO~Ob+wO%k+xO(U+tO(WTO(ZUO!^)ZP~O!]+yO`)YX~O[+}O~O`,OO~O!_&PO(U%gO(V!lO`)YP~O%k,RO~P;SOh%VO#`,VO~Oh%VOn,YO!_$|O~O!_,[O~O!Q,^O!_XO~O%o%vO~O!x,cO~Oe,hO~Ob,iO(U#nO(WTO(ZUO!^)XP~Oe%}O~O%k!QO(U&ZO~P=rO[,nO`,mO~OPYOQYOSfOdzOeyOpkOrYOskOtkOzkO|YO!OYO!SWO!WkO!XkO!iuO!lZO!oYO!pYO!qYO!svO!xxO!|]O$oiO%i}O(WTO(ZUO(bVO(p[O~O!_!eO!u!gO$X!kO(U!dO~P!GVO`,mOa%nO'{%nO~OPYOQYOSfOd!jOe!iOpkOrYOskOtkOzkO|YO!OYO!SWO!WkO!XkO!_!eO!iuO!lZO!oYO!pYO!qYO!svO!x!hO$X!kO$oiO(U!dO(WTO(ZUO(bVO(p[O~Oa,sOl!OO!uwO%m!OO%n!OO%o!OO~P!IoO!l&oO~O&_,yO~O!_,{O~O&p,}O&r-OOP&maQ&maS&maY&maa&mad&mae&mal&map&mar&mas&mat&maz&ma|&ma!O&ma!S&ma!W&ma!X&ma!_&ma!i&ma!l&ma!o&ma!p&ma!q&ma!s&ma!u&ma!x&ma!|&ma$X&ma$o&ma%i&ma%k&ma%m&ma%n&ma%o&ma%r&ma%t&ma%w&ma%x&ma%z&ma&X&ma&_&ma&a&ma&c&ma&e&ma&h&ma&n&ma&t&ma&v&ma&x&ma&z&ma&|&ma'x&ma(U&ma(W&ma(Z&ma(b&ma(p&ma!^&ma&f&mab&ma&k&ma~O(U-TO~Oh!eX!]#iX!^#iX!g!RX!g!eX!l!eX#`#iX~O!]!eX!^!eX~P#!uO!g-XOh(kX!](kX!^(kX!g(kX!l(kXr(kX(s(kX~Oh%VO!g-ZO!l%eO!]!aX!^!aX~Os!nO!S!oO(WTO(ZUO(f!mO~OP<YOQ<YOSfOd>UOe!iOpkOr<YOskOtkOzkO|<YO!O<YO!SWO!WkO!XkO!_!eO!i<]O!lZO!o<YO!p<YO!q<YO!s<^O!u<aO!x!hO$X!kO$o>SO(WTO(ZUO(bVO(p[O~O(U=TO~P#$vO!]-_O!^(jX~O!^-aO~O#`-bO!]#hX!^#hX~O!g-XO~O!]-cO!^(yX~O!^-eO~O!c-fO!d-fO(V!lO~P#$eO!^-iO~P'_On-lO!_'aO~O!Y-qO~Os!{a!b!{a!c!{a!d!{a#T!{a#U!{a#V!{a#W!{a#X!{a#[!{a#]!{a(V!{a(W!{a(Z!{a(f!{a(p!{a~P!#}O!p-vO#`-tO~PCsO!c-xO!d-xO(V!lO~PDcOa%nO#`-tO'{%nO~Oa%nO!g#vO#`-tO'{%nO~Oa%nO!g#vO!p-vO#`-tO'{%nO(s'qO~O(Q'yO(R'yO(S-}O~Ov.OO~O!Y'Xa!]'Xa~P!:{O![.SO!Y'XX!]'XX~P%[O!](WO!Y(ia~O!Y(ia~PH^O!](_O!Y(wa~O!S%hO![.WO!_%iO(U%gO!Y'_X!]'_X~O#`.YO!](ua!k(uaa(ua'{(ua~O!g#vO~P#-OO!](kO!k(ta~O!S%hO!_%iO#k.^O(U%gO~Op.cO!S%hO![.`O!_%iO!|]O#j.bO#k.`O(U%gO!]'bX!k'bX~OR.gO!l#xO~Oh%VOn.jO!_'aO%j.iO~Oa#ci!]#ci'{#ci'x#ci!Y#ci!k#civ#ci!_#ci%j#ci!g#ci~P!:{On>`O!Q*PO'z*QO({$}O(|%PO~O#l#_aa#_a#`#_a'{#_a!]#_a!k#_a!_#_a!Y#_a~P#/zO#l(aXP(aXR(aX[(aXa(aXj(aXr(aX!S(aX!l(aX!p(aX#R(aX#o(aX#p(aX#q(aX#r(aX#s(aX#t(aX#u(aX#v(aX#w(aX#y(aX#{(aX#|(aX'{(aX(b(aX(s(aX!k(aX!Y(aX'x(aXv(aX!_(aX%j(aX!g(aX~P!6rO!].wO!k(lX~P!:{O!k.zO~O!Y.|O~OP$[OR#zO!Q#yO!S#{O!l#xO!p$[O(bVO[#nia#nij#nir#ni!]#ni#R#ni#p#ni#q#ni#r#ni#s#ni#t#ni#u#ni#v#ni#w#ni#y#ni#{#ni#|#ni'{#ni(s#ni({#ni(|#ni'x#ni!Y#ni!k#niv#ni!_#ni%j#ni!g#ni~O#o#ni~P#3jO#o$OO~P#3jOP$[OR#zOr$aO!Q#yO!S#{O!l#xO!p$[O#o$OO#p$PO#q$PO#r$PO(bVO[#nia#nij#ni!]#ni#R#ni#t#ni#u#ni#v#ni#w#ni#y#ni#{#ni#|#ni'{#ni(s#ni({#ni(|#ni'x#ni!Y#ni!k#niv#ni!_#ni%j#ni!g#ni~O#s#ni~P#6XO#s$QO~P#6XOP$[OR#zO[$cOj$ROr$aO!Q#yO!S#{O!l#xO!p$[O#R$RO#o$OO#p$PO#q$PO#r$PO#s$QO#t$RO#u$RO#v$bO(bVOa#ni!]#ni#y#ni#{#ni#|#ni'{#ni(s#ni({#ni(|#ni'x#ni!Y#ni!k#niv#ni!_#ni%j#ni!g#ni~O#w#ni~P#8vOP$[OR#zO[$cOj$ROr$aO!Q#yO!S#{O!l#xO!p$[O#R$RO#o$OO#p$PO#q$PO#r$PO#s$QO#t$RO#u$RO#v$bO#w$SO(bVO(|#}Oa#ni!]#ni#{#ni#|#ni'{#ni(s#ni({#ni'x#ni!Y#ni!k#niv#ni!_#ni%j#ni!g#ni~O#y$UO~P#;^O#y#ni~P#;^O#w$SO~P#8vOP$[OR#zO[$cOj$ROr$aO!Q#yO!S#{O!l#xO!p$[O#R$RO#o$OO#p$PO#q$PO#r$PO#s$QO#t$RO#u$RO#v$bO#w$SO#y$UO(bVO({#|O(|#}Oa#ni!]#ni#|#ni'{#ni(s#ni'x#ni!Y#ni!k#niv#ni!_#ni%j#ni!g#ni~O#{#ni~P#>SO#{$WO~P#>SOP]XR]X[]Xj]Xr]X!Q]X!S]X!l]X!p]X#R]X#S]X#`]X#lfX#o]X#p]X#q]X#r]X#s]X#t]X#u]X#v]X#w]X#y]X#{]X#|]X$R]X(b]X(s]X({]X(|]X!]]X!^]X~O$P]X~P#@qOP$[OR#zO[<qOj<fOr<oO!Q#yO!S#{O!l#xO!p$[O#R<fO#o<cO#p<dO#q<dO#r<dO#s<eO#t<fO#u<fO#v<pO#w<gO#y<iO#{<kO#|<lO(bVO(s$YO({#|O(|#}O~O$P/OO~P#COO#S$dO#`<rO$R<rO$P(hX!^(hX~P! |Oa'ea!]'ea'{'ea'x'ea!k'ea!Y'eav'ea!_'ea%j'ea!g'ea~P!:{O[#nia#nij#nir#ni!]#ni#R#ni#s#ni#t#ni#u#ni#v#ni#w#ni#y#ni#{#ni#|#ni'{#ni(s#ni'x#ni!Y#ni!k#niv#ni!_#ni%j#ni!g#ni~OP$[OR#zO!Q#yO!S#{O!l#xO!p$[O#o$OO#p$PO#q$PO#r$PO(bVO({#ni(|#ni~P#FQOn>`O!Q*PO'z*QO({$}O(|%POP#niR#ni!S#ni!l#ni!p#ni#o#ni#p#ni#q#ni#r#ni(b#ni~P#FQO!]/SOg(qX~P!1_Og/UO~Oa$Qi!]$Qi'{$Qi'x$Qi!Y$Qi!k$Qiv$Qi!_$Qi%j$Qi!g$Qi~P!:{O$^/VO$`/VO~O$^/WO$`/WO~O!g)iO#`/XO!_$dX$[$dX$^$dX$`$dX$g$dX~O![/YO~O!_)lO$[/[O$^)kO$`)kO$g/]O~O!]<mO!^(gX~P#COO!^/^O~O!g)iO$g(}X~O$g/`O~Ov/aO~P!'ROx)zO(c){O(d/dO~O!S/gO~O({$}On%ba!Q%ba'z%ba(|%ba!]%ba#`%ba~Og%ba$P%ba~P#MSO(|%POn%da!Q%da'z%da({%da!]%da#`%da~Og%da$P%da~P#MuO!]fX!gfX!kfX!k${X(sfX~P!0ZOp%WO![/pO!](_O(U/oO!Y(wP!Y)RP~P!1|Or*uO!b*sO!c*mO!d*mO!l*dO#[*tO%a*oO(V!lO(WTO(ZUO~Os'UO!S/qO![+_O!^*rO(f=QO!^(yP~P$ cO!k/rO~P#/zO!]/sO!g#vO(s'qO!k)QX~O!k/xO~OnoX!QoX'zoX({oX(|oX~O!g#vO!koX~P$#VOp/zO!S%hO![*`O!_%iO(U%gO!k)QP~O#l/{O~O!Y${X!]${X!g%SX~P!0ZO!]/|O!Y)RX~P#/zO!g0OO~O!Y0QO~OpkO(U0RO~P.iOh%VOr0WO!g#vO!l%eO(s'qO~O!g+lO~Oa%nO!]0[O'{%nO~O!^0^O~P!5pO!c0_O!d0_O(V!lO~P#$eOs!nO!S0`O(WTO(ZUO(f!mO~O#[0bO~Og%ba!]%ba#`%ba$P%ba~P!1_Og%da!]%da#`%da$P%da~P!1_Oj%dOk%dOl%dO(U&ZOg'nX!]'nX~O!]*{Og(_a~Og0kO~On0mO#`0lOg(`a!](`a~OR0nO!Q0nO!S0oO#S$dOn}a'z}a({}a(|}a!]}a#`}a~Og}a$P}a~P$(jO!Q*PO'z*QOn$ta({$ta(|$ta!]$ta#`$ta~Og$ta$P$ta~P$)fO!Q*PO'z*QOn$va({$va(|$va!]$va#`$va~Og$va$P$va~P$*XO#l0rO~Og%Ua!]%Ua#`%Ua$P%Ua~P!1_O!g#vO~O#l0uO~O!]#iX!^#iX!g!RX#`#iX~O!]+aOa)Va'{)Va~OR#zO!Q#yO!S#{O!l#xO(bVOP!ri[!rij!rir!ri!]!ri!p!ri#R!ri#o!ri#p!ri#q!ri#r!ri#s!ri#t!ri#u!ri#v!ri#w!ri#y!ri#{!ri#|!ri(s!ri({!ri(|!ri~Oa!ri'{!ri'x!ri!Y!ri!k!riv!ri!_!ri%j!ri!g!ri~P$,UOh%VOr%XOs$tOt$tOz%YO|%ZO!O<wO!S${O!_$|O!i>YO!l$xO#k<}O$X%`O$u<yO$w<{O$z%aO(WTO(ZUO(b$uO({$}O(|%PO~Op1OO%^1PO(U0}O~P$.lO!g+lOa(^a!_(^a'{(^a!](^a~O#l1VO~O[]X!]fX!^fX~O!]1WO!^)ZX~O!^1YO~O[1ZO~Ob1]O(U+tO(WTO(ZUO~O!_&PO(U%gO`'vX!]'vX~O!]+yO`)Ya~O!k1`O~P!:{O[1cO~O`1dO~O#`1iO~On1lO!_$|O~O(f(}O!^)WP~Oh%VOn1uO!_1rO%j1tO~O[2PO!]1}O!^)XX~O!^2QO~O`2SOa%nO'{%nO~O(U#nO(WTO(ZUO~O#S$dO#`$eO$R$eOP(hXR(hX[(hXr(hX!Q(hX!S(hX!](hX!l(hX!p(hX#R(hX#o(hX#p(hX#q(hX#r(hX#s(hX#t(hX#u(hX#v(hX#w(hX#y(hX#{(hX#|(hX(b(hX(s(hX({(hX(|(hX~Oj2VO&]2WOa(hX~P$4VOj2VO#`$eO&]2WO~Oa2ZO~P%[Oa2]O~O&f2`OP&diQ&diS&diY&dia&did&die&dil&dip&dir&dis&dit&diz&di|&di!O&di!S&di!W&di!X&di!_&di!i&di!l&di!o&di!p&di!q&di!s&di!u&di!x&di!|&di$X&di$o&di%i&di%k&di%m&di%n&di%o&di%r&di%t&di%w&di%x&di%z&di&X&di&_&di&a&di&c&di&e&di&h&di&n&di&t&di&v&di&x&di&z&di&|&di'x&di(U&di(W&di(Z&di(b&di(p&di!^&dib&di&k&di~Ob2fO!^2dO&k2eO~P`O!_XO!l2hO~O&r-OOP&miQ&miS&miY&mia&mid&mie&mil&mip&mir&mis&mit&miz&mi|&mi!O&mi!S&mi!W&mi!X&mi!_&mi!i&mi!l&mi!o&mi!p&mi!q&mi!s&mi!u&mi!x&mi!|&mi$X&mi$o&mi%i&mi%k&mi%m&mi%n&mi%o&mi%r&mi%t&mi%w&mi%x&mi%z&mi&X&mi&_&mi&a&mi&c&mi&e&mi&h&mi&n&mi&t&mi&v&mi&x&mi&z&mi&|&mi'x&mi(U&mi(W&mi(Z&mi(b&mi(p&mi!^&mi&f&mib&mi&k&mi~O!Y2nO~O!]!aa!^!aa~P#COOs!nO!S!oO![2sO(f!mO!]'YX!^'YX~P@yO!]-_O!^(ja~O!]'`X!^'`X~P!:TO!]-cO!^(ya~O!^2{O~P'_Oa%nO#`3UO'{%nO~Oa%nO!g#vO#`3UO'{%nO~Oa%nO!g#vO!p3YO#`3UO'{%nO(s'qO~Oa%nO'{%nO~P!:{O!]$_Ov$ra~O!Y'Xi!]'Xi~P!:{O!](WO!Y(ii~O!](_O!Y(wi~O!Y(xi!](xi~P!:{O!](ui!k(uia(ui'{(ui~P!:{O#`3[O!](ui!k(uia(ui'{(ui~O!](kO!k(ti~O!S%hO!_%iO!|]O#j3aO#k3`O(U%gO~O!S%hO!_%iO#k3`O(U%gO~On3hO!_'aO%j3gO~Oh%VOn3hO!_'aO%j3gO~O#l%baP%baR%ba[%baa%baj%bar%ba!S%ba!l%ba!p%ba#R%ba#o%ba#p%ba#q%ba#r%ba#s%ba#t%ba#u%ba#v%ba#w%ba#y%ba#{%ba#|%ba'{%ba(b%ba(s%ba!k%ba!Y%ba'x%bav%ba!_%ba%j%ba!g%ba~P#MSO#l%daP%daR%da[%daa%daj%dar%da!S%da!l%da!p%da#R%da#o%da#p%da#q%da#r%da#s%da#t%da#u%da#v%da#w%da#y%da#{%da#|%da'{%da(b%da(s%da!k%da!Y%da'x%dav%da!_%da%j%da!g%da~P#MuO#l%baP%baR%ba[%baa%baj%bar%ba!S%ba!]%ba!l%ba!p%ba#R%ba#o%ba#p%ba#q%ba#r%ba#s%ba#t%ba#u%ba#v%ba#w%ba#y%ba#{%ba#|%ba'{%ba(b%ba(s%ba!k%ba!Y%ba'x%ba#`%bav%ba!_%ba%j%ba!g%ba~P#/zO#l%daP%daR%da[%daa%daj%dar%da!S%da!]%da!l%da!p%da#R%da#o%da#p%da#q%da#r%da#s%da#t%da#u%da#v%da#w%da#y%da#{%da#|%da'{%da(b%da(s%da!k%da!Y%da'x%da#`%dav%da!_%da%j%da!g%da~P#/zO#l}aP}a[}aa}aj}ar}a!l}a!p}a#R}a#o}a#p}a#q}a#r}a#s}a#t}a#u}a#v}a#w}a#y}a#{}a#|}a'{}a(b}a(s}a!k}a!Y}a'x}av}a!_}a%j}a!g}a~P$(jO#l$taP$taR$ta[$taa$taj$tar$ta!S$ta!l$ta!p$ta#R$ta#o$ta#p$ta#q$ta#r$ta#s$ta#t$ta#u$ta#v$ta#w$ta#y$ta#{$ta#|$ta'{$ta(b$ta(s$ta!k$ta!Y$ta'x$tav$ta!_$ta%j$ta!g$ta~P$)fO#l$vaP$vaR$va[$vaa$vaj$var$va!S$va!l$va!p$va#R$va#o$va#p$va#q$va#r$va#s$va#t$va#u$va#v$va#w$va#y$va#{$va#|$va'{$va(b$va(s$va!k$va!Y$va'x$vav$va!_$va%j$va!g$va~P$*XO#l%UaP%UaR%Ua[%Uaa%Uaj%Uar%Ua!S%Ua!]%Ua!l%Ua!p%Ua#R%Ua#o%Ua#p%Ua#q%Ua#r%Ua#s%Ua#t%Ua#u%Ua#v%Ua#w%Ua#y%Ua#{%Ua#|%Ua'{%Ua(b%Ua(s%Ua!k%Ua!Y%Ua'x%Ua#`%Uav%Ua!_%Ua%j%Ua!g%Ua~P#/zOa#cq!]#cq'{#cq'x#cq!Y#cq!k#cqv#cq!_#cq%j#cq!g#cq~P!:{O![3pO!]'ZX!k'ZX~P%[O!].wO!k(la~O!].wO!k(la~P!:{O!Y3sO~O$P!na!^!na~PKwO$P!ja!]!ja!^!ja~P#COO$P!ra!^!ra~P!=hO$P!ta!^!ta~P!@OOg'^X!]'^X~P!,[O!]/SOg(qa~OSfO!_4XO$e4YO~O!^4^O~Ov4_O~P#/zOa$nq!]$nq'{$nq'x$nq!Y$nq!k$nqv$nq!_$nq%j$nq!g$nq~P!:{O!Y4aO~P!'RO!S4bO~O!Q*PO'z*QO(|%POn'ja({'ja!]'ja#`'ja~Og'ja$P'ja~P%-{O!Q*PO'z*QOn'la({'la(|'la!]'la#`'la~Og'la$P'la~P%.nO(s$YO~P#/zO!YfX!Y${X!]fX!]${X!g%SX#`fX~P!0ZOp%WO(U=ZO~P!1|Op4fO!S%hO![4eO!_%iO(U%gO!]'fX!k'fX~O!]/sO!k)Qa~O!]/sO!g#vO!k)Qa~O!]/sO!g#vO(s'qO!k)Qa~Og$}i!]$}i#`$}i$P$}i~P!1_O![4nO!Y'hX!]'hX~P!3{O!]/|O!Y)Ra~O!]/|O!Y)Ra~P#/zOP]XR]X[]Xj]Xr]X!Q]X!S]X!Y]X!]]X!l]X!p]X#R]X#S]X#`]X#lfX#o]X#p]X#q]X#r]X#s]X#t]X#u]X#v]X#w]X#y]X#{]X#|]X$R]X(b]X(s]X({]X(|]X~Oj%ZX!g%ZX~P%2eOj4sO!g#vO~Oh%VO!g#vO!l%eO~Oh%VOr4xO!l%eO(s'qO~Or4}O!g#vO(s'qO~Os!nO!S5OO(WTO(ZUO(f!mO~O({$}On%bi!Q%bi'z%bi(|%bi!]%bi#`%bi~Og%bi$P%bi~P%6UO(|%POn%di!Q%di'z%di({%di!]%di#`%di~Og%di$P%di~P%6wOg(`i!](`i~P!1_O#`5UOg(`i!](`i~P!1_O!k5ZO~Oa$pq!]$pq'{$pq'x$pq!Y$pq!k$pqv$pq!_$pq%j$pq!g$pq~P!:{O!Y5_O~O!]5`O!_)SX~P#/zOa${X!_${X%_]X'{${X!]${X~P!0ZO%_5cOaoX!_oX'{oX!]oX~P$#VOp5dO(U#nO~O%_5cO~Ob5jO%k5kO(U+tO(WTO(ZUO!]'uX!^'uX~O!]1WO!^)Za~O[5oO~O`5pO~O[5tO~Oa%nO'{%nO~P#/zO!]5yO#`5{O!^)WX~O!^5|O~Or6SOs!nO!S*kO!b!yO!c!vO!d!vO!|<ZO#T!pO#U!pO#V!pO#W!pO#X!pO#[6RO#]!zO(V!lO(WTO(ZUO(f!mO(p!sO~O!^6QO~P%;zOn6XO!_1rO%j6WO~Oh%VOn6XO!_1rO%j6WO~Ob6`O(U#nO(WTO(ZUO!]'tX!^'tX~O!]1}O!^)Xa~O(WTO(ZUO(f6bO~O`6fO~Oa(vXj(zX!](vX!g(vX#`(vX&](zX'{(vX(s(vX~Oj6iO&]6jO~O!k6kO~P%[Oa6mO~Oa6mO~P%[Ob2fO!^6rO&k2eO~P`O!g6tO~O!g6vOh(ki!](ki!^(ki!g(ki!l(kir(ki(s(ki~O#`6wO!]#hi!^#hi~O!]!ai!^!ai~P#COO!]#hi!^#hi~P#COOa%nO#`7QO'{%nO~Oa%nO!g#vO#`7QO'{%nO~O!](uq!k(uqa(uq'{(uq~P!:{O!](kO!k(tq~O!S%hO!_%iO#k7XO(U%gO~O!_'aO%j7[O~On7`O!_'aO%j7[O~O#l'jaP'jaR'ja['jaa'jaj'jar'ja!S'ja!l'ja!p'ja#R'ja#o'ja#p'ja#q'ja#r'ja#s'ja#t'ja#u'ja#v'ja#w'ja#y'ja#{'ja#|'ja'{'ja(b'ja(s'ja!k'ja!Y'ja'x'jav'ja!_'ja%j'ja!g'ja~P%-{O#l'laP'laR'la['laa'laj'lar'la!S'la!l'la!p'la#R'la#o'la#p'la#q'la#r'la#s'la#t'la#u'la#v'la#w'la#y'la#{'la#|'la'{'la(b'la(s'la!k'la!Y'la'x'lav'la!_'la%j'la!g'la~P%.nO#l$}iP$}iR$}i[$}ia$}ij$}ir$}i!S$}i!]$}i!l$}i!p$}i#R$}i#o$}i#p$}i#q$}i#r$}i#s$}i#t$}i#u$}i#v$}i#w$}i#y$}i#{$}i#|$}i'{$}i(b$}i(s$}i!k$}i!Y$}i'x$}i#`$}iv$}i!_$}i%j$}i!g$}i~P#/zO#l%biP%biR%bi[%bia%bij%bir%bi!S%bi!l%bi!p%bi#R%bi#o%bi#p%bi#q%bi#r%bi#s%bi#t%bi#u%bi#v%bi#w%bi#y%bi#{%bi#|%bi'{%bi(b%bi(s%bi!k%bi!Y%bi'x%biv%bi!_%bi%j%bi!g%bi~P%6UO#l%diP%diR%di[%dia%dij%dir%di!S%di!l%di!p%di#R%di#o%di#p%di#q%di#r%di#s%di#t%di#u%di#v%di#w%di#y%di#{%di#|%di'{%di(b%di(s%di!k%di!Y%di'x%div%di!_%di%j%di!g%di~P%6wO!]'Za!k'Za~P!:{O!].wO!k(li~O$P#ci!]#ci!^#ci~P#COOP$[OR#zO!Q#yO!S#{O!l#xO!p$[O(bVO[#nij#nir#ni#R#ni#p#ni#q#ni#r#ni#s#ni#t#ni#u#ni#v#ni#w#ni#y#ni#{#ni#|#ni$P#ni(s#ni({#ni(|#ni!]#ni!^#ni~O#o#ni~P& cO#o<cO~P& cOP$[OR#zOr<oO!Q#yO!S#{O!l#xO!p$[O#o<cO#p<dO#q<dO#r<dO(bVO[#nij#ni#R#ni#t#ni#u#ni#v#ni#w#ni#y#ni#{#ni#|#ni$P#ni(s#ni({#ni(|#ni!]#ni!^#ni~O#s#ni~P&#kO#s<eO~P&#kOP$[OR#zO[<qOj<fOr<oO!Q#yO!S#{O!l#xO!p$[O#R<fO#o<cO#p<dO#q<dO#r<dO#s<eO#t<fO#u<fO#v<pO(bVO#y#ni#{#ni#|#ni$P#ni(s#ni({#ni(|#ni!]#ni!^#ni~O#w#ni~P&%sOP$[OR#zO[<qOj<fOr<oO!Q#yO!S#{O!l#xO!p$[O#R<fO#o<cO#p<dO#q<dO#r<dO#s<eO#t<fO#u<fO#v<pO#w<gO(bVO(|#}O#{#ni#|#ni$P#ni(s#ni({#ni!]#ni!^#ni~O#y<iO~P&'tO#y#ni~P&'tO#w<gO~P&%sOP$[OR#zO[<qOj<fOr<oO!Q#yO!S#{O!l#xO!p$[O#R<fO#o<cO#p<dO#q<dO#r<dO#s<eO#t<fO#u<fO#v<pO#w<gO#y<iO(bVO({#|O(|#}O#|#ni$P#ni(s#ni!]#ni!^#ni~O#{#ni~P&*TO#{<kO~P&*TOa#}y!]#}y'{#}y'x#}y!Y#}y!k#}yv#}y!_#}y%j#}y!g#}y~P!:{O[#nij#nir#ni#R#ni#s#ni#t#ni#u#ni#v#ni#w#ni#y#ni#{#ni#|#ni$P#ni(s#ni!]#ni!^#ni~OP$[OR#zO!Q#yO!S#{O!l#xO!p$[O#o<cO#p<dO#q<dO#r<dO(bVO({#ni(|#ni~P&-POn>aO!Q*PO'z*QO({$}O(|%POP#niR#ni!S#ni!l#ni!p#ni#o#ni#p#ni#q#ni#r#ni(b#ni~P&-PO#S$dOP(aXR(aX[(aXj(aXn(aXr(aX!Q(aX!S(aX!l(aX!p(aX#R(aX#o(aX#p(aX#q(aX#r(aX#s(aX#t(aX#u(aX#v(aX#w(aX#y(aX#{(aX#|(aX$P(aX'z(aX(b(aX(s(aX({(aX(|(aX!](aX!^(aX~O$P$Qi!]$Qi!^$Qi~P#COO$P!ri!^!ri~P$,UOg'^a!]'^a~P!1_O!^7rO~O!]'ea!^'ea~P#COO!Y7sO~P#/zO!g#vO(s'qO!]'fa!k'fa~O!]/sO!k)Qi~O!]/sO!g#vO!k)Qi~Og$}q!]$}q#`$}q$P$}q~P!1_O!Y'ha!]'ha~P#/zO!g7zO~O!]/|O!Y)Ri~P#/zO!]/|O!Y)Ri~O!Y7}O~Oh%VOr8SO!l%eO(s'qO~Oj8UO!g#vO~Or8XO!g#vO(s'qO~O!Q*PO'z*QO(|%POn'ka({'ka!]'ka#`'ka~Og'ka$P'ka~P&6QO!Q*PO'z*QOn'ma({'ma(|'ma!]'ma#`'ma~Og'ma$P'ma~P&6sOg(`q!](`q~P!1_O#`8ZOg(`q!](`q~P!1_O!Y8[O~Og%Pq!]%Pq#`%Pq$P%Pq~P!1_Oa$py!]$py'{$py'x$py!Y$py!k$pyv$py!_$py%j$py!g$py~P!:{O!g6vO~O!]5`O!_)Sa~O!_'aOP$UaR$Ua[$Uaj$Uar$Ua!Q$Ua!S$Ua!]$Ua!l$Ua!p$Ua#R$Ua#o$Ua#p$Ua#q$Ua#r$Ua#s$Ua#t$Ua#u$Ua#v$Ua#w$Ua#y$Ua#{$Ua#|$Ua(b$Ua(s$Ua({$Ua(|$Ua~O%j7[O~P&9eO%_8`Oa%]i!_%]i'{%]i!]%]i~Oa#cy!]#cy'{#cy'x#cy!Y#cy!k#cyv#cy!_#cy%j#cy!g#cy~P!:{O[8bO~Ob8dO(U+tO(WTO(ZUO~O!]1WO!^)Zi~O`8hO~O(f(}O!]'qX!^'qX~O!]5yO!^)Wa~O!^8rO~P%;zO(p!sO~P$&aO#[8sO~O!_1rO~O!_1rO%j8uO~On8xO!_1rO%j8uO~O[8}O!]'ta!^'ta~O!]1}O!^)Xi~O!k9RO~O!k9SO~O!k9VO~O!k9VO~P%[Oa9XO~O!g9YO~O!k9ZO~O!](xi!^(xi~P#COOa%nO#`9cO'{%nO~O!](uy!k(uya(uy'{(uy~P!:{O!](kO!k(ty~O%j9fO~P&9eO!_'aO%j9fO~O#l$}qP$}qR$}q[$}qa$}qj$}qr$}q!S$}q!]$}q!l$}q!p$}q#R$}q#o$}q#p$}q#q$}q#r$}q#s$}q#t$}q#u$}q#v$}q#w$}q#y$}q#{$}q#|$}q'{$}q(b$}q(s$}q!k$}q!Y$}q'x$}q#`$}qv$}q!_$}q%j$}q!g$}q~P#/zO#l'kaP'kaR'ka['kaa'kaj'kar'ka!S'ka!l'ka!p'ka#R'ka#o'ka#p'ka#q'ka#r'ka#s'ka#t'ka#u'ka#v'ka#w'ka#y'ka#{'ka#|'ka'{'ka(b'ka(s'ka!k'ka!Y'ka'x'kav'ka!_'ka%j'ka!g'ka~P&6QO#l'maP'maR'ma['maa'maj'mar'ma!S'ma!l'ma!p'ma#R'ma#o'ma#p'ma#q'ma#r'ma#s'ma#t'ma#u'ma#v'ma#w'ma#y'ma#{'ma#|'ma'{'ma(b'ma(s'ma!k'ma!Y'ma'x'mav'ma!_'ma%j'ma!g'ma~P&6sO#l%PqP%PqR%Pq[%Pqa%Pqj%Pqr%Pq!S%Pq!]%Pq!l%Pq!p%Pq#R%Pq#o%Pq#p%Pq#q%Pq#r%Pq#s%Pq#t%Pq#u%Pq#v%Pq#w%Pq#y%Pq#{%Pq#|%Pq'{%Pq(b%Pq(s%Pq!k%Pq!Y%Pq'x%Pq#`%Pqv%Pq!_%Pq%j%Pq!g%Pq~P#/zO!]'Zi!k'Zi~P!:{O$P#cq!]#cq!^#cq~P#COO({$}OP%baR%ba[%baj%bar%ba!S%ba!l%ba!p%ba#R%ba#o%ba#p%ba#q%ba#r%ba#s%ba#t%ba#u%ba#v%ba#w%ba#y%ba#{%ba#|%ba$P%ba(b%ba(s%ba!]%ba!^%ba~On%ba!Q%ba'z%ba(|%ba~P&JxO(|%POP%daR%da[%daj%dar%da!S%da!l%da!p%da#R%da#o%da#p%da#q%da#r%da#s%da#t%da#u%da#v%da#w%da#y%da#{%da#|%da$P%da(b%da(s%da!]%da!^%da~On%da!Q%da'z%da({%da~P&MPOn>aO!Q*PO'z*QO(|%PO~P&JxOn>aO!Q*PO'z*QO({$}O~P&MPOR0nO!Q0nO!S0oO#S$dOP}a[}aj}an}ar}a!l}a!p}a#R}a#o}a#p}a#q}a#r}a#s}a#t}a#u}a#v}a#w}a#y}a#{}a#|}a$P}a'z}a(b}a(s}a({}a(|}a!]}a!^}a~O!Q*PO'z*QOP$taR$ta[$taj$tan$tar$ta!S$ta!l$ta!p$ta#R$ta#o$ta#p$ta#q$ta#r$ta#s$ta#t$ta#u$ta#v$ta#w$ta#y$ta#{$ta#|$ta$P$ta(b$ta(s$ta({$ta(|$ta!]$ta!^$ta~O!Q*PO'z*QOP$vaR$va[$vaj$van$var$va!S$va!l$va!p$va#R$va#o$va#p$va#q$va#r$va#s$va#t$va#u$va#v$va#w$va#y$va#{$va#|$va$P$va(b$va(s$va({$va(|$va!]$va!^$va~On>aO!Q*PO'z*QO({$}O(|%PO~OP%UaR%Ua[%Uaj%Uar%Ua!S%Ua!l%Ua!p%Ua#R%Ua#o%Ua#p%Ua#q%Ua#r%Ua#s%Ua#t%Ua#u%Ua#v%Ua#w%Ua#y%Ua#{%Ua#|%Ua$P%Ua(b%Ua(s%Ua!]%Ua!^%Ua~P'(UO$P$nq!]$nq!^$nq~P#COO$P$pq!]$pq!^$pq~P#COO!^9sO~O$P9tO~P!1_O!g#vO!]'fi!k'fi~O!g#vO(s'qO!]'fi!k'fi~O!]/sO!k)Qq~O!Y'hi!]'hi~P#/zO!]/|O!Y)Rq~Or9{O!g#vO(s'qO~O[9}O!Y9|O~P#/zO!Y9|O~Oj:TO!g#vO~Og(`y!](`y~P!1_O!]'oa!_'oa~P#/zOa%]q!_%]q'{%]q!]%]q~P#/zO[:YO~O!]1WO!^)Zq~O`:^O~O#`:_O!]'qa!^'qa~O!]5yO!^)Wi~P#COO!S:aO~O!_1rO%j:dO~O(WTO(ZUO(f:iO~O!]1}O!^)Xq~O!k:lO~O!k:mO~O!k:nO~O!k:nO~P%[O#`:qO!]#hy!^#hy~O!]#hy!^#hy~P#COO%j:vO~P&9eO!_'aO%j:vO~O$P#}y!]#}y!^#}y~P#COOP$}iR$}i[$}ij$}ir$}i!S$}i!l$}i!p$}i#R$}i#o$}i#p$}i#q$}i#r$}i#s$}i#t$}i#u$}i#v$}i#w$}i#y$}i#{$}i#|$}i$P$}i(b$}i(s$}i!]$}i!^$}i~P'(UO!Q*PO'z*QO(|%POP'jaR'ja['jaj'jan'jar'ja!S'ja!l'ja!p'ja#R'ja#o'ja#p'ja#q'ja#r'ja#s'ja#t'ja#u'ja#v'ja#w'ja#y'ja#{'ja#|'ja$P'ja(b'ja(s'ja({'ja!]'ja!^'ja~O!Q*PO'z*QOP'laR'la['laj'lan'lar'la!S'la!l'la!p'la#R'la#o'la#p'la#q'la#r'la#s'la#t'la#u'la#v'la#w'la#y'la#{'la#|'la$P'la(b'la(s'la({'la(|'la!]'la!^'la~O({$}OP%biR%bi[%bij%bin%bir%bi!Q%bi!S%bi!l%bi!p%bi#R%bi#o%bi#p%bi#q%bi#r%bi#s%bi#t%bi#u%bi#v%bi#w%bi#y%bi#{%bi#|%bi$P%bi'z%bi(b%bi(s%bi(|%bi!]%bi!^%bi~O(|%POP%diR%di[%dij%din%dir%di!Q%di!S%di!l%di!p%di#R%di#o%di#p%di#q%di#r%di#s%di#t%di#u%di#v%di#w%di#y%di#{%di#|%di$P%di'z%di(b%di(s%di({%di!]%di!^%di~O$P$py!]$py!^$py~P#COO$P#cy!]#cy!^#cy~P#COO!g#vO!]'fq!k'fq~O!]/sO!k)Qy~O!Y'hq!]'hq~P#/zOr;QO!g#vO(s'qO~O[;UO!Y;TO~P#/zO!Y;TO~Og(`!R!](`!R~P!1_Oa%]y!_%]y'{%]y!]%]y~P#/zO!]1WO!^)Zy~O!]5yO!^)Wq~O(U;]O~O!_1rO%j;`O~O!k;cO~O%j;hO~P&9eOP$}qR$}q[$}qj$}qr$}q!S$}q!l$}q!p$}q#R$}q#o$}q#p$}q#q$}q#r$}q#s$}q#t$}q#u$}q#v$}q#w$}q#y$}q#{$}q#|$}q$P$}q(b$}q(s$}q!]$}q!^$}q~P'(UO!Q*PO'z*QO(|%POP'kaR'ka['kaj'kan'kar'ka!S'ka!l'ka!p'ka#R'ka#o'ka#p'ka#q'ka#r'ka#s'ka#t'ka#u'ka#v'ka#w'ka#y'ka#{'ka#|'ka$P'ka(b'ka(s'ka({'ka!]'ka!^'ka~O!Q*PO'z*QOP'maR'ma['maj'man'mar'ma!S'ma!l'ma!p'ma#R'ma#o'ma#p'ma#q'ma#r'ma#s'ma#t'ma#u'ma#v'ma#w'ma#y'ma#{'ma#|'ma$P'ma(b'ma(s'ma({'ma(|'ma!]'ma!^'ma~OP%PqR%Pq[%Pqj%Pqr%Pq!S%Pq!l%Pq!p%Pq#R%Pq#o%Pq#p%Pq#q%Pq#r%Pq#s%Pq#t%Pq#u%Pq#v%Pq#w%Pq#y%Pq#{%Pq#|%Pq$P%Pq(b%Pq(s%Pq!]%Pq!^%Pq~P'(UOg%f!Z!]%f!Z#`%f!Z$P%f!Z~P!1_O!Y;lO~P#/zOr;mO!g#vO(s'qO~O[;oO!Y;lO~P#/zO!]'qq!^'qq~P#COO!]#h!Z!^#h!Z~P#COO#l%f!ZP%f!ZR%f!Z[%f!Za%f!Zj%f!Zr%f!Z!S%f!Z!]%f!Z!l%f!Z!p%f!Z#R%f!Z#o%f!Z#p%f!Z#q%f!Z#r%f!Z#s%f!Z#t%f!Z#u%f!Z#v%f!Z#w%f!Z#y%f!Z#{%f!Z#|%f!Z'{%f!Z(b%f!Z(s%f!Z!k%f!Z!Y%f!Z'x%f!Z#`%f!Zv%f!Z!_%f!Z%j%f!Z!g%f!Z~P#/zOr;xO!g#vO(s'qO~O!Y;yO~P#/zOr<QO!g#vO(s'qO~O!Y<RO~P#/zOP%f!ZR%f!Z[%f!Zj%f!Zr%f!Z!S%f!Z!l%f!Z!p%f!Z#R%f!Z#o%f!Z#p%f!Z#q%f!Z#r%f!Z#s%f!Z#t%f!Z#u%f!Z#v%f!Z#w%f!Z#y%f!Z#{%f!Z#|%f!Z$P%f!Z(b%f!Z(s%f!Z!]%f!Z!^%f!Z~P'(UOr<UO!g#vO(s'qO~Ov(gX~P1qO!Q%rO~P!)cO(V!lO~P!)cO!YfX!]fX#`fX~P%2eOP]XR]X[]Xj]Xr]X!Q]X!S]X!]]X!]fX!l]X!p]X#R]X#S]X#`]X#`fX#lfX#o]X#p]X#q]X#r]X#s]X#t]X#u]X#v]X#w]X#y]X#{]X#|]X$R]X(b]X(s]X({]X(|]X~O!gfX!k]X!kfX(sfX~P'MSOP<YOQ<YOSfOd>UOe!iOpkOr<YOskOtkOzkO|<YO!O<YO!SWO!WkO!XkO!_XO!i<]O!lZO!o<YO!p<YO!q<YO!s<^O!u<aO!x!hO$X!kO$o>SO(U)^O(WTO(ZUO(bVO(p[O~O!]<mO!^$ra~Oh%VOp%WOr%XOs$tOt$tOz%YO|%ZO!O<xO!S${O!_$|O!i>ZO!l$xO#k=OO$X%`O$u<zO$w<|O$z%aO(U(wO(WTO(ZUO(b$uO({$}O(|%PO~Ol)eO~P(#xOr!eX(s!eX~P#!uO!^]X!^fX~P'MSO!YfX!Y${X!]fX!]${X#`fX~P!0ZO#l<bO~O!g#vO#l<bO~O#`<rO~Oj<fO~O#`=RO!](xX!^(xX~O#`<rO!](vX!^(vX#`(vX~O#l=SO~Og=UO~P!1_O#l=[O~O#l=]O~Og=UO(U&ZO~O!g#vO#l=^O~O!g#vO#l=SO~O$P=_O~P#COO#l=`O~O#l=aO~O#l=fO~O#l=gO~O#l=hO~O#l=iO~O$P=jO~P!1_O$P=kO~P!1_Ol=vO~P7eOk#S#T#U#W#X#[#j#k#v$o$u$w$z%^%_%i%j%k%r%t%w%x%z%|~(PT#p!X'}(V#qs#o#rr!Q(O$^(U$`(f~",
		goto: "$9j)_PPPPPP)`PP)cP)tP+Y/_PPPP6pPP7WPP=XPPP@{PAePAePPPAePCmPAePAePAePCqPCvPDePI_PPPIcPPPPIcLfPPPLlM^PIcPIcPP! lIcPPPIcPIcP!#sIcP!'Z!(`!(iP!)]!)a!)]!,nPPPPPPP!-_!(`PP!-o!/`P!2nIcIc!2s!6P!:m!:m!>p!>xPPP!?OIcPPPPPPPPP!B_P!ClPPIc!D}PIcPIcIcIcIcIcPIc!FaP!IkP!LqP!Lu!MP!MT!MTP!IhP!MX!MXP#!_P#!cIcPIc#!i#%nCqAePAePAeAeP#&{AeAe#)_Ae#,VAe#.cAeAe#/R#1g#1g#1l#1u#1g#2QPP#1gPAe#2jAe#6iAeAe6pPPP#:nPPP#;X#;XP#;XP#;o#;XPP#;uP#;lP#;l#<Y#;l#<t#<z#<})cP#=Q)cP#=Z#=Z#=ZP)cP)cP)cP)cPP)cP#=a#=dP#=d)cP#=hP#=kP)cP)cP)cP)cP)cP)c)cPP#=q#=w#>S#>Y#>`#>f#>l#>z#?Q#?[#?b#?l#?r#@S#@Y#@z#A^#Ad#Aj#Ax#B_#DS#Db#Di#FT#Fc#HT#Hc#Hi#Ho#Hu#IP#IV#I]#Ig#Iy#JPPPPPPPPPPPP#JVPPPPPPP#Jz#NX$ q$ x$!QPPP$'lP$'u$*n$1X$1[$1_$2^$2a$2h$2pP$2v$2yP$3g$3k$4c$5X$5^$5t$5yPP$6d$6j$6n$6q$6u$6y$7u$8^$8u$8y$8|$9P$9Z$9^$9b$9fR!|RoqOXst!Z#d%m&r&t&u&w,v,{2`2cY!vQ'a-h1r6PQ%tvQ%|yQ&T|Q&j!VS'W!e-_Q'g!iS'm!r!yU*m$|*]*qQ+r%}S,P&V&WQ,g&dQ-f'`Q-p'hQ-x'nQ0_*sQ1e,RQ1|,hR=P<^%SdOPWXYZstuvw!Z!`!g!o#S#W#Z#d#o#u#x#{$O$P$Q$R$S$T$U$V$W$X$_$a$e%m%t&R&k&n&r&t&u&w&{'T'c's(U(W(^(e(y({)P*O*k+Z+`,s,v,{-l-t.S.Y.w/O/q0`0o0u1V1u2V2W2Z2]2`2c2e3U3[3p5O6X6i6j6m7Q8x9X9cS#q]<Z!r)`$Z$n'X)t-Z-b/Y2s4X5{6w:_:q<Y<]<^<a<b<c<d<e<f<g<h<i<j<k<l<m<o<r=P=R=S=U=^=_=h=i>VU+R%]<w<xQ+w&PQ,i&gQ,p&oQ0{+jQ1Q+lQ1]+xQ2U,nQ3d.jQ5d1PQ5j1WQ6`1}Q7^3hQ8d5kR9i7`'QkOPWXYZstuvw!Z!`!g!o#S#W#Z#d#o#u#x#{$O$P$Q$R$S$T$U$V$W$X$Z$_$a$e$n%m%t&R&k&n&o&r&t&u&w&{'T'X'c's(U(W(^(e(y({)P)t*O*k+Z+`+j,s,v,{-Z-b-l-t.S.Y.j.w/O/Y/q0`0o0u1V1u2V2W2Z2]2`2c2e2s3U3[3h3p4X5O5{6X6i6j6m6w7Q7`8x9X9c:_:q<Y<]<^<a<b<c<d<e<f<g<h<i<j<k<l<m<o<r=P=R=S=U=^=_=h=i>V!S!nQ!r!v!y!z$|'W'`'a'm'n'o*m*q*s*t-_-f-h-x0_0b1r6P6R%[$ti#v$b$c$d$x${%O%Q%^%_%c)z*S*U*W*Z*c*i*y*z+i+l,V,Y.i/S/g/p/{/|0O0c0e0l0m0r1i1l1t3g4b4c4n4s5U5`5c6W7[7z8U8Z8`8u9f9t9}:T:d:v;U;`;h;o<p<q<s<t<u<v<y<z<{<|<}=O=V=W=X=Y=[=]=`=a=b=c=d=e=f=g=j=k>S>[>]>`>aQ&X|Q&_!TS'U!e*]S']%i-cQ+w&PQ,S&WQ,i&gQ0q+UQ1]+xQ1b,OQ2T,mQ2U,nQ5j1WQ5s1dQ6`1}Q6c2PQ6d2SQ8d5kQ8g5pQ9Q6fQ:]8hQ:j8}R;Z:^rnOXst!V!Z#d%m&i&r&t&u&w,v,{2`2cR,k&k&z^OPXYstuvwz!Z!`!g!j!o#S#d#o#u#x#{$O$P$Q$R$S$T$U$V$W$X$Z$_$a$e$n%m%t&R&k&n&o&r&t&u&w&{'T'c's(W(^(e(y({)P)t*O*k+Z+`+j,s,v,{-Z-b-l-t.S.Y.j.w/O/Y/q0`0o0u1V1u2V2W2Z2]2`2c2e2s3U3[3h3p4X5O5{6X6i6j6m6w7Q7`8x9X9c:_:q<Y<]<^<a<b<c<d<e<f<g<h<i<j<k<l<m<o<r=P=R=S=U=^=_=h=i>U>V[#]WZ#W#Z'X(U!O%jm#h#i#l%e%h(_(i(j(k*Z+]+_+a.W.^._.`.b/p3`3a7XQ%wxQ%{yW&Q|&V&W,RQ&_!TQ'd!hQ'f!iQ(r#s`*[$x*`*d-X/s2h4e6vS+q%|%}Q+u&PQ,b&bQ,f&dS-o'g'hQ.l(sQ1U+rQ1[+xQ1^+yQ1a+}Q1w,cS1{,g,hQ2X,rQ3Q-pQ5i1WQ5m1ZQ5r1cQ6_1|Q8c5kQ8f5oQ8j5tQ:X8bR;X:Y!U$zi$d%O%Q%^%_%c*S*U*c*y*z/S/{0c0e0l0m0r4c5U8Z9t>S>[>]!^%yy!i!u%{%|%}'V'f'g'h'l'v*l+q+r-[-o-p-w0U0X1U2y3Q3X4v4w4z8R:PQ+k%wQ,W&[Q,Z&]Q,e&dQ.k(rQ1v,bU1z,f,g,hQ3i.lQ6Y1wS6^1{1|Q8|6_#f>W#v$b$c$x${)z*W*Z*i+i+l,V,Y.i/g/p/|0O1i1l1t3g4b4n4s5`5c6W7[7z8U8`8u9f9}:T:d:v;U;`;h;o<s<u<y<{<}=V=X=[=`=b=d=f=j>`>ao>X<p<q<t<v<z<|=O=W=Y=]=a=c=e=g=kW%Ti%V*{>SS&[!Q&iQ&]!RQ&^!SU+P%[%d=vR,U&Y%]%Si#v$b$c$d$x${%O%Q%^%_%c)z*S*U*W*Z*c*i*y*z+i+l,V,Y.i/S/g/p/{/|0O0c0e0l0m0r1i1l1t3g4b4c4n4s5U5`5c6W7[7z8U8Z8`8u9f9t9}:T:d:v;U;`;h;o<p<q<s<t<u<v<y<z<{<|<}=O=V=W=X=Y=[=]=`=a=b=c=d=e=f=g=j=k>S>[>]>`>aT){$u)|V+R%]<w<xW']!e%i*]-cS)O#y#zQ+f%rQ+|&SS.e(n(oQ1m,[Q5X0nR8m5y'QkOPWXYZstuvw!Z!`!g!o#S#W#Z#d#o#u#x#{$O$P$Q$R$S$T$U$V$W$X$Z$_$a$e$n%m%t&R&k&n&o&r&t&u&w&{'T'X'c's(U(W(^(e(y({)P)t*O*k+Z+`+j,s,v,{-Z-b-l-t.S.Y.j.w/O/Y/q0`0o0u1V1u2V2W2Z2]2`2c2e2s3U3[3h3p4X5O5{6X6i6j6m6w7Q7`8x9X9c:_:q<Y<]<^<a<b<c<d<e<f<g<h<i<j<k<l<m<o<r=P=R=S=U=^=_=h=i>V$i$^c#Y#e%q%s%u(T(Z(u(z)S)T)U)V)W)X)Y)Z)[)])_)a)c)h)r+g+{-]-{.Q.V.X.v.y.}/P/Q/R/e0s2q2v3S3Z3o3t3u3v3w3x3y3z3{3|3}4O4P4Q4T4U4]5]5g6y7P7U7e7f7o7p8o9]9a9k9q9r:s;[;d<[=yT#TV#U'RkOPWXYZstuvw!Z!`!g!o#S#W#Z#d#o#u#x#{$O$P$Q$R$S$T$U$V$W$X$Z$_$a$e$n%m%t&R&k&n&o&r&t&u&w&{'T'X'c's(U(W(^(e(y({)P)t*O*k+Z+`+j,s,v,{-Z-b-l-t.S.Y.j.w/O/Y/q0`0o0u1V1u2V2W2Z2]2`2c2e2s3U3[3h3p4X5O5{6X6i6j6m6w7Q7`8x9X9c:_:q<Y<]<^<a<b<c<d<e<f<g<h<i<j<k<l<m<o<r=P=R=S=U=^=_=h=i>VQ'Y!eR2t-_!W!nQ!e!r!v!y!z$|'W'`'a'm'n'o*]*m*q*s*t-_-f-h-x0_0b1r6P6RR1o,^nqOXst!Z#d%m&r&t&u&w,v,{2`2cQ&y!^Q'w!xS(t#u<bQ+o%zQ,`&_Q,a&aQ-m'eQ-z'pS.u(y=SS0t+Z=^Q1S+pQ1q,_Q2g,}Q2i-OQ2p-YQ3O-nQ3R-rS5^0u=hQ5e1TS5h1V=iQ6x2rQ6|3PQ7R3WQ8a5fQ9^6zQ9_6}Q9b7SR:p9Z$d$]c#Y#e%s%u(T(Z(u(z)S)T)U)V)W)X)Y)Z)[)])_)a)c)h)r+g+{-]-{.Q.V.X.v.y.}/Q/R/e0s2q2v3S3Z3o3t3u3v3w3x3y3z3{3|3}4O4P4Q4T4U4]5]5g6y7P7U7e7f7o7p8o9]9a9k9q9r:s;[;d<[=yS(p#p'jQ)Q#zS+e%q/PS.f(o(qR3b.g'QkOPWXYZstuvw!Z!`!g!o#S#W#Z#d#o#u#x#{$O$P$Q$R$S$T$U$V$W$X$Z$_$a$e$n%m%t&R&k&n&o&r&t&u&w&{'T'X'c's(U(W(^(e(y({)P)t*O*k+Z+`+j,s,v,{-Z-b-l-t.S.Y.j.w/O/Y/q0`0o0u1V1u2V2W2Z2]2`2c2e2s3U3[3h3p4X5O5{6X6i6j6m6w7Q7`8x9X9c:_:q<Y<]<^<a<b<c<d<e<f<g<h<i<j<k<l<m<o<r=P=R=S=U=^=_=h=i>VS#q]<ZQ&t!XQ&u!YQ&w![Q&x!]R2_,yQ'b!hQ+h%wQ-k'dS.h(r+kQ2|-jW3f.k.l0z0|Q6{2}W7Y3c3e3i5bU9e7Z7]7_U:u9g9h9jS;f:t:wQ;t;gR;|;uU!wQ'a-hT5}1r6P!Q_OXZ`st!V!Z#d#h%e%m&i&k&r&t&u&w(k,v,{._2`2c]!pQ!r'a-h1r6PT#q]<Z%^{OPWXYZstuvw!Z!`!g!o#S#W#Z#d#o#u#x#{$O$P$Q$R$S$T$U$V$W$X$_$a$e%m%t&R&k&n&o&r&t&u&w&{'T'c's(U(W(^(e(y({)P*O*k+Z+`+j,s,v,{-l-t.S.Y.j.w/O/q0`0o0u1V1u2V2W2Z2]2`2c2e3U3[3h3p5O6X6i6j6m7Q7`8x9X9cS)O#y#zS.e(n(o!s=o$Z$n'X)t-Z-b/Y2s4X5{6w:_:q<Y<]<^<a<b<c<d<e<f<g<h<i<j<k<l<m<o<r=P=R=S=U=^=_=h=i>VU$fd)`,pS(q#p'jU*x%R(x4SU0p+Q.q7kQ5b0{Q7Z3dQ9h7^R:w9im!tQ!r!v!y!z'a'm'n'o-h-x1r6P6RQ'u!uQ(g#gS-v'l'xQ/v*_Q0U*lQ3Y-yQ4j/wQ4v0WQ4w0XQ4|0aQ7v4dS8R4x4zS8V4}5PQ9v7wQ9z7}Q:P8SQ:U8XS;P9{9|S;k;Q;TS;w;l;mS<P;x;yS<T<Q<RR<W<UQ#wbQ't!uQ(f#gS(h#m+YQ+[%fQ+m%xQ+s&OU-u'l'u'xQ.Z(gU/u*_*b/zQ0V*lQ0Y*nQ1R+nQ1x,dS3V-v-yQ3_.cS4i/v/wQ4r0SS4u0U0aQ4y0ZQ6[1yQ7T3YS7u4d4fQ7y4jU8Q4v4|5PQ8T4{Q8z6]S9u7v7wQ9y7}Q:R8VQ:S8WQ:g8{Q:}9vS;O9z9|Q;W:UQ;b:hS;j;P;TS;v;k;lS<O;w;yS<S<P<RQ<V<TQ<X<WQ=r=mQ>O=wR>P=xV!wQ'a-h%^aOPWXYZstuvw!Z!`!g!o#S#W#Z#d#o#u#x#{$O$P$Q$R$S$T$U$V$W$X$_$a$e%m%t&R&k&n&o&r&t&u&w&{'T'c's(U(W(^(e(y({)P*O*k+Z+`+j,s,v,{-l-t.S.Y.j.w/O/q0`0o0u1V1u2V2W2Z2]2`2c2e3U3[3h3p5O6X6i6j6m7Q7`8x9X9cS#wz!j!r=l$Z$n'X)t-Z-b/Y2s4X5{6w:_:q<Y<]<^<a<b<c<d<e<f<g<h<i<j<k<l<m<o<r=P=R=S=U=^=_=h=i>VR=r>U%^bOPWXYZstuvw!Z!`!g!o#S#W#Z#d#o#u#x#{$O$P$Q$R$S$T$U$V$W$X$_$a$e%m%t&R&k&n&o&r&t&u&w&{'T'c's(U(W(^(e(y({)P*O*k+Z+`+j,s,v,{-l-t.S.Y.j.w/O/q0`0o0u1V1u2V2W2Z2]2`2c2e3U3[3h3p5O6X6i6j6m7Q7`8x9X9cQ%fj!^%xy!i!u%{%|%}'V'f'g'h'l'v*l+q+r-[-o-p-w0U0X1U2y3Q3X4v4w4z8R:PS&Oz!jQ+n%yQ,d&dW1y,e,f,g,hU6]1z1{1|S8{6^6_Q:h8|!r=m$Z$n'X)t-Z-b/Y2s4X5{6w:_:q<Y<]<^<a<b<c<d<e<f<g<h<i<j<k<l<m<o<r=P=R=S=U=^=_=h=i>VQ=w>TR=x>U%QeOPXYstuvw!Z!`!g!o#S#d#o#u#x#{$O$P$Q$R$S$T$U$V$W$X$_$a$e%m%t&R&k&n&r&t&u&w&{'T'c's(W(^(e(y({)P*O*k+Z+`+j,s,v,{-l-t.S.Y.j.w/O/q0`0o0u1V1u2V2W2Z2]2`2c2e3U3[3h3p5O6X6i6j6m7Q7`8x9X9cY#bWZ#W#Z(U!O%jm#h#i#l%e%h(_(i(j(k*Z+]+_+a.W.^._.`.b/p3`3a7X`*[$x*`*d-X/s2h4e6vQ,q&oQ2X,r!p=n$Z$n)t-Z-b/Y2s4X5{6w:_:q<Y<]<^<a<b<c<d<e<f<g<h<i<j<k<l<m<o<r=P=R=S=U=^=_=h=i>VR=q'XU'^!e%i*]R2w-cX'[!e%i*]-c%SdOPWXYZstuvw!Z!`!g!o#S#W#Z#d#o#u#x#{$O$P$Q$R$S$T$U$V$W$X$_$a$e%m%t&R&k&n&r&t&u&w&{'T'c's(U(W(^(e(y({)P*O*k+Z+`,s,v,{-l-t.S.Y.w/O/q0`0o0u1V1u2V2W2Z2]2`2c2e3U3[3p5O6X6i6j6m7Q8x9X9c!r)`$Z$n'X)t-Z-b/Y2s4X5{6w:_:q<Y<]<^<a<b<c<d<e<f<g<h<i<j<k<l<m<o<r=P=R=S=U=^=_=h=i>VQ,p&oQ0{+jQ3d.jQ7^3hR9i7`!b$Tc#Y%q(T(Z(u(z)[)])a)h+{-{.Q.V.X.v.y/e0s3S3Z3o4P5]5g7P7U7e9a:s<[!P<h)_)r-]/P2q2v3t3}4O4T4]6y7f7o7p8o9]9k9q9r;[;d=y!f$Vc#Y%q(T(Z(u(z)X)Y)[)])a)h+{-{.Q.V.X.v.y/e0s3S3Z3o4P5]5g7P7U7e9a:s<[!T<j)_)r-]/P2q2v3t3z3{3}4O4T4]6y7f7o7p8o9]9k9q9r;[;d=y!^$Zc#Y%q(T(Z(u(z)a)h+{-{.Q.V.X.v.y/e0s3S3Z3o4P5]5g7P7U7e9a:s<[Q4c/nz>V)_)r-]/P2q2v3t4T4]6y7f7o7p8o9]9k9q9r;[;d=yQ>[>^R>]>_'QkOPWXYZstuvw!Z!`!g!o#S#W#Z#d#o#u#x#{$O$P$Q$R$S$T$U$V$W$X$Z$_$a$e$n%m%t&R&k&n&o&r&t&u&w&{'T'X'c's(U(W(^(e(y({)P)t*O*k+Z+`+j,s,v,{-Z-b-l-t.S.Y.j.w/O/Y/q0`0o0u1V1u2V2W2Z2]2`2c2e2s3U3[3h3p4X5O5{6X6i6j6m6w7Q7`8x9X9c:_:q<Y<]<^<a<b<c<d<e<f<g<h<i<j<k<l<m<o<r=P=R=S=U=^=_=h=i>VS$oh$pR4Y/X'XgOPWXYZhstuvw!Z!`!g!o#S#W#Z#d#o#u#x#{$O$P$Q$R$S$T$U$V$W$X$Z$_$a$e$n$p%m%t&R&k&n&o&r&t&u&w&{'T'X'c's(U(W(^(e(y({)P)t*O*k+Z+`+j,s,v,{-Z-b-l-t.S.Y.j.w/O/X/Y/q0`0o0u1V1u2V2W2Z2]2`2c2e2s3U3[3h3p4X5O5{6X6i6j6m6w7Q7`8x9X9c:_:q<Y<]<^<a<b<c<d<e<f<g<h<i<j<k<l<m<o<r=P=R=S=U=^=_=h=i>VT$kf$qQ$ifS)k$l)oR)w$qT$jf$qT)m$l)o'XhOPWXYZhstuvw!Z!`!g!o#S#W#Z#d#o#u#x#{$O$P$Q$R$S$T$U$V$W$X$Z$_$a$e$n$p%m%t&R&k&n&o&r&t&u&w&{'T'X'c's(U(W(^(e(y({)P)t*O*k+Z+`+j,s,v,{-Z-b-l-t.S.Y.j.w/O/X/Y/q0`0o0u1V1u2V2W2Z2]2`2c2e2s3U3[3h3p4X5O5{6X6i6j6m6w7Q7`8x9X9c:_:q<Y<]<^<a<b<c<d<e<f<g<h<i<j<k<l<m<o<r=P=R=S=U=^=_=h=i>VT$oh$pQ$rhR)v$p%^jOPWXYZstuvw!Z!`!g!o#S#W#Z#d#o#u#x#{$O$P$Q$R$S$T$U$V$W$X$_$a$e%m%t&R&k&n&o&r&t&u&w&{'T'c's(U(W(^(e(y({)P*O*k+Z+`+j,s,v,{-l-t.S.Y.j.w/O/q0`0o0u1V1u2V2W2Z2]2`2c2e3U3[3h3p5O6X6i6j6m7Q7`8x9X9c!s>T$Z$n'X)t-Z-b/Y2s4X5{6w:_:q<Y<]<^<a<b<c<d<e<f<g<h<i<j<k<l<m<o<r=P=R=S=U=^=_=h=i>V#glOPXZst!Z!`!o#S#d#o#{$n%m&k&n&o&r&t&u&w&{'T'c)P)t*k+`+j,s,v,{-l.j/Y/q0`0o1u2V2W2Z2]2`2c2e3h4X5O6X6i6j6m7`8x9X!U%Ri$d%O%Q%^%_%c*S*U*c*y*z/S/{0c0e0l0m0r4c5U8Z9t>S>[>]#f(x#v$b$c$x${)z*W*Z*i+i+l,V,Y.i/g/p/|0O1i1l1t3g4b4n4s5`5c6W7[7z8U8`8u9f9}:T:d:v;U;`;h;o<s<u<y<{<}=V=X=[=`=b=d=f=j>`>aQ+V%aQ/f*Po4S<p<q<t<v<z<|=O=W=Y=]=a=c=e=g=k!U$yi$d%O%Q%^%_%c*S*U*c*y*z/S/{0c0e0l0m0r4c5U8Z9t>S>[>]Q*e$zU*n$|*]*qQ+W%bQ0Z*o#f=t#v$b$c$x${)z*W*Z*i+i+l,V,Y.i/g/p/|0O1i1l1t3g4b4n4s5`5c6W7[7z8U8`8u9f9}:T:d:v;U;`;h;o<s<u<y<{<}=V=X=[=`=b=d=f=j>`>an=u<p<q<t<v<z<|=O=W=Y=]=a=c=e=g=kQ=z>WQ={>XQ=|>YR=}>Z!U%Ri$d%O%Q%^%_%c*S*U*c*y*z/S/{0c0e0l0m0r4c5U8Z9t>S>[>]#f(x#v$b$c$x${)z*W*Z*i+i+l,V,Y.i/g/p/|0O1i1l1t3g4b4n4s5`5c6W7[7z8U8`8u9f9}:T:d:v;U;`;h;o<s<u<y<{<}=V=X=[=`=b=d=f=j>`>ao4S<p<q<t<v<z<|=O=W=Y=]=a=c=e=g=knoOXst!Z#d%m&r&t&u&w,v,{2`2cS*h${*ZQ-U'OQ-V'QR4m/|%[%Si#v$b$c$d$x${%O%Q%^%_%c)z*S*U*W*Z*c*i*y*z+i+l,V,Y.i/S/g/p/{/|0O0c0e0l0m0r1i1l1t3g4b4c4n4s5U5`5c6W7[7z8U8Z8`8u9f9t9}:T:d:v;U;`;h;o<p<q<s<t<u<v<y<z<{<|<}=O=V=W=X=Y=[=]=`=a=b=c=d=e=f=g=j=k>S>[>]>`>aQ,X&]Q1k,ZQ5w1jR8l5xV*p$|*]*qU*p$|*]*qT6O1r6PS0S*k/qQ4{0`T8W5O:aQ+m%xQ0Y*nQ1R+nQ1x,dQ6[1yQ8z6]Q:g8{R;b:h!U%Oi$d%O%Q%^%_%c*S*U*c*y*z/S/{0c0e0l0m0r4c5U8Z9t>S>[>]x*S$v)f*T*w+X/y0g0h4V4k5V5W5[7t8Y:V:|=s>Q>RS0c*v0d#f<s#v$b$c$x${)z*W*Z*i+i+l,V,Y.i/g/p/|0O1i1l1t3g4b4n4s5`5c6W7[7z8U8`8u9f9}:T:d:v;U;`;h;o<s<u<y<{<}=V=X=[=`=b=d=f=j>`>an<t<p<q<t<v<z<|=O=W=Y=]=a=c=e=g=k!d=V(v)d*^*g.m.p.t/b/n0P0y1h3l4`4l4p5v7a7d7{8O8]8_9x:Q:W;R;V;i;n;z>^>_`=W4R7g7j7n9l:x:{;}S=b.o3mT=c7i9o!U%Qi$d%O%Q%^%_%c*S*U*c*y*z/S/{0c0e0l0m0r4c5U8Z9t>S>[>]|*U$v)f*V*v+X/j/y0g0h4V4k5Q5V5W5[7t8Y:V:|=s>Q>RS0e*w0f#f<u#v$b$c$x${)z*W*Z*i+i+l,V,Y.i/g/p/|0O1i1l1t3g4b4n4s5`5c6W7[7z8U8`8u9f9}:T:d:v;U;`;h;o<s<u<y<{<}=V=X=[=`=b=d=f=j>`>an<v<p<q<t<v<z<|=O=W=Y=]=a=c=e=g=k!h=X(v)d*^*g.n.o.t/b/n0P0y1h3j3l4`4l4p5v7a7b7d7{8O8]8_9x:Q:W;R;V;i;n;z>^>_d=Y4R7h7i7n9l9m:x:y:{;}S=d.p3nT=e7j9prnOXst!V!Z#d%m&i&r&t&u&w,v,{2`2cQ&f!UR,s&ornOXst!V!Z#d%m&i&r&t&u&w,v,{2`2cR&f!UQ,]&^R1g,UsnOXst!V!Z#d%m&i&r&t&u&w,v,{2`2cQ1s,bS6V1v1wU8t6T6U6YS:c8v8wS;^:b:eQ;q;_R;{;rQ&m!VR,l&iR6c2PR:j8}W&Q|&V&W,RR1^+yQ&r!WR,v&sR,|&xT2a,{2cR-Q&yQ-P&yR2j-QQ'z!{R-|'zSsOtQ#dXT%ps#dQ#OTR'|#OQ#RUR(O#RQ)|$uR/c)|Q#UVR(R#UQ#XWU(X#X(Y.TQ(Y#YR.T(ZQ-`'YR2u-`Q.x(zS3q.x3rR3r.yQ-h'aR2z-hY!rQ'a-h1r6PR'k!rQ/T)fR4W/TU#_W%h*ZU(`#_(a.UQ(a#`R.U([Q-d'^R2x-dt`OXst!V!Z#d%m&i&k&r&t&u&w,v,{2`2cS#hZ%eU#r`#h._R._(kQ(l#jQ.[(hW.d(l.[3]7VQ3].]R7V3^Q)o$lR/Z)oQ$phR)u$pQ$`cU)b$`.P<nQ.P<[R<n)rQ/t*_W4g/t4h7x9wU4h/u/v/wS7x4i4jR9w7y$e*R$v(v)d)f*^*g*v*w+S+T+X.o.p.r.s.t/b/j/l/n/y0P0g0h0y1h3j3k3l4R4V4`4k4l4p5Q5S5V5W5[5v7a7b7c7d7i7j7l7m7n7t7{8O8Y8]8_9l9m9n9x:Q:V:W:x:y:z:{:|;R;V;i;n;z;}=s>Q>R>^>_Q/}*gU4o/}4q7|Q4q0PR7|4pS*q$|*]R0]*qx*T$v)f*v*w+X/y0g0h4V4k5V5W5[7t8Y:V:|=s>Q>R!d.m(v)d*^*g.o.p.t/b/n0P0y1h3l4`4l4p5v7a7d7{8O8]8_9x:Q:W;R;V;i;n;z>^>_U/k*T.m7ga7g4R7i7j7n9l:x:{;}Q0d*vQ3m.oU5R0d3m9oR9o7i|*V$v)f*v*w+X/j/y0g0h4V4k5Q5V5W5[7t8Y:V:|=s>Q>R!h.n(v)d*^*g.o.p.t/b/n0P0y1h3j3l4`4l4p5v7a7b7d7{8O8]8_9x:Q:W;R;V;i;n;z>^>_U/m*V.n7he7h4R7i7j7n9l9m:x:y:{;}Q0f*wQ3n.pU5T0f3n9pR9p7jQ*|%UR0j*|Q5a0yR8^5aQ+b%kR0x+bQ5z1mS8n5z:`R:`8oQ,_&_R1p,_Q6P1rR8q6PQ2O,iS6a2O9OR9O6cQ1X+uW5l1X5n8e:ZQ5n1[Q8e5mR:Z8fQ+z&QR1_+zQ2c,{R6q2cYrOXst#dQ&v!ZQ+d%mQ,u&rQ,w&tQ,x&uQ,z&wQ2^,vS2a,{2cR6p2`Q%opQ&z!_Q&}!aQ'P!bQ'R!cQ'r!uQ+c%lQ+o%zQ,T&XQ,k&mQ-S&|W-s'l't'u'xQ-z'pQ0[*pQ1S+pQ1f,SS2R,l,oQ2k-RQ2l-UQ2m-VQ3R-rW3T-u-v-y-{Q5e1TQ5q1bQ5u1hQ6Z1xQ6e2TQ6o2_U7O3S3V3YQ7R3WQ8a5fQ8i5sQ8k5vQ8p6OQ8y6[Q9P6dS9`7P7TQ9b7SQ:[8gQ:f8zQ:k9QQ:r9aQ;Y:]Q;a:gQ;e:sQ;p;ZR;s;bQ%zyQ'e!iQ'p!uU+p%{%|%}Q-Y'VU-n'f'g'hS-r'l'vQ0T*lS1T+q+rQ2r-[S3P-o-pQ3W-wS4t0U0XQ5f1UQ6z2yQ6}3QQ7S3XU8P4v4w4zQ:O8RR;S:PS$wi>SR*}%VU%Ui%V>SR0i*{Q$viS(v#v+lS)d$b$cQ)f$dQ*^$xS*g${*ZQ*v%OQ*w%QQ+S%^Q+T%_Q+X%cQ.o<sQ.p<uQ.r<yQ.s<{Q.t<}Q/b)zQ/j*SQ/l*UQ/n*WQ/y*cS0P*i/pQ0g*yQ0h*zl0y+i,Y.i1l1t3g6W7[8u9f:d:v;`;hQ1h,VQ3j=VQ3k=XQ3l=[S4R<p<qQ4V/SS4`/g4bQ4k/{Q4l/|Q4p0OQ5Q0cQ5S0eQ5V0lQ5W0mQ5[0rQ5v1iQ7a=`Q7b=bQ7c=dQ7d=fQ7i<tQ7j<vQ7l<zQ7m<|Q7n=OQ7t4cQ7{4nQ8O4sQ8Y5UQ8]5`Q8_5cQ9l=]Q9m=WQ9n=YQ9x7zQ:Q8UQ:V8ZQ:W8`Q:x=aQ:y=cQ:z=eQ:{=gQ:|9tQ;R9}Q;V:TQ;i=jQ;n;UQ;z;oQ;}=kQ=s>SQ>Q>[Q>R>]Q>^>`R>_>aQ+Q%]Q.q<wR7k<xnpOXst!Z#d%m&r&t&u&w,v,{2`2cQ!fPS#fZ#oQ&|!`W'i!o*k0`5OQ(Q#SQ)R#{Q)s$nS,o&k&nQ,t&oQ-R&{S-W'T/qQ-j'cQ.{)PQ/_)tQ0v+`Q0|+jQ2[,sQ2}-lQ3e.jQ4[/YQ5Y0oQ6U1uQ6g2VQ6h2WQ6l2ZQ6n2]Q6s2eQ7_3hQ7q4XQ8w6XQ9T6iQ9U6jQ9W6mQ9j7`Q:e8xR:o9X#[cOPXZst!Z!`!o#d#o#{%m&k&n&o&r&t&u&w&{'T'c)P*k+`+j,s,v,{-l.j/q0`0o1u2V2W2Z2]2`2c2e3h5O6X6i6j6m7`8x9XQ#YWQ#eYQ%quQ%svS%uw!gS(T#W(WQ(Z#ZQ(u#uQ(z#xQ)S$OQ)T$PQ)U$QQ)V$RQ)W$SQ)X$TQ)Y$UQ)Z$VQ)[$WQ)]$XQ)_$ZQ)a$_Q)c$aQ)h$eW)r$n)t/Y4XQ+g%tQ+{&RS-]'X2sQ-{'sS.Q(U.SQ.V(^Q.X(eQ.v(yQ.y({Q.}<YQ/P<]Q/Q<^Q/R<aQ/e*OQ0s+ZQ2q-ZQ2v-bQ3S-tQ3Z.YQ3o.wQ3t<bQ3u<cQ3v<dQ3w<eQ3x<fQ3y<gQ3z<hQ3{<iQ3|<jQ3}<kQ4O<lQ4P/OQ4Q<oQ4T<rQ4U=PQ4]<mQ5]0uQ5g1VQ6y=RQ7P3UQ7U3[Q7e3pQ7f=SQ7o=UQ7p=^Q8o5{Q9]6wQ9a7QQ9k=_Q9q=hQ9r=iQ:s9cQ;[:_Q;d:qQ<[#SR=y>VR#[WR'Z!el!tQ!r!v!y!z'a'm'n'o-h-x1r6P6RS'V!e-_U*l$|*]*qS-['W'`S0X*m*sQ0a*tQ2y-fQ4z0_R5P0bR(|#xQ!fQT-g'a-h]!qQ!r'a-h1r6PQ#p]R'j<ZR)g$dY!uQ'a-h1r6PQ'l!rS'v!v!yS'x!z6RS-w'm'nQ-y'oR3X-xT#kZ%eS#jZ%eS%km,rU(h#h#i#lS.](i(jQ.a(kQ0w+aQ3^.^U3_._.`.bS7W3`3aR9d7Xd#^W#W#Z%h(U(_*Z+].W/pt#gZm#h#i#l%e(i(j(k+a,r.^._.`.b3`3a7XT=p'X+_V#aW%h*ZU#`W%h*ZS(V#W(_U([#Z+]/pS-^'X+_T.R(U.WV'_!e%i*]S*_$x*dQ/w*`Q2Y,rQ2o-XQ4d/sQ6u2hQ7w4eR9[6vQ$lfR)y$qT)n$l)oR4Z/XT*a$x*dT*j${*ZQ0z+iQ1j,YQ3c.iQ5x1lQ6T1tQ7]3gQ8v6WQ9g7[Q:b8uQ:t9fQ;_:dQ;g:vQ;r;`R;u;hnqOXst!Z#d%m&r&t&u&w,v,{2`2cQ&l!VR,k&itmOXst!U!V!Z#d%m&i&r&t&u&w,v,{2`2cR,r&oT%lm,rR1n,[R,j&gQ&U|S,Q&V&WR1a,RR+v&PT&p!W&sT&q!W&sT2b,{2c",
		nodeNames: "⚠ ArithOp ArithOp ?. JSXStartTag LineComment BlockComment Script Hashbang ExportDeclaration export Star as VariableName String Escape from ; default FunctionDeclaration async function VariableDefinition > < TypeParamList in out const TypeDefinition extends ThisType this LiteralType ArithOp Number BooleanLiteral TemplateType InterpolationEnd Interpolation InterpolationStart NullType null VoidType void TypeofType typeof MemberExpression . PropertyName [ TemplateString Escape Interpolation super RegExp ] ArrayExpression Spread , } { ObjectExpression Property async get set PropertyDefinition Block : NewTarget new NewExpression ) ( ArgList UnaryExpression delete LogicOp BitOp YieldExpression yield AwaitExpression await ParenthesizedExpression ClassExpression class ClassBody MethodDeclaration Decorator @ MemberExpression PrivatePropertyName CallExpression TypeArgList CompareOp < declare Privacy static abstract override PrivatePropertyDefinition PropertyDeclaration readonly accessor Optional TypeAnnotation Equals StaticBlock FunctionExpression ArrowFunction ParamList ParamList ArrayPattern ObjectPattern PatternProperty VariableDefinition Privacy readonly Arrow MemberExpression BinaryExpression ArithOp ArithOp ArithOp ArithOp BitOp CompareOp instanceof satisfies CompareOp BitOp BitOp BitOp LogicOp LogicOp ConditionalExpression LogicOp LogicOp AssignmentExpression UpdateOp PostfixExpression CallExpression InstantiationExpression TaggedTemplateExpression DynamicImport import ImportMeta JSXElement JSXSelfCloseEndTag JSXSelfClosingTag JSXIdentifier JSXBuiltin JSXIdentifier JSXNamespacedName JSXMemberExpression JSXSpreadAttribute JSXAttribute JSXAttributeValue JSXEscape JSXEndTag JSXOpenTag JSXFragmentTag JSXText JSXEscape JSXStartCloseTag JSXCloseTag PrefixCast < ArrowFunction TypeParamList SequenceExpression InstantiationExpression KeyofType keyof UniqueType unique ImportType InferredType infer TypeName ParenthesizedType FunctionSignature ParamList NewSignature IndexedType TupleType Label ArrayType ReadonlyType ObjectType MethodType PropertyType IndexSignature PropertyDefinition CallSignature TypePredicate asserts is NewSignature new UnionType LogicOp IntersectionType LogicOp ConditionalType ParameterizedType ClassDeclaration abstract implements type VariableDeclaration let var using TypeAliasDeclaration InterfaceDeclaration interface EnumDeclaration enum EnumBody NamespaceDeclaration namespace module AmbientDeclaration declare GlobalDeclaration global ClassDeclaration ClassBody AmbientFunctionDeclaration ExportGroup VariableName VariableName ImportDeclaration defer ImportGroup ForStatement for ForSpec ForInSpec ForOfSpec of WhileStatement while WithStatement with DoStatement do IfStatement if else SwitchStatement switch SwitchBody CaseLabel case DefaultLabel TryStatement try CatchClause catch FinallyClause finally ReturnStatement return ThrowStatement throw BreakStatement break ContinueStatement continue DebuggerStatement debugger LabeledStatement ExpressionStatement SingleExpression SingleClassItem",
		maxTerm: 382,
		context: trackNewline,
		nodeProps: [
			[
				"isolate",
				-8,
				5,
				6,
				14,
				37,
				39,
				51,
				53,
				55,
				""
			],
			[
				"group",
				-26,
				9,
				17,
				19,
				68,
				208,
				212,
				216,
				217,
				219,
				222,
				225,
				235,
				238,
				244,
				246,
				248,
				250,
				253,
				259,
				265,
				267,
				269,
				271,
				273,
				275,
				276,
				"Statement",
				-34,
				13,
				14,
				32,
				35,
				36,
				42,
				51,
				54,
				55,
				57,
				62,
				70,
				72,
				76,
				80,
				82,
				84,
				85,
				110,
				111,
				121,
				122,
				137,
				140,
				142,
				143,
				144,
				145,
				146,
				148,
				149,
				168,
				170,
				172,
				"Expression",
				-23,
				31,
				33,
				37,
				41,
				43,
				45,
				174,
				176,
				178,
				179,
				181,
				182,
				183,
				185,
				186,
				187,
				189,
				190,
				191,
				202,
				204,
				206,
				207,
				"Type",
				-3,
				88,
				103,
				109,
				"ClassItem"
			],
			[
				"openedBy",
				23,
				"<",
				38,
				"InterpolationStart",
				56,
				"[",
				60,
				"{",
				73,
				"(",
				161,
				"JSXStartCloseTag"
			],
			[
				"closedBy",
				-2,
				24,
				169,
				">",
				40,
				"InterpolationEnd",
				50,
				"]",
				61,
				"}",
				74,
				")",
				166,
				"JSXEndTag"
			]
		],
		propSources: [jsHighlight],
		skippedNodes: [
			0,
			5,
			6,
			279
		],
		repeatNodeCount: 37,
		tokenData: "$Fq07[R!bOX%ZXY+gYZ-yZ[+g[]%Z]^.c^p%Zpq+gqr/mrs3cst:_tuEruvJSvwLkwx! Yxy!'iyz!(sz{!)}{|!,q|}!.O}!O!,q!O!P!/Y!P!Q!9j!Q!R#:O!R![#<_![!]#I_!]!^#Jk!^!_#Ku!_!`$![!`!a$$v!a!b$*T!b!c$,r!c!}Er!}#O$-|#O#P$/W#P#Q$4o#Q#R$5y#R#SEr#S#T$7W#T#o$8b#o#p$<r#p#q$=h#q#r$>x#r#s$@U#s$f%Z$f$g+g$g#BYEr#BY#BZ$A`#BZ$ISEr$IS$I_$A`$I_$I|Er$I|$I}$Dk$I}$JO$Dk$JO$JTEr$JT$JU$A`$JU$KVEr$KV$KW$A`$KW&FUEr&FU&FV$A`&FV;'SEr;'S;=`I|<%l?HTEr?HT?HU$A`?HUOEr(n%d_$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z&j&hT$j&jO!^&c!_#o&c#p;'S&c;'S;=`&w<%lO&c&j&zP;=`<%l&c'|'U]$j&j([!bOY&}YZ&cZw&}wx&cx!^&}!^!_'}!_#O&}#O#P&c#P#o&}#o#p'}#p;'S&};'S;=`(l<%lO&}!b(SU([!bOY'}Zw'}x#O'}#P;'S'};'S;=`(f<%lO'}!b(iP;=`<%l'}'|(oP;=`<%l&}'[(y]$j&j(XpOY(rYZ&cZr(rrs&cs!^(r!^!_)r!_#O(r#O#P&c#P#o(r#o#p)r#p;'S(r;'S;=`*a<%lO(rp)wU(XpOY)rZr)rs#O)r#P;'S)r;'S;=`*Z<%lO)rp*^P;=`<%l)r'[*dP;=`<%l(r#S*nX(Xp([!bOY*gZr*grs'}sw*gwx)rx#O*g#P;'S*g;'S;=`+Z<%lO*g#S+^P;=`<%l*g(n+dP;=`<%l%Z07[+rq$j&j(Xp([!b'}0/lOX%ZXY+gYZ&cZ[+g[p%Zpq+gqr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_#O%Z#O#P&c#P#o%Z#o#p*g#p$f%Z$f$g+g$g#BY%Z#BY#BZ+g#BZ$IS%Z$IS$I_+g$I_$JT%Z$JT$JU+g$JU$KV%Z$KV$KW+g$KW&FU%Z&FU&FV+g&FV;'S%Z;'S;=`+a<%l?HT%Z?HT?HU+g?HUO%Z07[.ST(Y#S$j&j(O0/lO!^&c!_#o&c#p;'S&c;'S;=`&w<%lO&c07[.n_$j&j(Xp([!b(O0/lOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z)3p/x`$j&j!p),Q(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_!`0z!`#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z(KW1V`#w(Ch$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_!`2X!`#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z(KW2d_#w(Ch$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z'At3l_(W':f$j&j([!bOY4kYZ5qZr4krs7nsw4kwx5qx!^4k!^!_8p!_#O4k#O#P5q#P#o4k#o#p8p#p;'S4k;'S;=`:X<%lO4k(^4r_$j&j([!bOY4kYZ5qZr4krs7nsw4kwx5qx!^4k!^!_8p!_#O4k#O#P5q#P#o4k#o#p8p#p;'S4k;'S;=`:X<%lO4k&z5vX$j&jOr5qrs6cs!^5q!^!_6y!_#o5q#o#p6y#p;'S5q;'S;=`7h<%lO5q&z6jT$e`$j&jO!^&c!_#o&c#p;'S&c;'S;=`&w<%lO&c`6|TOr6yrs7]s;'S6y;'S;=`7b<%lO6y`7bO$e``7eP;=`<%l6y&z7kP;=`<%l5q(^7w]$e`$j&j([!bOY&}YZ&cZw&}wx&cx!^&}!^!_'}!_#O&}#O#P&c#P#o&}#o#p'}#p;'S&};'S;=`(l<%lO&}!r8uZ([!bOY8pYZ6yZr8prs9hsw8pwx6yx#O8p#O#P6y#P;'S8p;'S;=`:R<%lO8p!r9oU$e`([!bOY'}Zw'}x#O'}#P;'S'};'S;=`(f<%lO'}!r:UP;=`<%l8p(^:[P;=`<%l4k%9[:hh$j&j(Xp([!bOY%ZYZ&cZq%Zqr<Srs&}st%ZtuCruw%Zwx(rx!^%Z!^!_*g!_!c%Z!c!}Cr!}#O%Z#O#P&c#P#R%Z#R#SCr#S#T%Z#T#oCr#o#p*g#p$g%Z$g;'SCr;'S;=`El<%lOCr(r<__WS$j&j(Xp([!bOY<SYZ&cZr<Srs=^sw<Swx@nx!^<S!^!_Bm!_#O<S#O#P>`#P#o<S#o#pBm#p;'S<S;'S;=`Cl<%lO<S(Q=g]WS$j&j([!bOY=^YZ&cZw=^wx>`x!^=^!^!_?q!_#O=^#O#P>`#P#o=^#o#p?q#p;'S=^;'S;=`@h<%lO=^&n>gXWS$j&jOY>`YZ&cZ!^>`!^!_?S!_#o>`#o#p?S#p;'S>`;'S;=`?k<%lO>`S?XSWSOY?SZ;'S?S;'S;=`?e<%lO?SS?hP;=`<%l?S&n?nP;=`<%l>`!f?xWWS([!bOY?qZw?qwx?Sx#O?q#O#P?S#P;'S?q;'S;=`@b<%lO?q!f@eP;=`<%l?q(Q@kP;=`<%l=^'`@w]WS$j&j(XpOY@nYZ&cZr@nrs>`s!^@n!^!_Ap!_#O@n#O#P>`#P#o@n#o#pAp#p;'S@n;'S;=`Bg<%lO@ntAwWWS(XpOYApZrAprs?Ss#OAp#O#P?S#P;'SAp;'S;=`Ba<%lOAptBdP;=`<%lAp'`BjP;=`<%l@n#WBvYWS(Xp([!bOYBmZrBmrs?qswBmwxApx#OBm#O#P?S#P;'SBm;'S;=`Cf<%lOBm#WCiP;=`<%lBm(rCoP;=`<%l<S%9[C}i$j&j(p%1l(Xp([!bOY%ZYZ&cZr%Zrs&}st%ZtuCruw%Zwx(rx!Q%Z!Q![Cr![!^%Z!^!_*g!_!c%Z!c!}Cr!}#O%Z#O#P&c#P#R%Z#R#SCr#S#T%Z#T#oCr#o#p*g#p$g%Z$g;'SCr;'S;=`El<%lOCr%9[EoP;=`<%lCr07[FRk$j&j(Xp([!b$^#t(U,2j(f$I[OY%ZYZ&cZr%Zrs&}st%ZtuEruw%Zwx(rx}%Z}!OGv!O!Q%Z!Q![Er![!^%Z!^!_*g!_!c%Z!c!}Er!}#O%Z#O#P&c#P#R%Z#R#SEr#S#T%Z#T#oEr#o#p*g#p$g%Z$g;'SEr;'S;=`I|<%lOEr+dHRk$j&j(Xp([!b$^#tOY%ZYZ&cZr%Zrs&}st%ZtuGvuw%Zwx(rx}%Z}!OGv!O!Q%Z!Q![Gv![!^%Z!^!_*g!_!c%Z!c!}Gv!}#O%Z#O#P&c#P#R%Z#R#SGv#S#T%Z#T#oGv#o#p*g#p$g%Z$g;'SGv;'S;=`Iv<%lOGv+dIyP;=`<%lGv07[JPP;=`<%lEr(KWJ_`$j&j(Xp([!b#q(ChOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_!`Ka!`#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z(KWKl_$j&j$R(Ch(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z,#xLva(|+JY$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sv%ZvwM{wx(rx!^%Z!^!_*g!_!`Ka!`#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z(KWNW`$j&j#{(Ch(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_!`Ka!`#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z'At! c_(Z';W$j&j(XpOY!!bYZ!#hZr!!brs!#hsw!!bwx!$xx!^!!b!^!_!%z!_#O!!b#O#P!#h#P#o!!b#o#p!%z#p;'S!!b;'S;=`!'c<%lO!!b'l!!i_$j&j(XpOY!!bYZ!#hZr!!brs!#hsw!!bwx!$xx!^!!b!^!_!%z!_#O!!b#O#P!#h#P#o!!b#o#p!%z#p;'S!!b;'S;=`!'c<%lO!!b&z!#mX$j&jOw!#hwx6cx!^!#h!^!_!$Y!_#o!#h#o#p!$Y#p;'S!#h;'S;=`!$r<%lO!#h`!$]TOw!$Ywx7]x;'S!$Y;'S;=`!$l<%lO!$Y`!$oP;=`<%l!$Y&z!$uP;=`<%l!#h'l!%R]$e`$j&j(XpOY(rYZ&cZr(rrs&cs!^(r!^!_)r!_#O(r#O#P&c#P#o(r#o#p)r#p;'S(r;'S;=`*a<%lO(r!Q!&PZ(XpOY!%zYZ!$YZr!%zrs!$Ysw!%zwx!&rx#O!%z#O#P!$Y#P;'S!%z;'S;=`!']<%lO!%z!Q!&yU$e`(XpOY)rZr)rs#O)r#P;'S)r;'S;=`*Z<%lO)r!Q!'`P;=`<%l!%z'l!'fP;=`<%l!!b/5|!'t_!l/.^$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z#&U!)O_!k!Lf$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z-!n!*[b$j&j(Xp([!b(V%&f#r(ChOY%ZYZ&cZr%Zrs&}sw%Zwx(rxz%Zz{!+d{!^%Z!^!_*g!_!`Ka!`#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z(KW!+o`$j&j(Xp([!b#o(ChOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_!`Ka!`#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z+;x!,|`$j&j(Xp([!br+4YOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_!`Ka!`#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z,$U!.Z_!]+Jf$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z07[!/ec$j&j(Xp([!b!Q.2^OY%ZYZ&cZr%Zrs&}sw%Zwx(rx!O%Z!O!P!0p!P!Q%Z!Q![!3Y![!^%Z!^!_*g!_#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z#%|!0ya$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!O%Z!O!P!2O!P!^%Z!^!_*g!_#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z#%|!2Z_![!L^$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z'Ad!3eg$j&j(Xp([!bs'9tOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!Q%Z!Q![!3Y![!^%Z!^!_*g!_!g%Z!g!h!4|!h#O%Z#O#P&c#P#R%Z#R#S!3Y#S#X%Z#X#Y!4|#Y#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z'Ad!5Vg$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx{%Z{|!6n|}%Z}!O!6n!O!Q%Z!Q![!8S![!^%Z!^!_*g!_#O%Z#O#P&c#P#R%Z#R#S!8S#S#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z'Ad!6wc$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!Q%Z!Q![!8S![!^%Z!^!_*g!_#O%Z#O#P&c#P#R%Z#R#S!8S#S#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z'Ad!8_c$j&j(Xp([!bs'9tOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!Q%Z!Q![!8S![!^%Z!^!_*g!_#O%Z#O#P&c#P#R%Z#R#S!8S#S#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z07[!9uf$j&j(Xp([!b#p(ChOY!;ZYZ&cZr!;Zrs!<nsw!;Zwx!Lcxz!;Zz{#-}{!P!;Z!P!Q#/d!Q!^!;Z!^!_#(i!_!`#7S!`!a#8i!a!}!;Z!}#O#,f#O#P!Dy#P#o!;Z#o#p#(i#p;'S!;Z;'S;=`#-w<%lO!;Z?O!;fb$j&j(Xp([!b!X7`OY!;ZYZ&cZr!;Zrs!<nsw!;Zwx!Lcx!P!;Z!P!Q#&`!Q!^!;Z!^!_#(i!_!}!;Z!}#O#,f#O#P!Dy#P#o!;Z#o#p#(i#p;'S!;Z;'S;=`#-w<%lO!;Z>^!<w`$j&j([!b!X7`OY!<nYZ&cZw!<nwx!=yx!P!<n!P!Q!Eq!Q!^!<n!^!_!Gr!_!}!<n!}#O!KS#O#P!Dy#P#o!<n#o#p!Gr#p;'S!<n;'S;=`!L]<%lO!<n<z!>Q^$j&j!X7`OY!=yYZ&cZ!P!=y!P!Q!>|!Q!^!=y!^!_!@c!_!}!=y!}#O!CW#O#P!Dy#P#o!=y#o#p!@c#p;'S!=y;'S;=`!Ek<%lO!=y<z!?Td$j&j!X7`O!^&c!_#W&c#W#X!>|#X#Z&c#Z#[!>|#[#]&c#]#^!>|#^#a&c#a#b!>|#b#g&c#g#h!>|#h#i&c#i#j!>|#j#k!>|#k#m&c#m#n!>|#n#o&c#p;'S&c;'S;=`&w<%lO&c7`!@hX!X7`OY!@cZ!P!@c!P!Q!AT!Q!}!@c!}#O!Ar#O#P!Bq#P;'S!@c;'S;=`!CQ<%lO!@c7`!AYW!X7`#W#X!AT#Z#[!AT#]#^!AT#a#b!AT#g#h!AT#i#j!AT#j#k!AT#m#n!AT7`!AuVOY!ArZ#O!Ar#O#P!B[#P#Q!@c#Q;'S!Ar;'S;=`!Bk<%lO!Ar7`!B_SOY!ArZ;'S!Ar;'S;=`!Bk<%lO!Ar7`!BnP;=`<%l!Ar7`!BtSOY!@cZ;'S!@c;'S;=`!CQ<%lO!@c7`!CTP;=`<%l!@c<z!C][$j&jOY!CWYZ&cZ!^!CW!^!_!Ar!_#O!CW#O#P!DR#P#Q!=y#Q#o!CW#o#p!Ar#p;'S!CW;'S;=`!Ds<%lO!CW<z!DWX$j&jOY!CWYZ&cZ!^!CW!^!_!Ar!_#o!CW#o#p!Ar#p;'S!CW;'S;=`!Ds<%lO!CW<z!DvP;=`<%l!CW<z!EOX$j&jOY!=yYZ&cZ!^!=y!^!_!@c!_#o!=y#o#p!@c#p;'S!=y;'S;=`!Ek<%lO!=y<z!EnP;=`<%l!=y>^!Ezl$j&j([!b!X7`OY&}YZ&cZw&}wx&cx!^&}!^!_'}!_#O&}#O#P&c#P#W&}#W#X!Eq#X#Z&}#Z#[!Eq#[#]&}#]#^!Eq#^#a&}#a#b!Eq#b#g&}#g#h!Eq#h#i&}#i#j!Eq#j#k!Eq#k#m&}#m#n!Eq#n#o&}#o#p'}#p;'S&};'S;=`(l<%lO&}8r!GyZ([!b!X7`OY!GrZw!Grwx!@cx!P!Gr!P!Q!Hl!Q!}!Gr!}#O!JU#O#P!Bq#P;'S!Gr;'S;=`!J|<%lO!Gr8r!Hse([!b!X7`OY'}Zw'}x#O'}#P#W'}#W#X!Hl#X#Z'}#Z#[!Hl#[#]'}#]#^!Hl#^#a'}#a#b!Hl#b#g'}#g#h!Hl#h#i'}#i#j!Hl#j#k!Hl#k#m'}#m#n!Hl#n;'S'};'S;=`(f<%lO'}8r!JZX([!bOY!JUZw!JUwx!Arx#O!JU#O#P!B[#P#Q!Gr#Q;'S!JU;'S;=`!Jv<%lO!JU8r!JyP;=`<%l!JU8r!KPP;=`<%l!Gr>^!KZ^$j&j([!bOY!KSYZ&cZw!KSwx!CWx!^!KS!^!_!JU!_#O!KS#O#P!DR#P#Q!<n#Q#o!KS#o#p!JU#p;'S!KS;'S;=`!LV<%lO!KS>^!LYP;=`<%l!KS>^!L`P;=`<%l!<n=l!Ll`$j&j(Xp!X7`OY!LcYZ&cZr!Lcrs!=ys!P!Lc!P!Q!Mn!Q!^!Lc!^!_# o!_!}!Lc!}#O#%P#O#P!Dy#P#o!Lc#o#p# o#p;'S!Lc;'S;=`#&Y<%lO!Lc=l!Mwl$j&j(Xp!X7`OY(rYZ&cZr(rrs&cs!^(r!^!_)r!_#O(r#O#P&c#P#W(r#W#X!Mn#X#Z(r#Z#[!Mn#[#](r#]#^!Mn#^#a(r#a#b!Mn#b#g(r#g#h!Mn#h#i(r#i#j!Mn#j#k!Mn#k#m(r#m#n!Mn#n#o(r#o#p)r#p;'S(r;'S;=`*a<%lO(r8Q# vZ(Xp!X7`OY# oZr# ors!@cs!P# o!P!Q#!i!Q!}# o!}#O#$R#O#P!Bq#P;'S# o;'S;=`#$y<%lO# o8Q#!pe(Xp!X7`OY)rZr)rs#O)r#P#W)r#W#X#!i#X#Z)r#Z#[#!i#[#])r#]#^#!i#^#a)r#a#b#!i#b#g)r#g#h#!i#h#i)r#i#j#!i#j#k#!i#k#m)r#m#n#!i#n;'S)r;'S;=`*Z<%lO)r8Q#$WX(XpOY#$RZr#$Rrs!Ars#O#$R#O#P!B[#P#Q# o#Q;'S#$R;'S;=`#$s<%lO#$R8Q#$vP;=`<%l#$R8Q#$|P;=`<%l# o=l#%W^$j&j(XpOY#%PYZ&cZr#%Prs!CWs!^#%P!^!_#$R!_#O#%P#O#P!DR#P#Q!Lc#Q#o#%P#o#p#$R#p;'S#%P;'S;=`#&S<%lO#%P=l#&VP;=`<%l#%P=l#&]P;=`<%l!Lc?O#&kn$j&j(Xp([!b!X7`OY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_#O%Z#O#P&c#P#W%Z#W#X#&`#X#Z%Z#Z#[#&`#[#]%Z#]#^#&`#^#a%Z#a#b#&`#b#g%Z#g#h#&`#h#i%Z#i#j#&`#j#k#&`#k#m%Z#m#n#&`#n#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z9d#(r](Xp([!b!X7`OY#(iZr#(irs!Grsw#(iwx# ox!P#(i!P!Q#)k!Q!}#(i!}#O#+`#O#P!Bq#P;'S#(i;'S;=`#,`<%lO#(i9d#)th(Xp([!b!X7`OY*gZr*grs'}sw*gwx)rx#O*g#P#W*g#W#X#)k#X#Z*g#Z#[#)k#[#]*g#]#^#)k#^#a*g#a#b#)k#b#g*g#g#h#)k#h#i*g#i#j#)k#j#k#)k#k#m*g#m#n#)k#n;'S*g;'S;=`+Z<%lO*g9d#+gZ(Xp([!bOY#+`Zr#+`rs!JUsw#+`wx#$Rx#O#+`#O#P!B[#P#Q#(i#Q;'S#+`;'S;=`#,Y<%lO#+`9d#,]P;=`<%l#+`9d#,cP;=`<%l#(i?O#,o`$j&j(Xp([!bOY#,fYZ&cZr#,frs!KSsw#,fwx#%Px!^#,f!^!_#+`!_#O#,f#O#P!DR#P#Q!;Z#Q#o#,f#o#p#+`#p;'S#,f;'S;=`#-q<%lO#,f?O#-tP;=`<%l#,f?O#-zP;=`<%l!;Z07[#.[b$j&j(Xp([!b(P0/l!X7`OY!;ZYZ&cZr!;Zrs!<nsw!;Zwx!Lcx!P!;Z!P!Q#&`!Q!^!;Z!^!_#(i!_!}!;Z!}#O#,f#O#P!Dy#P#o!;Z#o#p#(i#p;'S!;Z;'S;=`#-w<%lO!;Z07[#/o_$j&j(Xp([!bT0/lOY#/dYZ&cZr#/drs#0nsw#/dwx#4Ox!^#/d!^!_#5}!_#O#/d#O#P#1p#P#o#/d#o#p#5}#p;'S#/d;'S;=`#6|<%lO#/d06j#0w]$j&j([!bT0/lOY#0nYZ&cZw#0nwx#1px!^#0n!^!_#3R!_#O#0n#O#P#1p#P#o#0n#o#p#3R#p;'S#0n;'S;=`#3x<%lO#0n05W#1wX$j&jT0/lOY#1pYZ&cZ!^#1p!^!_#2d!_#o#1p#o#p#2d#p;'S#1p;'S;=`#2{<%lO#1p0/l#2iST0/lOY#2dZ;'S#2d;'S;=`#2u<%lO#2d0/l#2xP;=`<%l#2d05W#3OP;=`<%l#1p01O#3YW([!bT0/lOY#3RZw#3Rwx#2dx#O#3R#O#P#2d#P;'S#3R;'S;=`#3r<%lO#3R01O#3uP;=`<%l#3R06j#3{P;=`<%l#0n05x#4X]$j&j(XpT0/lOY#4OYZ&cZr#4Ors#1ps!^#4O!^!_#5Q!_#O#4O#O#P#1p#P#o#4O#o#p#5Q#p;'S#4O;'S;=`#5w<%lO#4O00^#5XW(XpT0/lOY#5QZr#5Qrs#2ds#O#5Q#O#P#2d#P;'S#5Q;'S;=`#5q<%lO#5Q00^#5tP;=`<%l#5Q05x#5zP;=`<%l#4O01p#6WY(Xp([!bT0/lOY#5}Zr#5}rs#3Rsw#5}wx#5Qx#O#5}#O#P#2d#P;'S#5};'S;=`#6v<%lO#5}01p#6yP;=`<%l#5}07[#7PP;=`<%l#/d)3h#7ab$j&j$R(Ch(Xp([!b!X7`OY!;ZYZ&cZr!;Zrs!<nsw!;Zwx!Lcx!P!;Z!P!Q#&`!Q!^!;Z!^!_#(i!_!}!;Z!}#O#,f#O#P!Dy#P#o!;Z#o#p#(i#p;'S!;Z;'S;=`#-w<%lO!;ZAt#8vb$[#t$j&j(Xp([!b!X7`OY!;ZYZ&cZr!;Zrs!<nsw!;Zwx!Lcx!P!;Z!P!Q#&`!Q!^!;Z!^!_#(i!_!}!;Z!}#O#,f#O#P!Dy#P#o!;Z#o#p#(i#p;'S!;Z;'S;=`#-w<%lO!;Z'Ad#:Zp$j&j(Xp([!bs'9tOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!O%Z!O!P!3Y!P!Q%Z!Q![#<_![!^%Z!^!_*g!_!g%Z!g!h!4|!h#O%Z#O#P&c#P#R%Z#R#S#<_#S#U%Z#U#V#?i#V#X%Z#X#Y!4|#Y#b%Z#b#c#>_#c#d#Bq#d#l%Z#l#m#Es#m#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z'Ad#<jk$j&j(Xp([!bs'9tOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!O%Z!O!P!3Y!P!Q%Z!Q![#<_![!^%Z!^!_*g!_!g%Z!g!h!4|!h#O%Z#O#P&c#P#R%Z#R#S#<_#S#X%Z#X#Y!4|#Y#b%Z#b#c#>_#c#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z'Ad#>j_$j&j(Xp([!bs'9tOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z'Ad#?rd$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!Q%Z!Q!R#AQ!R!S#AQ!S!^%Z!^!_*g!_#O%Z#O#P&c#P#R%Z#R#S#AQ#S#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z'Ad#A]f$j&j(Xp([!bs'9tOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!Q%Z!Q!R#AQ!R!S#AQ!S!^%Z!^!_*g!_#O%Z#O#P&c#P#R%Z#R#S#AQ#S#b%Z#b#c#>_#c#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z'Ad#Bzc$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!Q%Z!Q!Y#DV!Y!^%Z!^!_*g!_#O%Z#O#P&c#P#R%Z#R#S#DV#S#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z'Ad#Dbe$j&j(Xp([!bs'9tOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!Q%Z!Q!Y#DV!Y!^%Z!^!_*g!_#O%Z#O#P&c#P#R%Z#R#S#DV#S#b%Z#b#c#>_#c#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z'Ad#E|g$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!Q%Z!Q![#Ge![!^%Z!^!_*g!_!c%Z!c!i#Ge!i#O%Z#O#P&c#P#R%Z#R#S#Ge#S#T%Z#T#Z#Ge#Z#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z'Ad#Gpi$j&j(Xp([!bs'9tOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!Q%Z!Q![#Ge![!^%Z!^!_*g!_!c%Z!c!i#Ge!i#O%Z#O#P&c#P#R%Z#R#S#Ge#S#T%Z#T#Z#Ge#Z#b%Z#b#c#>_#c#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z*)x#Il_!g$b$j&j$P)Lv(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z)[#Jv_al$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z04f#LS^h#)`#R-<U(Xp([!b$o7`OY*gZr*grs'}sw*gwx)rx!P*g!P!Q#MO!Q!^*g!^!_#Mt!_!`$ f!`#O*g#P;'S*g;'S;=`+Z<%lO*g(n#MXX$l&j(Xp([!bOY*gZr*grs'}sw*gwx)rx#O*g#P;'S*g;'S;=`+Z<%lO*g(El#M}Z#s(Ch(Xp([!bOY*gZr*grs'}sw*gwx)rx!_*g!_!`#Np!`#O*g#P;'S*g;'S;=`+Z<%lO*g(El#NyX$R(Ch(Xp([!bOY*gZr*grs'}sw*gwx)rx#O*g#P;'S*g;'S;=`+Z<%lO*g(El$ oX#t(Ch(Xp([!bOY*gZr*grs'}sw*gwx)rx#O*g#P;'S*g;'S;=`+Z<%lO*g*)x$!ga#`*!Y$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_!`0z!`!a$#l!a#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z(K[$#w_#l(Cl$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z*)x$%Vag!*r#t(Ch$g#|$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_!`$&[!`!a$'f!a#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z(KW$&g_#t(Ch$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z(KW$'qa#s(Ch$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_!`Ka!`!a$(v!a#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z(KW$)R`#s(Ch$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_!`Ka!`#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z(Kd$*`a(s(Ct$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_!a%Z!a!b$+e!b#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z(KW$+p`$j&j#|(Ch(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_!`Ka!`#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z%#`$,}_!|$Ip$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z04f$.X_!S0,v$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z(n$/]Z$j&jO!^$0O!^!_$0f!_#i$0O#i#j$0k#j#l$0O#l#m$2^#m#o$0O#o#p$0f#p;'S$0O;'S;=`$4i<%lO$0O(n$0VT_#S$j&jO!^&c!_#o&c#p;'S&c;'S;=`&w<%lO&c#S$0kO_#S(n$0p[$j&jO!Q&c!Q![$1f![!^&c!_!c&c!c!i$1f!i#T&c#T#Z$1f#Z#o&c#o#p$3|#p;'S&c;'S;=`&w<%lO&c(n$1kZ$j&jO!Q&c!Q![$2^![!^&c!_!c&c!c!i$2^!i#T&c#T#Z$2^#Z#o&c#p;'S&c;'S;=`&w<%lO&c(n$2cZ$j&jO!Q&c!Q![$3U![!^&c!_!c&c!c!i$3U!i#T&c#T#Z$3U#Z#o&c#p;'S&c;'S;=`&w<%lO&c(n$3ZZ$j&jO!Q&c!Q![$0O![!^&c!_!c&c!c!i$0O!i#T&c#T#Z$0O#Z#o&c#p;'S&c;'S;=`&w<%lO&c#S$4PR!Q![$4Y!c!i$4Y#T#Z$4Y#S$4]S!Q![$4Y!c!i$4Y#T#Z$4Y#q#r$0f(n$4lP;=`<%l$0O#1[$4z_!Y#)l$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z(KW$6U`#y(Ch$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_!`Ka!`#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z+;p$7c_$j&j(Xp([!b(b+4QOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z07[$8qk$j&j(Xp([!b(U,2j$`#t(f$I[OY%ZYZ&cZr%Zrs&}st%Ztu$8buw%Zwx(rx}%Z}!O$:f!O!Q%Z!Q![$8b![!^%Z!^!_*g!_!c%Z!c!}$8b!}#O%Z#O#P&c#P#R%Z#R#S$8b#S#T%Z#T#o$8b#o#p*g#p$g%Z$g;'S$8b;'S;=`$<l<%lO$8b+d$:qk$j&j(Xp([!b$`#tOY%ZYZ&cZr%Zrs&}st%Ztu$:fuw%Zwx(rx}%Z}!O$:f!O!Q%Z!Q![$:f![!^%Z!^!_*g!_!c%Z!c!}$:f!}#O%Z#O#P&c#P#R%Z#R#S$:f#S#T%Z#T#o$:f#o#p*g#p$g%Z$g;'S$:f;'S;=`$<f<%lO$:f+d$<iP;=`<%l$:f07[$<oP;=`<%l$8b#Jf$<{X!_#Hb(Xp([!bOY*gZr*grs'}sw*gwx)rx#O*g#P;'S*g;'S;=`+Z<%lO*g,#x$=sa({+JY$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_!`Ka!`#O%Z#O#P&c#P#o%Z#o#p*g#p#q$+e#q;'S%Z;'S;=`+a<%lO%Z)>v$?V_!^(CdvBr$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z?O$@a_!q7`$j&j(Xp([!bOY%ZYZ&cZr%Zrs&}sw%Zwx(rx!^%Z!^!_*g!_#O%Z#O#P&c#P#o%Z#o#p*g#p;'S%Z;'S;=`+a<%lO%Z07[$Aq|$j&j(Xp([!b'}0/l$^#t(U,2j(f$I[OX%ZXY+gYZ&cZ[+g[p%Zpq+gqr%Zrs&}st%ZtuEruw%Zwx(rx}%Z}!OGv!O!Q%Z!Q![Er![!^%Z!^!_*g!_!c%Z!c!}Er!}#O%Z#O#P&c#P#R%Z#R#SEr#S#T%Z#T#oEr#o#p*g#p$f%Z$f$g+g$g#BYEr#BY#BZ$A`#BZ$ISEr$IS$I_$A`$I_$JTEr$JT$JU$A`$JU$KVEr$KV$KW$A`$KW&FUEr&FU&FV$A`&FV;'SEr;'S;=`I|<%l?HTEr?HT?HU$A`?HUOEr07[$D|k$j&j(Xp([!b(O0/l$^#t(U,2j(f$I[OY%ZYZ&cZr%Zrs&}st%ZtuEruw%Zwx(rx}%Z}!OGv!O!Q%Z!Q![Er![!^%Z!^!_*g!_!c%Z!c!}Er!}#O%Z#O#P&c#P#R%Z#R#SEr#S#T%Z#T#oEr#o#p*g#p$g%Z$g;'SEr;'S;=`I|<%lOEr",
		tokenizers: [
			noSemicolon,
			noSemicolonType,
			operatorToken,
			jsx,
			2,
			3,
			4,
			5,
			6,
			7,
			8,
			9,
			10,
			11,
			12,
			13,
			14,
			insertSemicolon,
			new LocalTokenGroup("$S~RRtu[#O#Pg#S#T#|~_P#o#pb~gOx~~jVO#i!P#i#j!U#j#l!P#l#m!q#m;'S!P;'S;=`#v<%lO!P~!UO!U~~!XS!Q![!e!c!i!e#T#Z!e#o#p#Z~!hR!Q![!q!c!i!q#T#Z!q~!tR!Q![!}!c!i!}#T#Z!}~#QR!Q![!P!c!i!P#T#Z!P~#^R!Q![#g!c!i#g#T#Z#g~#jS!Q![#g!c!i#g#T#Z#g#q#r!P~#yP;=`<%l!P~$RO(d~~", 141, 341),
			new LocalTokenGroup("j~RQYZXz{^~^O(R~~aP!P!Qd~iO(S~~", 25, 324)
		],
		topRules: {
			"Script": [0, 7],
			"SingleExpression": [1, 277],
			"SingleClassItem": [2, 278]
		},
		dialects: {
			jsx: 0,
			ts: 15213
		},
		dynamicPrecedences: {
			"80": 1,
			"82": 1,
			"94": 1,
			"170": 1,
			"200": 1,
			"360": -1
		},
		specialized: [
			{
				term: 328,
				get: (value) => spec_identifier[value] || -1
			},
			{
				term: 344,
				get: (value) => spec_word[value] || -1
			},
			{
				term: 95,
				get: (value) => spec_LessThan[value] || -1
			}
		],
		tokenPrec: 15239
	});
	// node_modules/@codemirror/lang-javascript/dist/index.js
	/**
	A language provider based on the [Lezer JavaScript
	parser](https://github.com/lezer-parser/javascript), extended with
	highlighting and indentation information.
	*/
	const javascriptLanguage = /*@__PURE__*/ LRLanguage.define({
		name: "javascript",
		parser: /*@__PURE__*/ parser.configure({ props: [/*@__PURE__*/ indentNodeProp.add({
			IfStatement: /*@__PURE__*/ continuedIndent({ except: /^\s*({|else\b)/ }),
			TryStatement: /*@__PURE__*/ continuedIndent({ except: /^\s*({|catch\b|finally\b)/ }),
			LabeledStatement: flatIndent,
			SwitchBody: (context) => {
				let after = context.textAfter, closed = /^\s*\}/.test(after), isCase = /^\s*(case|default)\b/.test(after);
				return context.baseIndent + (closed ? 0 : isCase ? 1 : 2) * context.unit;
			},
			Block: /*@__PURE__*/ delimitedIndent({ closing: "}" }),
			ArrowFunction: (cx) => cx.baseIndent + cx.unit,
			"TemplateString BlockComment": () => null,
			"Statement Property": /*@__PURE__*/ continuedIndent({ except: /^\s*{/ }),
			JSXElement(context) {
				let closed = /^\s*<\//.test(context.textAfter);
				return context.lineIndent(context.node.from) + (closed ? 0 : context.unit);
			},
			JSXEscape(context) {
				let closed = /\s*\}/.test(context.textAfter);
				return context.lineIndent(context.node.from) + (closed ? 0 : context.unit);
			},
			"JSXOpenTag JSXSelfClosingTag"(context) {
				return context.column(context.node.from) + context.unit;
			}
		}), /*@__PURE__*/ foldNodeProp.add({
			"Block ClassBody SwitchBody EnumBody ObjectExpression ArrayExpression ObjectType": foldInside,
			BlockComment(tree) {
				return {
					from: tree.from + 2,
					to: tree.to - 2
				};
			},
			JSXElement(tree) {
				let open = tree.firstChild;
				if (!open || open.name == "JSXSelfClosingTag") return null;
				let close = tree.lastChild;
				return {
					from: open.to,
					to: close.type.isError ? tree.to : close.from
				};
			},
			"JSXSelfClosingTag JSXOpenTag"(tree) {
				var _a;
				let name = (_a = tree.firstChild) === null || _a === void 0 ? void 0 : _a.nextSibling, close = tree.lastChild;
				if (!name || name.type.isError) return null;
				return {
					from: name.to,
					to: close.type.isError ? tree.to : close.from
				};
			}
		})] }),
		languageData: {
			closeBrackets: { brackets: [
				"(",
				"[",
				"{",
				"'",
				"\"",
				"`"
			] },
			commentTokens: {
				line: "//",
				block: {
					open: "/*",
					close: "*/"
				}
			},
			indentOnInput: /^\s*(?:case |default:|\{|\}|<\/)$/,
			wordChars: "$"
		}
	});
	typeof navigator == "object" && navigator.userAgent;
	// site/highlight-javascript.js
	function highlightJavaScript(element) {
		const code = element.textContent;
		const fragment = document.createDocumentFragment();
		const putText = (text, classes) => {
			const node = document.createTextNode(text);
			if (!classes) return fragment.append(node);
			const span = document.createElement("span");
			span.className = classes;
			span.append(node);
			fragment.append(span);
		};
		const putBreak = () => fragment.append("\n");
		highlightCode(code, javascriptLanguage.parser.parse(code), defaultHighlightStyle, putText, putBreak);
		element.replaceChildren(fragment);
	}
	// demo/cm6-entry.js
	window.createSolidityEditor = function(parent, doc) {
		return new EditorView({
			parent,
			state: EditorState.create({
				doc,
				extensions: [
					lineNumbers(),
					highlightActiveLine(),
					history(),
					bracketMatching(),
					keymap.of([
						...defaultKeymap,
						...historyKeymap,
						indentWithTab
					]),
					syntaxHighlighting(defaultHighlightStyle),
					EditorView.lineWrapping,
					solidity()
				]
			})
		});
	};
	document.addEventListener("DOMContentLoaded", () => {
		for (const code of document.querySelectorAll("pre.usage code")) highlightJavaScript(code);
	});
})();
