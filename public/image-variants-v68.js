export const CARD_WIDTHS=[240,480,720];
export const CARD_SIZES='(max-width: 850px) 40vw, (max-width: 1200px) 25vw, 320px';
export function variantEligible(src){return typeof src==='string'&&(/^\/media\/[a-f0-9]{64}\.(webp|png|jpeg)$/.test(src)||/^\/images\/[a-zA-Z0-9_-]+\.(webp|png|jpe?g)$/.test(src));}
export function variantSrc(src,w){return variantEligible(src)&&CARD_WIDTHS.includes(w)?src+'?w='+w+'&iv=68':src;}
export function variantSet(src){return variantEligible(src)?CARD_WIDTHS.map(w=>variantSrc(src,w)+' '+w+'w').join(', '):'';}
