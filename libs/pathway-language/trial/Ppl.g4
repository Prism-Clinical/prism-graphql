/*
 * PPL trial grammar. Throwaway; nonclinical.
 *
 * Rules marked [CQL] are copied from the Clinical Quality Language grammar, Copyright HL7 and the
 * cqframework contributors, licensed under the Apache License, Version 2.0
 * (http://www.apache.org/licenses/LICENSE-2.0):
 *   github.com/cqframework/clinical_quality_language, tag v5.9.0,
 *   commit c2b72cf83c7754e0efe124e8733df02bd7408fd2, grammar/cql.g4 and grammar/fhirpath.g4.
 * [CQL, reduced] means alternatives or parts were removed, and never that anything was added.
 * [PPL] rules are new. The one place where PPL adds to a CQL rule is marked there.
 */
grammar Ppl;

// ---- Program -------------------------------------------------------------------------------

// [PPL]
program
    : 'ppl' NUMBER libraryDefinition 'nonclinical'? rationaleClause? statement* EOF
    ;

// [PPL] Any order; order never matters.
statement
    : codesystemDefinition annotation*
    | valuesetDefinition annotation*
    | expansionDeclaration annotation*
    | citationDeclaration annotation*
    | evidenceDeclaration
    | applicabilityDeclaration annotation*
    | expressionDefinition annotation*
    | undecidedDeclaration
    | findingDeclaration
    | recommendationDeclaration
    ;

// ---- Copied definitions --------------------------------------------------------------------

// [CQL]
libraryDefinition
    : 'library' qualifiedIdentifier ('version' versionSpecifier)?
    ;

// [CQL, reduced] no access modifier
codesystemDefinition
    : 'codesystem' identifier ':' codesystemId ('version' versionSpecifier)?
    ;

// [CQL, reduced] no access modifier, no 'codesystems' list
valuesetDefinition
    : 'valueset' identifier ':' valuesetId ('version' versionSpecifier)?
    ;

// [CQL]
codesystemId
    : STRING
    ;

// [CQL]
valuesetId
    : STRING
    ;

// [CQL]
versionSpecifier
    : STRING
    ;

// [CQL]
codeId
    : STRING
    ;

// [CQL, reduced] no access modifier
expressionDefinition
    : 'define' identifier ':' expression
    ;

// ---- Copied expressions --------------------------------------------------------------------

// [CQL, reduced] The order of alternatives is the operator order: not, and, or.
expression
    : expressionTerm                    #termExpression
    | 'not' expression                  #notExpression
    | expression 'and' expression       #andExpression
    | expression 'or' expression        #orExpression
    | undecidedReference                #undecidedExpression    // [PPL] the one addition; not CQL
    ;

// [CQL, reduced]
expressionTerm
    : term                                      #termExpressionTerm
    | expressionTerm '.' qualifiedInvocation    #invocationExpressionTerm
    ;

// [CQL, reduced]
term
    : invocation            #invocationTerm
    | literal               #literalTerm
    | '(' expression ')'    #parenthesizedTerm
    ;

// [CQL, reduced]
qualifiedInvocation
    : referentialIdentifier             #qualifiedMemberInvocation
    ;

// [CQL, reduced]
invocation
    : referentialIdentifier             #memberInvocation
    ;

// [CQL, reduced]
literal
    : ('true' | 'false')                #booleanLiteral
    ;

// [CQL]
qualifiedIdentifier
    : (qualifier '.')* identifier
    ;

// [CQL]
qualifier
    : identifier
    ;

// [CQL, reduced] CQL also allows some of its keywords here
referentialIdentifier
    : identifier
    ;

// [CQL]
identifier
    : IDENTIFIER
    | DELIMITEDIDENTIFIER
    | QUOTEDIDENTIFIER
    ;

// ---- Prism declarations --------------------------------------------------------------------
// Clauses may come in any order and repeat here, so that a later check can report a repeated or
// missing clause by name and with both lines (R-LANG-4).

// [PPL]
annotation
    : citesClause
    | rationaleClause
    ;

// [PPL]
citesClause
    : 'cites' identifier (',' identifier)*
    ;

// [PPL]
rationaleClause
    : 'rationale' STRING
    ;

// [PPL]
expansionDeclaration
    : 'expansion' identifier 'covers' identifier (',' identifier)* 'codes' '{' (expansionCode (',' expansionCode)*)? '}'
    ;

// [PPL]
expansionCode
    : codeId 'from' identifier
    ;

// [PPL]
citationDeclaration
    : 'citation' identifier citationClause+
    ;

// [PPL]
citationClause
    : 'file' STRING                     #citationFile
    | 'sha256' STRING                   #citationSha256
    | 'lines' NUMBER 'to' NUMBER        #citationLines
    | 'quote' 'line' NUMBER STRING      #citationQuote
    ;

// [PPL]
evidenceDeclaration
    : 'evidence' identifier (':' undecidedReference annotation* | (evidenceClause | annotation)+)
    ;

// [PPL]
evidenceClause
    : 'policy' STRING 'version' versionSpecifier                                        #evidencePolicy
    | 'records' STRING 'version' versionSpecifier                                       #evidenceRecords
    | 'sources' STRING (',' STRING)*                                                    #evidenceSources
    | 'concept' 'in' identifier                                                         #evidenceConcept
    | 'corrections' STRING 'version' versionSpecifier                                   #evidenceCorrections
    | 'admit' admitRule (',' admitRule)*                                                #evidenceAdmit
    | 'established' 'when' criterion                                                    #evidenceEstablished
    | 'refuted' 'when' criterion                                                        #evidenceRefuted
    | 'ask' 'clinician' STRING 'answers' STRING (',' STRING)* settlesClause?            #evidenceAsk
    ;

