/*
 * PPL grammar. Experimental; nonclinical.
 *
 * After any change here run `npm run gen:grammar`; never edit generated/ by hand. NOTICE.md has the
 * licence text and says where each rule comes from.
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

// [PPL] `parts` and `include` are read anywhere, and so are `nonclinical` and `rationale` in a part, so that
// build-tree.ts can say where each belongs (R-FILE-1, R-FILE-2, R-FILE-9).
program
    : 'ppl' NUMBER (libraryDefinition | partDefinition) 'nonclinical'? rationaleClause?
      (partsDeclaration | includeDefinition | statement | definitionsSection)* EOF
    ;

// [PPL] The header of a part of a plan in several files (R-FILE-2). A part has the plan's version.
partDefinition
    : 'part' identifier 'of' qualifiedIdentifier
    ;

// [PPL] Every part of the plan, by name (R-FILE-1).
partsDeclaration
    : 'parts' identifier (',' identifier)*
    ;

// [PPL] The one place for what gives a name its meaning: codesystem, valueset, expansion, citation, period (R-DEF-1).
// The rule reads any statement here, and `statement` still reads those five outside, so that a statement in
// the wrong place is one clear error from parse.ts and not a failure to read it.
definitionsSection
    : 'definitions' '{' statement* '}'
    ;

// [PPL] Any order; order never matters.
statement
    : codesystemDefinition annotation*
    | valuesetDefinition annotation*
    | expansionDeclaration annotation*
    | citationDeclaration
    | periodDeclaration
    | evidenceDeclaration
    | applicabilityDeclaration annotation*
    | expressionDefinition annotation*
    | undecidedDeclaration
    | findingDeclaration
    | recommendationDeclaration
    | coversDeclaration
    | rootDeclaration
    | rootGroup
    | sequenceDeclaration annotation*
    | readingDeclaration
    | eventDeclaration
    | knownDeclaration annotation*
    | onlyOneDeclaration annotation*
    ;

// ---- Copied definitions --------------------------------------------------------------------

// [CQL]
libraryDefinition
    : 'library' qualifiedIdentifier ('version' versionSpecifier)?
    ;

// [CQL] PPL requires the version; build-tree.ts reports one that is missing (R-FILE-9).
includeDefinition
    : 'include' qualifiedIdentifier ('version' versionSpecifier)? ('called' localIdentifier)?
    ;

// [CQL]
localIdentifier
    : identifier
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

// [CQL, reduced] The order of alternatives is CQL's operator order: not, comparison, in, and, or.
expression
    : expressionTerm                                        #termExpression
    | 'not' expression                                      #notExpression
    | expression ('<=' | '<' | '>' | '>=') expression       #inequalityExpression
    | expression 'in' expression                            #membershipExpression
    | expression 'and' expression                           #andExpression
    | expression 'or' expression                            #orExpression
    | undecidedReference                                    #undecidedExpression    // [PPL] the one addition; not CQL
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
    | intervalSelector      #intervalSelectorTerm
    | '(' expression ')'    #parenthesizedTerm
    ;

// [CQL]
intervalSelector
    : 'Interval' ('['|'(') expression ',' expression (']'|')')
    ;

// [CQL]
quantity
    : NUMBER unit?
    ;

// [CQL]
unit
    : dateTimePrecision
    | pluralDateTimePrecision
    | STRING // UCUM syntax for units of measure
    ;

// [CQL]
dateTimePrecision
    : 'year' | 'month' | 'week' | 'day' | 'hour' | 'minute' | 'second' | 'millisecond'
    ;

// [CQL]
pluralDateTimePrecision
    : 'years' | 'months' | 'weeks' | 'days' | 'hours' | 'minutes' | 'seconds' | 'milliseconds'
    ;

// [CQL, reduced] 'value' and 'elapsed' are also clause words of PPL, and are still read after a dot.
qualifiedInvocation
    : (referentialIdentifier | 'value' | 'elapsed')     #qualifiedMemberInvocation
    ;

// [CQL, reduced]
invocation
    : referentialIdentifier             #memberInvocation
    ;

// [CQL, reduced]
literal
    : ('true' | 'false')                #booleanLiteral
    | quantity                          #quantityLiteral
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

// [PPL] A name that refers to a definition. The short name of a shared file may stand before it, as in
// Obstetrics."At term" (R-FILE-10). A condition needs no such rule: an expression already reads a dot.
reference
    : (identifier '.')? identifier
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
    : 'cites' reference (',' reference)*
    ;

// [PPL]
rationaleClause
    : 'rationale' STRING
    ;

// [PPL]
expansionDeclaration
    : 'expansion' reference 'covers' reference (',' reference)* 'codes' ('none' | '{' (expansionCode (',' expansionCode)*)? '}')
    ;

// [PPL]
expansionCode
    : codeId 'from' reference
    ;

// [PPL] The source lines this program accounts for (R-VIEW-2 of the language improvements design).
coversDeclaration
    : 'covers' STRING 'lines' NUMBER 'to' NUMBER notARule*
    ;

// [PPL]
notARule
    : 'not' 'a' 'rule' 'lines' NUMBER 'to' NUMBER STRING
    ;

// [PPL]
citationDeclaration
    : 'citation' identifier citationClause (citationClause | annotation)*
    ;

// [PPL]
citationClause
    : 'file' STRING                     #citationFile
    | 'sha256' STRING                   #citationSha256
    | 'lines' NUMBER 'to' NUMBER        #citationLines
    | 'quote' 'line' NUMBER STRING      #citationQuote
    ;

// [PPL] A timeframe the care plan names (R-PREG-1). Clauses may come in any order, but the order of the `starts`
// lines has a meaning: the first that is on file is used (R-PREG-2).
periodDeclaration
    : 'period' identifier (periodClause | annotation)*
    ;

// [PPL] `starts`, `ends`, `before` and `after` are CQL's interval words. Here they are clauses, never operators.
periodClause
    : 'one' 'for' 'each' identifier                                                                 #periodOneForEach
    | 'starts' ('on' | quantity ('before' | 'after') | identifier 'before') reference               #periodStarts
    | 'ends' 'on' reference                                                                         #periodEnds
    | 'lasts' 'at' 'most' quantity                                                                  #periodLasts
    | 'check' 'visits'                                                                              #periodCheckVisits
    ;

// [PPL] Clauses are also read after the undecided form, so that the error can say why they do not belong.
evidenceDeclaration
    : 'evidence' identifier (':' undecidedReference)? (evidenceClause | annotation)*
    ;

// [PPL]
evidenceClause
    : selectionClause                   #evidenceSelection
    | 'established' 'when' criterion    #evidenceEstablished
    | 'refuted' 'when' criterion        #evidenceRefuted
    ;

// [PPL] The clauses that select records. `reading` and `event` share them (clinical vocabulary design 5.2).
selectionClause
    : 'policy' STRING 'version' versionSpecifier                                        #selectPolicy
    | 'records' STRING 'version' versionSpecifier                                       #selectRecords
    | 'sources' STRING (',' STRING)*                                                    #selectSources
    | 'concept' 'in' reference                                                          #selectConcept
    | 'corrections' STRING 'version' versionSpecifier                                   #selectCorrections
    | 'admit' admitRule (',' admitRule)*                                                #selectAdmit
    | 'current' 'within' quantity                                                       #selectCurrent
    | 'counts' 'from' quantity 'after' reference countsWhenMissing?                     #selectCountsFrom
    | 'not' 'within' quantity 'after' reference countsWhenMissing?                      #selectNotWithin
    | 'use' ('agreed' | 'latest' | 'first') ('only' 'when' usePair (',' usePair)*)?     #selectUse
    | 'ask' 'clinician' STRING 'answers' STRING (',' STRING)* settlesClause?            #selectAsk
    | 'during' ('current' | 'earlier') reference ('through' quantity 'after')?          #selectDuring
    ;

// [PPL]
countsWhenMissing
    : 'counts' 'when' 'missing'
    ;

// [PPL] A later record of the first class replaces an earlier one of the second (disagreement handling, R-DIS-8).
usePair
    : useClass 'follows' useClass
    ;

// [PPL]
useClass
    : 'established' | 'refuted' | 'indeterminate'
    ;

// [PPL]
admitRule
    : 'episode' ('same' | 'any' | 'earlier')        #admitEpisode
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
    : 'undecided' reference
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

// [PPL] Direction, strength, overrides and the second reviewer are from the language improvements design,
// sections 3 and 4; 'indicated by routes' is from the care-plan shape design.
recommendationClause
    : 'action' ('education' STRING | 'medication' STRING medicationClause*)          #recommendationAction
    | 'direction' ('for' | 'against')                                               #recommendationDirection
    | 'strength' (STRING | 'none')                                                  #recommendationStrength
    | 'indicated' 'when' expression                                                 #recommendationIndicated
    | 'indicated' 'by' 'routes'                                                     #recommendationByRoutes
    | 'requires' conditionList                                                      #recommendationRequires
    | 'excluded' 'when' conditionList                                               #recommendationExcluded
    | 'overrides' reference (',' reference)*                                        #recommendationOverrides
    | 'safety' (STRING 'version' versionSpecifier | undecidedReference | 'none')    #recommendationSafety
    | 'review' 'clinician' ('with' 'patient')?                                      #recommendationReview
    ;

// [PPL] A route and a unit are any words the author writes (clinical vocabulary design 7.2, as card P6.35 changes it).
medicationClause
    : 'drug' 'in' reference                                 #medicationDrug
    | 'dose' doseAmount ('of' reference (',' dosePart)*)?   #medicationDose
    | 'route' STRING                                        #medicationRoute
    | 'frequency' ('once' | frequencyTimes 'per' quantity)  #medicationFrequency
    | 'duration' ('none' | doseAmount)                      #medicationDuration
    | 'note' STRING                                         #medicationNote
    ;

// [PPL] Both ends of a range of doses or of durations belong to it, so a round bracket is an error here.
doseAmount
    : quantity
    | 'Interval' '[' quantity ',' quantity ']'
    ;

// [PPL] One part of a dose in parts (R-MED-4). medicationClause reads the first part itself: with a choice between an
// amount and a part there, the parser would look ahead over the whole amount and word its errors less well.
dosePart
    : doseAmount 'of' reference
    ;

// [PPL] How many times, one number or a range with both its ends. rules.ts checks that each is a whole number.
frequencyTimes
    : NUMBER
    | 'Interval' '[' NUMBER ',' NUMBER ']'
    ;

// [PPL] 'list' marks a whole undecided list, so the parser never needs the declared type (R-UND-7).
conditionList
    : 'none'                                #noConditions
    | 'undecided' 'list' reference          #undecidedConditions
    | expression (',' expression)*          #someConditions
    ;

// ---- Routes (care-plan shape design, section 6, as cut down by the language improvements design, section 7) ----

// [PPL] Braces mark what is inside a node (R-SHAPE-3). Order inside a node has no meaning (R-SHAPE-4).
// A node's own rationale and cites come before its opening brace; they change no result (R-SHAPE-30).
rootDeclaration
    : 'root' identifier 'when' expression annotation* '{' nodeItem* '}'
    ;

// [PPL] A group at the top level holds roots. It adds no condition (R-SHAPE-10).
rootGroup
    : 'group' identifier annotation* '{' (rootDeclaration | rootGroup)* '}'
    ;

// [PPL] 'one of' is the only mode of a choice yet.
nodeItem
    : 'step' identifier 'when' expression annotation* '{' nodeItem* '}'     #stepItem
    | 'choice' identifier 'one' 'of' annotation* '{' optionDeclaration* '}' #choiceItem
    | 'group' identifier annotation* '{' nodeItem* '}'                      #groupItem
    | 'stop' 'when' expression annotation*                                  #stopItem
    | 'recommend' reference                                                 #recommendItem
    ;

// [PPL]
optionDeclaration
    : 'option' identifier 'when' expression annotation* '{' nodeItem* '}'
    ;

// [PPL] Names two events (R-SEQ-1).
sequenceDeclaration
    : 'sequence' identifier ':' reference ('after' | 'before') reference
    ;

// ---- Readings, events, known, only one (clinical vocabulary design 5 and 6; language improvements 5 and 8.1) ----

// [PPL] The short form `reading "N": "Reading" at "Event"` takes no clause (time addendum, R-AT-1). Clauses are
// read after it all the same, so that the error can say so.
readingDeclaration
    : 'reading' identifier (':' reference 'at' reference)? (readingClause | annotation)*
    ;

// [PPL] 'established when' and 'refuted when' are read so that the error can say they belong to evidence.
readingClause
    : selectionClause                                               #readingSelection
    | 'unit' unit 'step' quantity                                   #readingUnit
    | 'value' identifier                                            #readingValue
    | 'advances' 'daily' ('while' reference)?                       #readingAdvances
    | 'reaches' quantity 'on' identifier ('while' reference)?       #readingReaches
    | ('established' | 'refuted') 'when' criterion                  #readingCriterion
    ;

// [PPL]
eventDeclaration
    : 'event' identifier (eventClause | annotation)*
    ;

// [PPL]
eventClause
    : selectionClause                                   #eventSelection
    | 'dated' 'by' identifier                           #eventDatedBy
    | 'elapsed' ('days' | 'hours')                      #eventElapsed
    | ('established' | 'refuted') 'when' criterion      #eventCriterion
    ;

// [PPL] Every cause is read, so that the error for 'conflicting' and 'invalid' can say why (R-KNOWN-3).
knownDeclaration
    : 'known' identifier ':' reference 'false' 'when' settledCause (',' settledCause)*
    ;

// [PPL] One name is read, so that the error can ask for two (R-ONE-1).
onlyOneDeclaration
    : 'only' 'one' identifier ':' reference (',' reference)*
    ;

// ---- Case files (SPEC 4.4) ------------------------------------------------------------------

// [PPL] The second entry rule. The words of a case file, such as subject, record, malformed and unrecognized,
// are read as plain words and checked by the reader (src/case/parse.ts). So none of them becomes a word that a
// program cannot use as a name. The reader gives this rule one statement at a time, after the line of the case.
caseFile
    : caseDefinition* EOF
    ;

// [PPL]
caseDefinition
    : 'case' identifier caseStatement*
    ;

// [PPL] The first word says which statement it is: program, subject, snapshot, today, now, started, record,
// retraction, coverage, failure, rejected, and failures, retractions or rejected before 'none'.
caseStatement
    : IDENTIFIER qualifiedIdentifier 'version' versionSpecifier     #caseProgram
    | IDENTIFIER STRING                                             #caseText
    | IDENTIFIER (DATE | DATETIME)                                  #caseDate
    | ('episode' | 'encounter') caseBinding                         #caseContext
    | IDENTIFIER caseTuple                                          #caseRecord
    | IDENTIFIER 'none'                                             #caseNone
    ;

// [PPL] Known, or unknown with its causes: episode unknown because Conflicting.
caseBinding
    : STRING
    | IDENTIFIER IDENTIFIER IDENTIFIER (',' IDENTIFIER)*
    ;

// [PPL] CQL's spelling of a tuple. A field name may be any word, a word of the language included (R-CASE-7).
caseTuple
    : 'Tuple' '{' (caseField (',' caseField)*)? '}'
    ;

// [PPL]
caseField
    : ~('{' | '}' | ',' | ':') ':' caseValue
    ;

// [PPL] The marked form is `malformed <kind> '…'` or `unrecognized '…'` (R-CASE-1, R-CASE-9). A bare true, false
// or null is read so that the error can say how to write it. CQL's `quantity` has no sign, and a measured value can
// be below zero, so a case writes the sign before it.
caseValue
    : IDENTIFIER (IDENTIFIER | 'null')? STRING?     #caseMarkedValue
    | STRING                                        #caseTextValue
    | (DATE | DATETIME)                             #caseDateValue
    | '-'? quantity                                 #caseQuantityValue
    | caseTuple                                     #caseTupleValue
    | '{' (caseValue (',' caseValue)*)? '}'         #caseListValue
    | ('true' | 'false' | 'null')                   #caseBareValue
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

// [CQL] Not used by any rule here. CQL lets these words be some unquoted names; PPL does not
// (R-LANG-12). Making them tokens is what rejects them.
keywordIdentifier
    : 'asc'
    | 'ascending'
    | 'by'
    | 'called'
    | 'code'
    | 'codesystem'
    | 'codesystems'
    | 'concept'
    | 'contains'
    | 'context'
    | 'date'
    | 'default'
    | 'define'
    | 'desc'
    | 'descending'
    | 'display'
    | 'div'
    | 'end'
    | 'ends'
    | 'except'
    | 'fluent'
    | 'function'
    | 'implies'
    | 'include'
    | 'includes'
    | 'intersect'
    | 'library'
    | 'meets'
    | 'mod'
    | 'or after'
    | 'or before'
    | 'or less'
    | 'or more'
    | 'overlaps'
    | 'parameter'
    | 'predecessor'
    | 'private'
    | 'public'
    | 'start'
    | 'starting'
    | 'starts'
    | 'successor'
    | 'time'
    | 'timezone'
    | 'timezoneoffset'
    | 'union'
    | 'using'
    | 'valueset'
    | 'version'
    | 'where'
    | 'width'
    | 'xor'
    ;

// ---- Rejected CQL --------------------------------------------------------------------------

// [PPL] Not used by any rule; only `-` has a use of its own, as the sign of a quantity in a case. It makes the
// symbols of CQL forms that PPL rejects tokens, so that the error can name the form and give the reason from the
// ledger (cql-ledger.ts).
rejectedSymbol
    : '!=' | '~' | '!~' | '+' | '-' | '*' | '/' | '^'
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

// [CQL] Not used by any rule of a program: a date in a program is rejected by name (cql-ledger.ts). A case file reads it.
DATE
    : '@' DATEFORMAT
    ;

// [CQL] Not used by any rule of a program. A case file reads it. This is the text in cql.g4, which replaces the one in fhirpath.g4.
DATETIME
    : '@' DATEFORMAT 'T' TIMEFORMAT? TIMEZONEOFFSETFORMAT?
    ;

// [CQL] Not used by any rule.
TIME
    : '@' 'T' TIMEFORMAT
    ;

// [CQL]
fragment DATEFORMAT
    : [0-9][0-9][0-9][0-9] ('-'[0-9][0-9] ('-'[0-9][0-9])?)?
    ;

// [CQL]
fragment TIMEFORMAT
    : [0-9][0-9] (':'[0-9][0-9] (':'[0-9][0-9] ('.'[0-9]+)?)?)?
    ;

// [CQL]
fragment TIMEZONEOFFSETFORMAT
    : ('Z' | ('+' | '-') [0-9][0-9]':'[0-9][0-9])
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
