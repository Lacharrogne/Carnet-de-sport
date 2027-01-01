import ts from 'typescript'

/**
 * Espaces ordinaires avant « ? ! : ; € » » ou après « « » dans les textes d'un
 * fichier : la ligne peut se couper là, et le signe se retrouve seul au début
 * de la suivante. Sert au test ; n'est jamais envoyé au navigateur.
 */
export type LooseSpace = {
  start: number
  end: number
  line: number
  text: string
  /** À remplacer par `&nbsp;` (JSX) plutôt que par `\u00a0` (chaîne). */
  isJsx: boolean
}

const LOOSE = /(?<=^|[^\s:;?!«])[ \t\r\n]+(?=[?!:;€»](?![\w-]*=))|(?<=«)[ \t\r\n]+/gu

export function findLooseSpaces(path: string, source: string): LooseSpace[] {
  const file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true)
  const found: LooseSpace[] = []

  const visit = (node: ts.Node) => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return
    if (ts.isJsxAttribute(node) && /class|style|^d$/i.test(node.name.getText())) return
    // Les messages de la console ne s'affichent pas dans une page.
    if (ts.isCallExpression(node) && /^console\./.test(node.expression.getText())) return

    const isJsx = ts.isJsxText(node)
    if (isJsx || ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)) {
      const start = isJsx ? node.pos : node.getStart()
      const raw = source.slice(start, node.end)
      const open = isJsx ? '' : raw[0]
      for (const match of raw.slice(open.length).matchAll(LOOSE)) {
        const at = start + open.length + match.index
        found.push({
          start: at,
          end: at + match[0].length,
          line: file.getLineAndCharacterOfPosition(at).line + 1,
          text: raw.slice(Math.max(0, match.index - 30), match.index + 20).replace(/\s+/g, ' '),
          isJsx: isJsx || ts.isJsxAttribute(node.parent),
        })
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  return found
}
