/**
 * A utility function similar to the classnames package.
 * Filters out null, undefined, and other falsy values, and returns a space-separated string of truthy class names.
 *
 * @param args - Arguments can be strings, numbers, objects, or arrays.
 * @returns A string of concatenated class names.
 */
type ClassValue = string | number | boolean | object | ClassValue[];

export function classNames(...args: ClassValue[]): string {
	const classes: string[] = [];

	for (const arg of args) {
		if (arg) {
			if (typeof arg === "string" || typeof arg === "number") {
				classes.push(String(arg));
			} else if (typeof arg === "object") {
				for (const [key, value] of Object.entries(arg)) {
					if (value) {
						classes.push(key);
					}
				}
			}
		}
	}

	return classes.join(" ");
}
