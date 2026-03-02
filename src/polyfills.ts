/**
 * Polyfills for older Android WebView (Chrome 80 and below)
 * This file provides compatibility for modern JavaScript features
 * on older Android devices (Android 7.0 - 9.0)
 */

// Polyfill for Promise.allSettled (not available in Chrome 80)
if (!Promise.allSettled) {
	// biome-ignore lint/suspicious/noExplicitAny: Polyfill requires generic any types
	Promise.allSettled = (promises: Promise<any>[]): Promise<any> =>
		Promise.all(
			promises.map((promise) =>
				Promise.resolve(promise).then(
					(value) => ({ status: "fulfilled" as const, value }),
					(reason) => ({ status: "rejected" as const, reason }),
				),
			),
		);
}

// Polyfill for Promise.any (not available in Chrome 80)
if (!Promise.any) {
	// biome-ignore lint/suspicious/noExplicitAny: Polyfill requires generic any types
	Promise.any = (promises: Promise<any>[]): Promise<any> =>
		new Promise((resolve, reject) => {
			// biome-ignore lint/suspicious/noExplicitAny: Polyfill requires generic any types
			const errors: any[] = [];
			let rejectedCount = 0;

			promises.forEach((promise, index) => {
				Promise.resolve(promise).then(resolve, (error) => {
					errors[index] = error;
					rejectedCount++;
					if (rejectedCount === promises.length) {
						reject(new AggregateError(errors, "All promises were rejected"));
					}
				});
			});
		});
}

// Polyfill for String.prototype.replaceAll (not available in Chrome 80)
if (!String.prototype.replaceAll) {
	String.prototype.replaceAll = function (
		this: string,
		search: string | RegExp,
		// biome-ignore lint/suspicious/noExplicitAny: Polyfill requires generic any types
		replace: string | ((substring: string, ...args: any[]) => string),
	): string {
		if (search instanceof RegExp) {
			if (!search.global) {
				throw new TypeError("RegExp must have global flag");
			}
			// biome-ignore lint/suspicious/noExplicitAny: Polyfill requires generic any types
			return this.replace(search, replace as any);
		}
		return this.split(search).join(typeof replace === "string" ? replace : "");
	};
}

// Polyfill for Object.fromEntries (not available in Chrome 80)
if (!Object.fromEntries) {
	Object.fromEntries = (
		// biome-ignore lint/suspicious/noExplicitAny: Polyfill requires generic any types
		entries: Iterable<readonly [PropertyKey, any]>,
		// biome-ignore lint/suspicious/noExplicitAny: Polyfill requires generic any types
	): any => {
		// biome-ignore lint/suspicious/noExplicitAny: Polyfill requires generic any types
		const obj: any = {};
		for (const [key, value] of entries) {
			obj[key] = value;
		}
		return obj;
	};
}

// Polyfill for Array.prototype.at (not available in Chrome 80)
if (!Array.prototype.at) {
	Array.prototype.at = function <T>(this: T[], index: number): T | undefined {
		const len = this.length;
		const relativeIndex = index >= 0 ? index : len + index;
		if (relativeIndex < 0 || relativeIndex >= len) {
			return undefined;
		}
		return this[relativeIndex];
	};
}

// Polyfill for String.prototype.at (not available in Chrome 80)
if (!String.prototype.at) {
	String.prototype.at = function (
		this: string,
		index: number,
	): string | undefined {
		const len = this.length;
		const relativeIndex = index >= 0 ? index : len + index;
		if (relativeIndex < 0 || relativeIndex >= len) {
			return undefined;
		}
		return this[relativeIndex];
	};
}

// Polyfill for globalThis (not available in Chrome 80)
if (typeof globalThis === "undefined") {
	(function () {
		if (typeof self !== "undefined") {
			// biome-ignore lint/suspicious/noExplicitAny: Polyfill requires type assertion
			(self as any).globalThis = self;
		} else if (typeof window !== "undefined") {
			// biome-ignore lint/suspicious/noExplicitAny: Polyfill requires type assertion
			(window as any).globalThis = window;
		} else if (typeof global !== "undefined") {
			// biome-ignore lint/suspicious/noExplicitAny: Polyfill requires type assertion
			(global as any).globalThis = global;
		} else {
			// biome-ignore lint/suspicious/noExplicitAny: Polyfill requires type assertion
			(this as any).globalThis = this;
		}
	})();
}

// Polyfill for crypto.randomUUID (not available in Chrome 80)
if (typeof crypto !== "undefined" && !crypto.randomUUID) {
	// biome-ignore lint/suspicious/noExplicitAny: Polyfill requires type assertion
	(crypto as any).randomUUID = () => {
		return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
			const r = (Math.random() * 16) | 0;
			const v = c === "x" ? r : (r & 0x3) | 0x8;
			return v.toString(16);
		});
	};
}

// Polyfill for structuredClone (not available in Chrome 80)
if (typeof structuredClone === "undefined") {
	// biome-ignore lint/suspicious/noExplicitAny: Polyfill requires generic any types
	(globalThis as any).structuredClone = (obj: any): any =>
		JSON.parse(JSON.stringify(obj));
}

// Polyfill for queueMicrotask (not available in Chrome 80)
if (typeof queueMicrotask === "undefined") {
	// biome-ignore lint/suspicious/noExplicitAny: Polyfill requires type assertion
	(globalThis as any).queueMicrotask = (callback: () => void): void => {
		Promise.resolve().then(callback);
	};
}

// Polyfill for AggregateError (not available in Chrome 80)
if (typeof AggregateError === "undefined") {
	// biome-ignore lint/suspicious/noExplicitAny: Polyfill requires type assertion
	(globalThis as any).AggregateError = class PolyfillAggregateError extends (
		Error
	) {
		// biome-ignore lint/suspicious/noExplicitAny: Polyfill requires generic any types
		errors: any[];

		// biome-ignore lint/suspicious/noExplicitAny: Polyfill requires generic any types
		constructor(errors: any[], message?: string) {
			super(message);
			this.name = "AggregateError";
			this.errors = errors;
		}
	};
}

// Export to ensure module is loaded
export {};