// [PPL]
admitRule
    : 'episode' 'same'                              #admitEpisode
    | 'encounter' ('same' | 'any')                  #admitEncounter
    | 'kind' ('none' | STRING (',' STRING)*)        #admitKind
    ;

// [PPL] '=' keeps CQL's spelling; it is allowed only here
criterion
    : identifier '=' STRING
    | undecidedReference
    ;

// [PPL]
settlesClause
    : 'settles' settledCause (',' settledCause)*
    ;

// [PPL]
settledCause
    : 'missing' | 'conflicting' | 'invalid' | 'inadmissible' | 'indeterminate'
    ;

// [PPL]
applicabilityDeclaration
    : 'applicability' identifier ':' expression
    ;

// [PPL]
undecidedDeclaration
    : 'undecided' identifier ':' undecidedType ('explains' STRING | annotation)+
    ;

// [PPL]
undecidedType
    : 'Boolean' | 'Conditions' | 'Evidence' | 'Urgency' | 'Safety'
    ;

// [PPL]
undecidedReference
    : 'undecided' identifier
    ;

// [PPL]
findingDeclaration
    : 'finding' identifier ':' expression (findingClause | annotation)+
    ;

// [PPL] Urgency has no decided form today
findingClause
    : 'label' STRING                    #findingLabel
    | 'heading' STRING                  #findingHeading
    | 'urgency' undecidedReference      #findingUrgency
    ;

// [PPL]
recommendationDeclaration
    : 'recommendation' identifier (recommendationClause | annotation)+
    ;

// [PPL]
recommendationClause
    : 'action' 'education' STRING                                       #recommendationAction
    | 'indicated' 'when' expression                                     #recommendationIndicated
    | 'requires' conditionList                                          #recommendationRequires
    | 'excluded' 'when' conditionList                                   #recommendationExcluded
    | 'safety' (STRING 'version' versionSpecifier | undecidedReference) #recommendationSafety
    | 'review' 'clinician'                                              #recommendationReview
    ;

// [PPL] A lone undecidedReference may be one Boolean or the whole list; only its declared type tells.
conditionList
    : 'none'
    | expression (',' expression)*
    ;

// ---- Copied reserved words -----------------------------------------------------------------

// [CQL] Not used by any rule, as in CQL. It makes these words tokens, so that rejected CQL such as
// null, exists or if can never be read as an unquoted name.
reservedWord
    : 'aggregate'
    | 'all'
    | 'and'
    | 'as'
    | 'after'
    | 'before'
    | 'between'
    | 'case'
    | 'cast'
    | 'Code'
    | 'collapse'
    | 'Concept'
    | 'convert'
    | 'day'
    | 'days'
    | 'difference'
    | 'distinct'
    | 'duration'
    | 'during'
    | 'else'
    | 'exists'
    | 'expand'
    | 'false'
    | 'flatten'
    | 'from'
    | 'if'
    | 'in'
    | 'included in'
    | 'is'
    | 'hour'
    | 'hours'
    | 'Interval'
    | 'let'
    | 'List'
    | 'maximum'
    | 'millisecond'
    | 'milliseconds'
    | 'minimum'
    | 'minute'
    | 'minutes'
    | 'month'
    | 'months'
    | 'not'
    | 'null'
    | 'occurs'
    | 'of'
    | 'on or'
    | 'or'
    | 'or on'
    | 'per'
    | 'point'
    | 'properly'
    | 'return'
    | 'same'
    | 'second'
    | 'seconds'
    | 'singleton'
    | 'sort'
    | 'such that'
    | 'then'
    | 'to'
    | 'true'
    | 'Tuple'
    | 'week'
    | 'weeks'
    | 'when'
    | 'with'
    | 'within'
    | 'without'
    | 'year'
    | 'years'
    ;

// ---- Copied tokens -------------------------------------------------------------------------

// [CQL]
IDENTIFIER
    : ([A-Za-z] | '_')([A-Za-z0-9] | '_')*
    ;

// [CQL]
DELIMITEDIDENTIFIER
    : '`' (ESC | .)*? '`'
    ;

// [CQL]
QUOTEDIDENTIFIER
    : '"' (ESC | .)*? '"'
    ;

// [CQL]
STRING
    : '\'' (ESC | .)*? '\''
    ;

// [CQL]
NUMBER
    : [0-9]+('.' [0-9]+)?
    ;

// [CQL]
WS
    : [ \r\n\t]+ -> channel(HIDDEN)
    ;

// [CQL]
COMMENT
    : '/*' .*? '*/' -> channel(HIDDEN)
    ;

// [CQL]
LINE_COMMENT
    : '//' ~[\r\n]* -> channel(HIDDEN)
    ;

// [CQL]
fragment ESC
    : '\\' ([`'"\\/fnrt] | UNICODE)
    ;

// [CQL]
fragment UNICODE
    : 'u' HEX HEX HEX HEX
    ;

// [CQL]
fragment HEX
    : [0-9a-fA-F]
    ;
