import { BASE } from '@/site-logic/build-your-ai/rules.mjs';
import { GuideText } from '@/user-interface/reader/GuideText';

/** One page of the Build Your AI guide (R-CONTENT-034). The pictures live in /build-your-ai/images; `sha` is the SHA-256 of the text, declared so
 *  qa/check-build-your-ai.mjs can compare the page with the pin. */
export function BuildYourAiText({ file, text, sha }: { file: string; text: string; sha: string }) {
  return <GuideText file={file} text={text} sha={sha} hrefOf={(href) => href} imageOf={(src) => (src.startsWith('/') ? src : `${BASE}/${src}`)} />;
}
