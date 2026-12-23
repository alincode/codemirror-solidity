import { elementaryName } from './parser.terms.mjs'

const elementaryType =
  /^(bool|string|address|byte|var|u?int(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?|bytes([1-9]|[12][0-9]|3[0-2])?|u?fixed([0-9]+x[0-9]+)?)$/

export function specializeElementary(name) {
  return elementaryType.test(name) ? elementaryName : -1
}
