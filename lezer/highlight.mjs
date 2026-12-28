import { styleTags, tags as t } from '@lezer/highlight'

export const solidityHighlighting = styleTags({
  'pragma import using as from global layout at': t.moduleKeyword,
  'contract interface library abstract struct enum event error modifier function constructor fallback receive type':
    t.definitionKeyword,
  'if else for while do try catch return emit revert throw break continue unchecked assembly new delete is returns':
    t.controlKeyword,
  'public private internal external': t.modifier,
  'pure view payable constant immutable virtual override anonymous indexed transient': t.modifier,
  'memory storage calldata': t.modifier,
  'let switch case default leave mapping': t.keyword,
  BooleanLiteral: t.bool,
  Unit: t.unit,
  'msg block tx abi now sha3 suicide BuiltinProperty': t.standard(t.special(t.variableName)),
  'this super': t.self,
  ElementaryType: t.typeName,
  'UserType PragmaName': t.typeName,
  'ImportedName/VariableName': t.typeName,
  TypeDefinition: t.definition(t.typeName),
  FunctionDefinition: t.definition(t.function(t.variableName)),
  VariableDefinition: t.definition(t.variableName),
  PropertyDefinition: t.definition(t.propertyName),
  VariableName: t.variableName,
  'CallExpression/VariableName': t.function(t.variableName),
  'CallExpression/MemberExpression/PropertyName': t.function(t.propertyName),
  PropertyName: t.propertyName,
  Number: t.number,
  'String HexString UnicodeString': t.string,
  PragmaValue: t.special(t.string),
  LineComment: t.lineComment,
  BlockComment: t.blockComment,
  DocComment: t.docComment,
  'ArithOp BitOp': t.operator,
  CompareOp: t.compareOperator,
  LogicOp: t.logicOperator,
  UpdateOp: t.updateOperator,
  '( )': t.paren,
  '[ ]': t.squareBracket,
  '{ }': t.brace,
  '. ,': t.separator,
  ';': t.separator,
})

export const natspecHighlighting = styleTags({
  DocComment: t.docComment,
  DocTag: [t.docComment, t.strong],
})
