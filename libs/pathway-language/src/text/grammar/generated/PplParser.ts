
import * as antlr from "antlr4ng";
import { Token } from "antlr4ng";

// for running tests with parameters, TODO: discuss strategy for typed parameters in CI
// eslint-disable-next-line no-unused-vars
type int = number;


export class PplParser extends antlr.Parser {
    public static readonly T__0 = 1;
    public static readonly T__1 = 2;
    public static readonly T__2 = 3;
    public static readonly T__3 = 4;
    public static readonly T__4 = 5;
    public static readonly T__5 = 6;
    public static readonly T__6 = 7;
    public static readonly T__7 = 8;
    public static readonly T__8 = 9;
    public static readonly T__9 = 10;
    public static readonly T__10 = 11;
    public static readonly T__11 = 12;
    public static readonly T__12 = 13;
    public static readonly T__13 = 14;
    public static readonly T__14 = 15;
    public static readonly T__15 = 16;
    public static readonly T__16 = 17;
    public static readonly T__17 = 18;
    public static readonly T__18 = 19;
    public static readonly T__19 = 20;
    public static readonly T__20 = 21;
    public static readonly T__21 = 22;
    public static readonly T__22 = 23;
    public static readonly T__23 = 24;
    public static readonly T__24 = 25;
    public static readonly T__25 = 26;
    public static readonly T__26 = 27;
    public static readonly T__27 = 28;
    public static readonly T__28 = 29;
    public static readonly T__29 = 30;
    public static readonly T__30 = 31;
    public static readonly T__31 = 32;
    public static readonly T__32 = 33;
    public static readonly T__33 = 34;
    public static readonly T__34 = 35;
    public static readonly T__35 = 36;
    public static readonly T__36 = 37;
    public static readonly T__37 = 38;
    public static readonly T__38 = 39;
    public static readonly T__39 = 40;
    public static readonly T__40 = 41;
    public static readonly T__41 = 42;
    public static readonly T__42 = 43;
    public static readonly T__43 = 44;
    public static readonly T__44 = 45;
    public static readonly T__45 = 46;
    public static readonly T__46 = 47;
    public static readonly T__47 = 48;
    public static readonly T__48 = 49;
    public static readonly T__49 = 50;
    public static readonly T__50 = 51;
    public static readonly T__51 = 52;
    public static readonly T__52 = 53;
    public static readonly T__53 = 54;
    public static readonly T__54 = 55;
    public static readonly T__55 = 56;
    public static readonly T__56 = 57;
    public static readonly T__57 = 58;
    public static readonly T__58 = 59;
    public static readonly T__59 = 60;
    public static readonly T__60 = 61;
    public static readonly T__61 = 62;
    public static readonly T__62 = 63;
    public static readonly T__63 = 64;
    public static readonly T__64 = 65;
    public static readonly T__65 = 66;
    public static readonly T__66 = 67;
    public static readonly T__67 = 68;
    public static readonly T__68 = 69;
    public static readonly T__69 = 70;
    public static readonly T__70 = 71;
    public static readonly T__71 = 72;
    public static readonly T__72 = 73;
    public static readonly T__73 = 74;
    public static readonly T__74 = 75;
    public static readonly T__75 = 76;
    public static readonly T__76 = 77;
    public static readonly T__77 = 78;
    public static readonly T__78 = 79;
    public static readonly T__79 = 80;
    public static readonly T__80 = 81;
    public static readonly T__81 = 82;
    public static readonly T__82 = 83;
    public static readonly T__83 = 84;
    public static readonly T__84 = 85;
    public static readonly T__85 = 86;
    public static readonly T__86 = 87;
    public static readonly T__87 = 88;
    public static readonly T__88 = 89;
    public static readonly T__89 = 90;
    public static readonly T__90 = 91;
    public static readonly T__91 = 92;
    public static readonly T__92 = 93;
    public static readonly T__93 = 94;
    public static readonly T__94 = 95;
    public static readonly T__95 = 96;
    public static readonly T__96 = 97;
    public static readonly T__97 = 98;
    public static readonly T__98 = 99;
    public static readonly T__99 = 100;
    public static readonly T__100 = 101;
    public static readonly T__101 = 102;
    public static readonly T__102 = 103;
    public static readonly T__103 = 104;
    public static readonly T__104 = 105;
    public static readonly T__105 = 106;
    public static readonly T__106 = 107;
    public static readonly T__107 = 108;
    public static readonly T__108 = 109;
    public static readonly T__109 = 110;
    public static readonly T__110 = 111;
    public static readonly T__111 = 112;
    public static readonly T__112 = 113;
    public static readonly T__113 = 114;
    public static readonly T__114 = 115;
    public static readonly T__115 = 116;
    public static readonly T__116 = 117;
    public static readonly T__117 = 118;
    public static readonly T__118 = 119;
    public static readonly T__119 = 120;
    public static readonly T__120 = 121;
    public static readonly T__121 = 122;
    public static readonly T__122 = 123;
    public static readonly T__123 = 124;
    public static readonly T__124 = 125;
    public static readonly T__125 = 126;
    public static readonly T__126 = 127;
    public static readonly T__127 = 128;
    public static readonly T__128 = 129;
    public static readonly T__129 = 130;
    public static readonly T__130 = 131;
    public static readonly T__131 = 132;
    public static readonly T__132 = 133;
    public static readonly T__133 = 134;
    public static readonly T__134 = 135;
    public static readonly T__135 = 136;
    public static readonly T__136 = 137;
    public static readonly T__137 = 138;
    public static readonly T__138 = 139;
    public static readonly T__139 = 140;
    public static readonly T__140 = 141;
    public static readonly T__141 = 142;
    public static readonly T__142 = 143;
    public static readonly T__143 = 144;
    public static readonly T__144 = 145;
    public static readonly T__145 = 146;
    public static readonly T__146 = 147;
    public static readonly T__147 = 148;
    public static readonly T__148 = 149;
    public static readonly T__149 = 150;
    public static readonly T__150 = 151;
    public static readonly T__151 = 152;
    public static readonly T__152 = 153;
    public static readonly T__153 = 154;
    public static readonly T__154 = 155;
    public static readonly T__155 = 156;
    public static readonly T__156 = 157;
    public static readonly T__157 = 158;
    public static readonly T__158 = 159;
    public static readonly T__159 = 160;
    public static readonly T__160 = 161;
    public static readonly T__161 = 162;
    public static readonly T__162 = 163;
    public static readonly T__163 = 164;
    public static readonly T__164 = 165;
    public static readonly T__165 = 166;
    public static readonly T__166 = 167;
    public static readonly T__167 = 168;
    public static readonly T__168 = 169;
    public static readonly T__169 = 170;
    public static readonly T__170 = 171;
    public static readonly T__171 = 172;
    public static readonly T__172 = 173;
    public static readonly T__173 = 174;
    public static readonly T__174 = 175;
    public static readonly T__175 = 176;
    public static readonly T__176 = 177;
    public static readonly T__177 = 178;
    public static readonly T__178 = 179;
    public static readonly T__179 = 180;
    public static readonly T__180 = 181;
    public static readonly T__181 = 182;
    public static readonly T__182 = 183;
    public static readonly T__183 = 184;
    public static readonly T__184 = 185;
    public static readonly T__185 = 186;
    public static readonly T__186 = 187;
    public static readonly T__187 = 188;
    public static readonly T__188 = 189;
    public static readonly T__189 = 190;
    public static readonly T__190 = 191;
    public static readonly T__191 = 192;
    public static readonly T__192 = 193;
    public static readonly T__193 = 194;
    public static readonly T__194 = 195;
    public static readonly T__195 = 196;
    public static readonly T__196 = 197;
    public static readonly T__197 = 198;
    public static readonly T__198 = 199;
    public static readonly T__199 = 200;
    public static readonly T__200 = 201;
    public static readonly T__201 = 202;
    public static readonly T__202 = 203;
    public static readonly T__203 = 204;
    public static readonly T__204 = 205;
    public static readonly T__205 = 206;
    public static readonly T__206 = 207;
    public static readonly T__207 = 208;
    public static readonly T__208 = 209;
    public static readonly T__209 = 210;
    public static readonly T__210 = 211;
    public static readonly T__211 = 212;
    public static readonly T__212 = 213;
    public static readonly T__213 = 214;
    public static readonly T__214 = 215;
    public static readonly T__215 = 216;
    public static readonly T__216 = 217;
    public static readonly T__217 = 218;
    public static readonly T__218 = 219;
    public static readonly T__219 = 220;
    public static readonly T__220 = 221;
    public static readonly T__221 = 222;
    public static readonly T__222 = 223;
    public static readonly T__223 = 224;
    public static readonly T__224 = 225;
    public static readonly T__225 = 226;
    public static readonly T__226 = 227;
    public static readonly T__227 = 228;
    public static readonly T__228 = 229;
    public static readonly T__229 = 230;
    public static readonly T__230 = 231;
    public static readonly T__231 = 232;
    public static readonly T__232 = 233;
    public static readonly T__233 = 234;
    public static readonly T__234 = 235;
    public static readonly T__235 = 236;
    public static readonly T__236 = 237;
    public static readonly T__237 = 238;
    public static readonly T__238 = 239;
    public static readonly T__239 = 240;
    public static readonly T__240 = 241;
    public static readonly T__241 = 242;
    public static readonly T__242 = 243;
    public static readonly T__243 = 244;
    public static readonly T__244 = 245;
    public static readonly T__245 = 246;
    public static readonly T__246 = 247;
    public static readonly T__247 = 248;
    public static readonly T__248 = 249;
    public static readonly IDENTIFIER = 250;
    public static readonly DELIMITEDIDENTIFIER = 251;
    public static readonly QUOTEDIDENTIFIER = 252;
    public static readonly STRING = 253;
    public static readonly NUMBER = 254;
    public static readonly DATE = 255;
    public static readonly DATETIME = 256;
    public static readonly TIME = 257;
    public static readonly WS = 258;
    public static readonly COMMENT = 259;
    public static readonly LINE_COMMENT = 260;
    public static readonly RULE_program = 0;
    public static readonly RULE_definitionsSection = 1;
    public static readonly RULE_statement = 2;
    public static readonly RULE_libraryDefinition = 3;
    public static readonly RULE_codesystemDefinition = 4;
    public static readonly RULE_valuesetDefinition = 5;
    public static readonly RULE_codesystemId = 6;
    public static readonly RULE_valuesetId = 7;
    public static readonly RULE_versionSpecifier = 8;
    public static readonly RULE_codeId = 9;
    public static readonly RULE_expressionDefinition = 10;
    public static readonly RULE_expression = 11;
    public static readonly RULE_expressionTerm = 12;
    public static readonly RULE_term = 13;
    public static readonly RULE_intervalSelector = 14;
    public static readonly RULE_quantity = 15;
    public static readonly RULE_unit = 16;
    public static readonly RULE_dateTimePrecision = 17;
    public static readonly RULE_pluralDateTimePrecision = 18;
    public static readonly RULE_qualifiedInvocation = 19;
    public static readonly RULE_invocation = 20;
    public static readonly RULE_literal = 21;
    public static readonly RULE_qualifiedIdentifier = 22;
    public static readonly RULE_qualifier = 23;
    public static readonly RULE_referentialIdentifier = 24;
    public static readonly RULE_identifier = 25;
    public static readonly RULE_annotation = 26;
    public static readonly RULE_citesClause = 27;
    public static readonly RULE_rationaleClause = 28;
    public static readonly RULE_expansionDeclaration = 29;
    public static readonly RULE_expansionCode = 30;
    public static readonly RULE_coversDeclaration = 31;
    public static readonly RULE_notARule = 32;
    public static readonly RULE_citationDeclaration = 33;
    public static readonly RULE_citationClause = 34;
    public static readonly RULE_periodDeclaration = 35;
    public static readonly RULE_periodClause = 36;
    public static readonly RULE_evidenceDeclaration = 37;
    public static readonly RULE_evidenceClause = 38;
    public static readonly RULE_selectionClause = 39;
    public static readonly RULE_countsWhenMissing = 40;
    public static readonly RULE_usePair = 41;
    public static readonly RULE_useClass = 42;
    public static readonly RULE_admitRule = 43;
    public static readonly RULE_criterion = 44;
    public static readonly RULE_settlesClause = 45;
    public static readonly RULE_settledCause = 46;
    public static readonly RULE_applicabilityDeclaration = 47;
    public static readonly RULE_undecidedDeclaration = 48;
    public static readonly RULE_undecidedType = 49;
    public static readonly RULE_undecidedReference = 50;
    public static readonly RULE_findingDeclaration = 51;
    public static readonly RULE_findingClause = 52;
    public static readonly RULE_recommendationDeclaration = 53;
    public static readonly RULE_recommendationClause = 54;
    public static readonly RULE_conditionList = 55;
    public static readonly RULE_rootDeclaration = 56;
    public static readonly RULE_rootGroup = 57;
    public static readonly RULE_nodeItem = 58;
    public static readonly RULE_optionDeclaration = 59;
    public static readonly RULE_sequenceDeclaration = 60;
    public static readonly RULE_readingDeclaration = 61;
    public static readonly RULE_readingClause = 62;
    public static readonly RULE_eventDeclaration = 63;
    public static readonly RULE_eventClause = 64;
    public static readonly RULE_knownDeclaration = 65;
    public static readonly RULE_onlyOneDeclaration = 66;
    public static readonly RULE_caseFile = 67;
    public static readonly RULE_caseDefinition = 68;
    public static readonly RULE_caseStatement = 69;
    public static readonly RULE_caseBinding = 70;
    public static readonly RULE_caseTuple = 71;
    public static readonly RULE_caseField = 72;
    public static readonly RULE_caseValue = 73;
    public static readonly RULE_reservedWord = 74;
    public static readonly RULE_keywordIdentifier = 75;
    public static readonly RULE_rejectedSymbol = 76;

    public static readonly literalNames = [
        null, "'ppl'", "'nonclinical'", "'definitions'", "'{'", "'}'", "'library'", 
        "'version'", "'codesystem'", "':'", "'valueset'", "'define'", "'not'", 
        "'<='", "'<'", "'>'", "'>='", "'in'", "'and'", "'or'", "'.'", "'('", 
        "')'", "'Interval'", "'['", "','", "']'", "'year'", "'month'", "'week'", 
        "'day'", "'hour'", "'minute'", "'second'", "'millisecond'", "'years'", 
        "'months'", "'weeks'", "'days'", "'hours'", "'minutes'", "'seconds'", 
        "'milliseconds'", "'value'", "'elapsed'", "'true'", "'false'", "'cites'", 
        "'rationale'", "'expansion'", "'covers'", "'codes'", "'none'", "'from'", 
        "'lines'", "'to'", "'a'", "'rule'", "'citation'", "'file'", "'sha256'", 
        "'quote'", "'line'", "'period'", "'one'", "'for'", "'each'", "'starts'", 
        "'on'", "'before'", "'after'", "'ends'", "'lasts'", "'at'", "'most'", 
        "'check'", "'visits'", "'evidence'", "'established'", "'when'", 
        "'refuted'", "'policy'", "'records'", "'sources'", "'concept'", 
        "'corrections'", "'admit'", "'current'", "'within'", "'counts'", 
        "'use'", "'agreed'", "'latest'", "'first'", "'only'", "'ask'", "'clinician'", 
        "'answers'", "'during'", "'earlier'", "'through'", "'missing'", 
        "'follows'", "'indeterminate'", "'episode'", "'same'", "'any'", 
        "'encounter'", "'kind'", "'='", "'settles'", "'conflicting'", "'invalid'", 
        "'inadmissible'", "'applicability'", "'undecided'", "'explains'", 
        "'Boolean'", "'Conditions'", "'Evidence'", "'Urgency'", "'Safety'", 
        "'finding'", "'label'", "'heading'", "'urgency'", "'recommendation'", 
        "'action'", "'education'", "'direction'", "'against'", "'strength'", 
        "'indicated'", "'by'", "'routes'", "'requires'", "'excluded'", "'overrides'", 
        "'safety'", "'review'", "'with'", "'patient'", "'list'", "'root'", 
        "'group'", "'step'", "'choice'", "'of'", "'stop'", "'recommend'", 
        "'option'", "'sequence'", "'reading'", "'unit'", "'advances'", "'daily'", 
        "'while'", "'reaches'", "'event'", "'dated'", "'known'", "'case'", 
        "'Tuple'", "'null'", "'aggregate'", "'all'", "'as'", "'between'", 
        "'cast'", "'Code'", "'collapse'", "'Concept'", "'convert'", "'difference'", 
        "'distinct'", "'duration'", "'else'", "'exists'", "'expand'", "'flatten'", 
        "'if'", "'included in'", "'is'", "'let'", "'List'", "'maximum'", 
        "'minimum'", "'occurs'", "'on or'", "'or on'", "'per'", "'point'", 
        "'properly'", "'return'", "'singleton'", "'sort'", "'such that'", 
        "'then'", "'without'", "'asc'", "'ascending'", "'called'", "'code'", 
        "'codesystems'", "'contains'", "'context'", "'date'", "'default'", 
        "'desc'", "'descending'", "'display'", "'div'", "'end'", "'except'", 
        "'fluent'", "'function'", "'implies'", "'include'", "'includes'", 
        "'intersect'", "'meets'", "'mod'", "'or after'", "'or before'", 
        "'or less'", "'or more'", "'overlaps'", "'parameter'", "'predecessor'", 
        "'private'", "'public'", "'start'", "'starting'", "'successor'", 
        "'time'", "'timezone'", "'timezoneoffset'", "'union'", "'using'", 
        "'where'", "'width'", "'xor'", "'!='", "'~'", "'!~'", "'+'", "'-'", 
        "'*'", "'/'", "'^'"
    ];

    public static readonly symbolicNames = [
        null, null, null, null, null, null, null, null, null, null, null, 
        null, null, null, null, null, null, null, null, null, null, null, 
        null, null, null, null, null, null, null, null, null, null, null, 
        null, null, null, null, null, null, null, null, null, null, null, 
        null, null, null, null, null, null, null, null, null, null, null, 
        null, null, null, null, null, null, null, null, null, null, null, 
        null, null, null, null, null, null, null, null, null, null, null, 
        null, null, null, null, null, null, null, null, null, null, null, 
        null, null, null, null, null, null, null, null, null, null, null, 
        null, null, null, null, null, null, null, null, null, null, null, 
        null, null, null, null, null, null, null, null, null, null, null, 
        null, null, null, null, null, null, null, null, null, null, null, 
        null, null, null, null, null, null, null, null, null, null, null, 
        null, null, null, null, null, null, null, null, null, null, null, 
        null, null, null, null, null, null, null, null, null, null, null, 
        null, null, null, null, null, null, null, null, null, null, null, 
        null, null, null, null, null, null, null, null, null, null, null, 
        null, null, null, null, null, null, null, null, null, null, null, 
        null, null, null, null, null, null, null, null, null, null, null, 
        null, null, null, null, null, null, null, null, null, null, null, 
        null, null, null, null, null, null, null, null, null, null, null, 
        null, null, null, null, null, null, null, null, null, null, null, 
        null, null, null, null, null, null, null, null, "IDENTIFIER", "DELIMITEDIDENTIFIER", 
        "QUOTEDIDENTIFIER", "STRING", "NUMBER", "DATE", "DATETIME", "TIME", 
        "WS", "COMMENT", "LINE_COMMENT"
    ];
    public static readonly ruleNames = [
        "program", "definitionsSection", "statement", "libraryDefinition", 
        "codesystemDefinition", "valuesetDefinition", "codesystemId", "valuesetId", 
        "versionSpecifier", "codeId", "expressionDefinition", "expression", 
        "expressionTerm", "term", "intervalSelector", "quantity", "unit", 
        "dateTimePrecision", "pluralDateTimePrecision", "qualifiedInvocation", 
        "invocation", "literal", "qualifiedIdentifier", "qualifier", "referentialIdentifier", 
        "identifier", "annotation", "citesClause", "rationaleClause", "expansionDeclaration", 
        "expansionCode", "coversDeclaration", "notARule", "citationDeclaration", 
        "citationClause", "periodDeclaration", "periodClause", "evidenceDeclaration", 
        "evidenceClause", "selectionClause", "countsWhenMissing", "usePair", 
        "useClass", "admitRule", "criterion", "settlesClause", "settledCause", 
        "applicabilityDeclaration", "undecidedDeclaration", "undecidedType", 
        "undecidedReference", "findingDeclaration", "findingClause", "recommendationDeclaration", 
        "recommendationClause", "conditionList", "rootDeclaration", "rootGroup", 
        "nodeItem", "optionDeclaration", "sequenceDeclaration", "readingDeclaration", 
        "readingClause", "eventDeclaration", "eventClause", "knownDeclaration", 
        "onlyOneDeclaration", "caseFile", "caseDefinition", "caseStatement", 
        "caseBinding", "caseTuple", "caseField", "caseValue", "reservedWord", 
        "keywordIdentifier", "rejectedSymbol",
    ];

    public get grammarFileName(): string { return "Ppl.g4"; }
    public get literalNames(): (string | null)[] { return PplParser.literalNames; }
    public get symbolicNames(): (string | null)[] { return PplParser.symbolicNames; }
    public get ruleNames(): string[] { return PplParser.ruleNames; }
    public get serializedATN(): number[] { return PplParser._serializedATN; }

    protected createFailedPredicateException(predicate?: string, message?: string): antlr.FailedPredicateException {
        return new antlr.FailedPredicateException(this, predicate, message);
    }

    public constructor(input: antlr.TokenStream) {
        super(input);
        this.interpreter = new antlr.ParserATNSimulator(this, PplParser._ATN, PplParser.decisionsToDFA, new antlr.PredictionContextCache());
    }
    public program(): ProgramContext {
        let localContext = new ProgramContext(this.context, this.state);
        this.enterRule(localContext, 0, PplParser.RULE_program);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 154;
            this.match(PplParser.T__0);
            this.state = 155;
            this.match(PplParser.NUMBER);
            this.state = 156;
            this.libraryDefinition();
            this.state = 158;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 2) {
                {
                this.state = 157;
                this.match(PplParser.T__1);
                }
            }

            this.state = 161;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 48) {
                {
                this.state = 160;
                this.rationaleClause();
                }
            }

            this.state = 167;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 3336) !== 0) || ((((_la - 49)) & ~0x1F) === 0 && ((1 << (_la - 49)) & 268452355) !== 0) || ((((_la - 94)) & ~0x1F) === 0 && ((1 << (_la - 94)) & 271581185) !== 0) || ((((_la - 126)) & ~0x1F) === 0 && ((1 << (_la - 126)) & 101056513) !== 0) || _la === 158 || _la === 160) {
                {
                this.state = 165;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__7:
                case PplParser.T__9:
                case PplParser.T__10:
                case PplParser.T__48:
                case PplParser.T__49:
                case PplParser.T__57:
                case PplParser.T__62:
                case PplParser.T__76:
                case PplParser.T__93:
                case PplParser.T__113:
                case PplParser.T__114:
                case PplParser.T__121:
                case PplParser.T__125:
                case PplParser.T__142:
                case PplParser.T__143:
                case PplParser.T__150:
                case PplParser.T__151:
                case PplParser.T__157:
                case PplParser.T__159:
                    {
                    this.state = 163;
                    this.statement();
                    }
                    break;
                case PplParser.T__2:
                    {
                    this.state = 164;
                    this.definitionsSection();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 169;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 170;
            this.match(PplParser.EOF);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public definitionsSection(): DefinitionsSectionContext {
        let localContext = new DefinitionsSectionContext(this.context, this.state);
        this.enterRule(localContext, 2, PplParser.RULE_definitionsSection);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 172;
            this.match(PplParser.T__2);
            this.state = 173;
            this.match(PplParser.T__3);
            this.state = 177;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 3328) !== 0) || ((((_la - 49)) & ~0x1F) === 0 && ((1 << (_la - 49)) & 268452355) !== 0) || ((((_la - 94)) & ~0x1F) === 0 && ((1 << (_la - 94)) & 271581185) !== 0) || ((((_la - 126)) & ~0x1F) === 0 && ((1 << (_la - 126)) & 101056513) !== 0) || _la === 158 || _la === 160) {
                {
                {
                this.state = 174;
                this.statement();
                }
                }
                this.state = 179;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 180;
            this.match(PplParser.T__4);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public statement(): StatementContext {
        let localContext = new StatementContext(this.context, this.state);
        this.enterRule(localContext, 4, PplParser.RULE_statement);
        let _la: number;
        try {
            this.state = 249;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__7:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 182;
                this.codesystemDefinition();
                this.state = 186;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 47 || _la === 48) {
                    {
                    {
                    this.state = 183;
                    this.annotation();
                    }
                    }
                    this.state = 188;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__9:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 189;
                this.valuesetDefinition();
                this.state = 193;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 47 || _la === 48) {
                    {
                    {
                    this.state = 190;
                    this.annotation();
                    }
                    }
                    this.state = 195;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__48:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 196;
                this.expansionDeclaration();
                this.state = 200;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 47 || _la === 48) {
                    {
                    {
                    this.state = 197;
                    this.annotation();
                    }
                    }
                    this.state = 202;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__57:
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 203;
                this.citationDeclaration();
                }
                break;
            case PplParser.T__62:
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 204;
                this.periodDeclaration();
                }
                break;
            case PplParser.T__76:
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 205;
                this.evidenceDeclaration();
                }
                break;
            case PplParser.T__113:
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 206;
                this.applicabilityDeclaration();
                this.state = 210;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 47 || _la === 48) {
                    {
                    {
                    this.state = 207;
                    this.annotation();
                    }
                    }
                    this.state = 212;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__10:
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 213;
                this.expressionDefinition();
                this.state = 217;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 47 || _la === 48) {
                    {
                    {
                    this.state = 214;
                    this.annotation();
                    }
                    }
                    this.state = 219;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__114:
                this.enterOuterAlt(localContext, 9);
                {
                this.state = 220;
                this.undecidedDeclaration();
                }
                break;
            case PplParser.T__121:
                this.enterOuterAlt(localContext, 10);
                {
                this.state = 221;
                this.findingDeclaration();
                }
                break;
            case PplParser.T__125:
                this.enterOuterAlt(localContext, 11);
                {
                this.state = 222;
                this.recommendationDeclaration();
                }
                break;
            case PplParser.T__49:
                this.enterOuterAlt(localContext, 12);
                {
                this.state = 223;
                this.coversDeclaration();
                }
                break;
            case PplParser.T__142:
                this.enterOuterAlt(localContext, 13);
                {
                this.state = 224;
                this.rootDeclaration();
                }
                break;
            case PplParser.T__143:
                this.enterOuterAlt(localContext, 14);
                {
                this.state = 225;
                this.rootGroup();
                }
                break;
            case PplParser.T__150:
                this.enterOuterAlt(localContext, 15);
                {
                this.state = 226;
                this.sequenceDeclaration();
                this.state = 230;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 47 || _la === 48) {
                    {
                    {
                    this.state = 227;
                    this.annotation();
                    }
                    }
                    this.state = 232;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__151:
                this.enterOuterAlt(localContext, 16);
                {
                this.state = 233;
                this.readingDeclaration();
                }
                break;
            case PplParser.T__157:
                this.enterOuterAlt(localContext, 17);
                {
                this.state = 234;
                this.eventDeclaration();
                }
                break;
            case PplParser.T__159:
                this.enterOuterAlt(localContext, 18);
                {
                this.state = 235;
                this.knownDeclaration();
                this.state = 239;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 47 || _la === 48) {
                    {
                    {
                    this.state = 236;
                    this.annotation();
                    }
                    }
                    this.state = 241;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__93:
                this.enterOuterAlt(localContext, 19);
                {
                this.state = 242;
                this.onlyOneDeclaration();
                this.state = 246;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 47 || _la === 48) {
                    {
                    {
                    this.state = 243;
                    this.annotation();
                    }
                    }
                    this.state = 248;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public libraryDefinition(): LibraryDefinitionContext {
        let localContext = new LibraryDefinitionContext(this.context, this.state);
        this.enterRule(localContext, 6, PplParser.RULE_libraryDefinition);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 251;
            this.match(PplParser.T__5);
            this.state = 252;
            this.qualifiedIdentifier();
            this.state = 255;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 7) {
                {
                this.state = 253;
                this.match(PplParser.T__6);
                this.state = 254;
                this.versionSpecifier();
                }
            }

            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public codesystemDefinition(): CodesystemDefinitionContext {
        let localContext = new CodesystemDefinitionContext(this.context, this.state);
        this.enterRule(localContext, 8, PplParser.RULE_codesystemDefinition);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 257;
            this.match(PplParser.T__7);
            this.state = 258;
            this.identifier();
            this.state = 259;
            this.match(PplParser.T__8);
            this.state = 260;
            this.codesystemId();
            this.state = 263;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 7) {
                {
                this.state = 261;
                this.match(PplParser.T__6);
                this.state = 262;
                this.versionSpecifier();
                }
            }

            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public valuesetDefinition(): ValuesetDefinitionContext {
        let localContext = new ValuesetDefinitionContext(this.context, this.state);
        this.enterRule(localContext, 10, PplParser.RULE_valuesetDefinition);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 265;
            this.match(PplParser.T__9);
            this.state = 266;
            this.identifier();
            this.state = 267;
            this.match(PplParser.T__8);
            this.state = 268;
            this.valuesetId();
            this.state = 271;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 7) {
                {
                this.state = 269;
                this.match(PplParser.T__6);
                this.state = 270;
                this.versionSpecifier();
                }
            }

            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public codesystemId(): CodesystemIdContext {
        let localContext = new CodesystemIdContext(this.context, this.state);
        this.enterRule(localContext, 12, PplParser.RULE_codesystemId);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 273;
            this.match(PplParser.STRING);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public valuesetId(): ValuesetIdContext {
        let localContext = new ValuesetIdContext(this.context, this.state);
        this.enterRule(localContext, 14, PplParser.RULE_valuesetId);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 275;
            this.match(PplParser.STRING);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public versionSpecifier(): VersionSpecifierContext {
        let localContext = new VersionSpecifierContext(this.context, this.state);
        this.enterRule(localContext, 16, PplParser.RULE_versionSpecifier);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 277;
            this.match(PplParser.STRING);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public codeId(): CodeIdContext {
        let localContext = new CodeIdContext(this.context, this.state);
        this.enterRule(localContext, 18, PplParser.RULE_codeId);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 279;
            this.match(PplParser.STRING);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public expressionDefinition(): ExpressionDefinitionContext {
        let localContext = new ExpressionDefinitionContext(this.context, this.state);
        this.enterRule(localContext, 20, PplParser.RULE_expressionDefinition);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 281;
            this.match(PplParser.T__10);
            this.state = 282;
            this.identifier();
            this.state = 283;
            this.match(PplParser.T__8);
            this.state = 284;
            this.expression(0);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }

    public expression(): ExpressionContext;
    public expression(_p: number): ExpressionContext;
    public expression(_p?: number): ExpressionContext {
        if (_p === undefined) {
            _p = 0;
        }

        let parentContext = this.context;
        let parentState = this.state;
        let localContext = new ExpressionContext(this.context, parentState);
        let previousContext = localContext;
        let _startState = 22;
        this.enterRecursionRule(localContext, 22, PplParser.RULE_expression, _p);
        let _la: number;
        try {
            let alternative: number;
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 291;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__20:
            case PplParser.T__22:
            case PplParser.T__44:
            case PplParser.T__45:
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
            case PplParser.NUMBER:
                {
                localContext = new TermExpressionContext(localContext);
                this.context = localContext;
                previousContext = localContext;

                this.state = 287;
                this.expressionTerm(0);
                }
                break;
            case PplParser.T__11:
                {
                localContext = new NotExpressionContext(localContext);
                this.context = localContext;
                previousContext = localContext;
                this.state = 288;
                this.match(PplParser.T__11);
                this.state = 289;
                this.expression(6);
                }
                break;
            case PplParser.T__114:
                {
                localContext = new UndecidedExpressionContext(localContext);
                this.context = localContext;
                previousContext = localContext;
                this.state = 290;
                this.undecidedReference();
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
            this.context!.stop = this.tokenStream.LT(-1);
            this.state = 307;
            this.errorHandler.sync(this);
            alternative = this.interpreter.adaptivePredict(this.tokenStream, 19, this.context);
            while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                if (alternative === 1) {
                    if (this.parseListeners != null) {
                        this.triggerExitRuleEvent();
                    }
                    previousContext = localContext;
                    {
                    this.state = 305;
                    this.errorHandler.sync(this);
                    switch (this.interpreter.adaptivePredict(this.tokenStream, 18, this.context) ) {
                    case 1:
                        {
                        localContext = new InequalityExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 293;
                        if (!(this.precpred(this.context, 5))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 5)");
                        }
                        this.state = 294;
                        _la = this.tokenStream.LA(1);
                        if(!((((_la) & ~0x1F) === 0 && ((1 << _la) & 122880) !== 0))) {
                        this.errorHandler.recoverInline(this);
                        }
                        else {
                            this.errorHandler.reportMatch(this);
                            this.consume();
                        }
                        this.state = 295;
                        this.expression(6);
                        }
                        break;
                    case 2:
                        {
                        localContext = new MembershipExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 296;
                        if (!(this.precpred(this.context, 4))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 4)");
                        }
                        this.state = 297;
                        this.match(PplParser.T__16);
                        this.state = 298;
                        this.expression(5);
                        }
                        break;
                    case 3:
                        {
                        localContext = new AndExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 299;
                        if (!(this.precpred(this.context, 3))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 3)");
                        }
                        this.state = 300;
                        this.match(PplParser.T__17);
                        this.state = 301;
                        this.expression(4);
                        }
                        break;
                    case 4:
                        {
                        localContext = new OrExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 302;
                        if (!(this.precpred(this.context, 2))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 2)");
                        }
                        this.state = 303;
                        this.match(PplParser.T__18);
                        this.state = 304;
                        this.expression(3);
                        }
                        break;
                    }
                    }
                }
                this.state = 309;
                this.errorHandler.sync(this);
                alternative = this.interpreter.adaptivePredict(this.tokenStream, 19, this.context);
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.unrollRecursionContexts(parentContext);
        }
        return localContext;
    }

    public expressionTerm(): ExpressionTermContext;
    public expressionTerm(_p: number): ExpressionTermContext;
    public expressionTerm(_p?: number): ExpressionTermContext {
        if (_p === undefined) {
            _p = 0;
        }

        let parentContext = this.context;
        let parentState = this.state;
        let localContext = new ExpressionTermContext(this.context, parentState);
        let previousContext = localContext;
        let _startState = 24;
        this.enterRecursionRule(localContext, 24, PplParser.RULE_expressionTerm, _p);
        try {
            let alternative: number;
            this.enterOuterAlt(localContext, 1);
            {
            {
            localContext = new TermExpressionTermContext(localContext);
            this.context = localContext;
            previousContext = localContext;

            this.state = 311;
            this.term();
            }
            this.context!.stop = this.tokenStream.LT(-1);
            this.state = 318;
            this.errorHandler.sync(this);
            alternative = this.interpreter.adaptivePredict(this.tokenStream, 20, this.context);
            while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                if (alternative === 1) {
                    if (this.parseListeners != null) {
                        this.triggerExitRuleEvent();
                    }
                    previousContext = localContext;
                    {
                    {
                    localContext = new InvocationExpressionTermContext(new ExpressionTermContext(parentContext, parentState));
                    this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expressionTerm);
                    this.state = 313;
                    if (!(this.precpred(this.context, 1))) {
                        throw this.createFailedPredicateException("this.precpred(this.context, 1)");
                    }
                    this.state = 314;
                    this.match(PplParser.T__19);
                    this.state = 315;
                    this.qualifiedInvocation();
                    }
                    }
                }
                this.state = 320;
                this.errorHandler.sync(this);
                alternative = this.interpreter.adaptivePredict(this.tokenStream, 20, this.context);
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.unrollRecursionContexts(parentContext);
        }
        return localContext;
    }
    public term(): TermContext {
        let localContext = new TermContext(this.context, this.state);
        this.enterRule(localContext, 26, PplParser.RULE_term);
        try {
            this.state = 328;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
                localContext = new InvocationTermContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 321;
                this.invocation();
                }
                break;
            case PplParser.T__44:
            case PplParser.T__45:
            case PplParser.NUMBER:
                localContext = new LiteralTermContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 322;
                this.literal();
                }
                break;
            case PplParser.T__22:
                localContext = new IntervalSelectorTermContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 323;
                this.intervalSelector();
                }
                break;
            case PplParser.T__20:
                localContext = new ParenthesizedTermContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 324;
                this.match(PplParser.T__20);
                this.state = 325;
                this.expression(0);
                this.state = 326;
                this.match(PplParser.T__21);
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public intervalSelector(): IntervalSelectorContext {
        let localContext = new IntervalSelectorContext(this.context, this.state);
        this.enterRule(localContext, 28, PplParser.RULE_intervalSelector);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 330;
            this.match(PplParser.T__22);
            this.state = 331;
            _la = this.tokenStream.LA(1);
            if(!(_la === 21 || _la === 24)) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            this.state = 332;
            this.expression(0);
            this.state = 333;
            this.match(PplParser.T__24);
            this.state = 334;
            this.expression(0);
            this.state = 335;
            _la = this.tokenStream.LA(1);
            if(!(_la === 22 || _la === 26)) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public quantity(): QuantityContext {
        let localContext = new QuantityContext(this.context, this.state);
        this.enterRule(localContext, 30, PplParser.RULE_quantity);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 337;
            this.match(PplParser.NUMBER);
            this.state = 339;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 22, this.context) ) {
            case 1:
                {
                this.state = 338;
                this.unit();
                }
                break;
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public unit(): UnitContext {
        let localContext = new UnitContext(this.context, this.state);
        this.enterRule(localContext, 32, PplParser.RULE_unit);
        try {
            this.state = 344;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__26:
            case PplParser.T__27:
            case PplParser.T__28:
            case PplParser.T__29:
            case PplParser.T__30:
            case PplParser.T__31:
            case PplParser.T__32:
            case PplParser.T__33:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 341;
                this.dateTimePrecision();
                }
                break;
            case PplParser.T__34:
            case PplParser.T__35:
            case PplParser.T__36:
            case PplParser.T__37:
            case PplParser.T__38:
            case PplParser.T__39:
            case PplParser.T__40:
            case PplParser.T__41:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 342;
                this.pluralDateTimePrecision();
                }
                break;
            case PplParser.STRING:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 343;
                this.match(PplParser.STRING);
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public dateTimePrecision(): DateTimePrecisionContext {
        let localContext = new DateTimePrecisionContext(this.context, this.state);
        this.enterRule(localContext, 34, PplParser.RULE_dateTimePrecision);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 346;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 27)) & ~0x1F) === 0 && ((1 << (_la - 27)) & 255) !== 0))) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public pluralDateTimePrecision(): PluralDateTimePrecisionContext {
        let localContext = new PluralDateTimePrecisionContext(this.context, this.state);
        this.enterRule(localContext, 36, PplParser.RULE_pluralDateTimePrecision);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 348;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 35)) & ~0x1F) === 0 && ((1 << (_la - 35)) & 255) !== 0))) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public qualifiedInvocation(): QualifiedInvocationContext {
        let localContext = new QualifiedInvocationContext(this.context, this.state);
        this.enterRule(localContext, 38, PplParser.RULE_qualifiedInvocation);
        try {
            localContext = new QualifiedMemberInvocationContext(localContext);
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 353;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
                {
                this.state = 350;
                this.referentialIdentifier();
                }
                break;
            case PplParser.T__42:
                {
                this.state = 351;
                this.match(PplParser.T__42);
                }
                break;
            case PplParser.T__43:
                {
                this.state = 352;
                this.match(PplParser.T__43);
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public invocation(): InvocationContext {
        let localContext = new InvocationContext(this.context, this.state);
        this.enterRule(localContext, 40, PplParser.RULE_invocation);
        try {
            localContext = new MemberInvocationContext(localContext);
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 355;
            this.referentialIdentifier();
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public literal(): LiteralContext {
        let localContext = new LiteralContext(this.context, this.state);
        this.enterRule(localContext, 42, PplParser.RULE_literal);
        let _la: number;
        try {
            this.state = 359;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__44:
            case PplParser.T__45:
                localContext = new BooleanLiteralContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 357;
                _la = this.tokenStream.LA(1);
                if(!(_la === 45 || _la === 46)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                break;
            case PplParser.NUMBER:
                localContext = new QuantityLiteralContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 358;
                this.quantity();
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public qualifiedIdentifier(): QualifiedIdentifierContext {
        let localContext = new QualifiedIdentifierContext(this.context, this.state);
        this.enterRule(localContext, 44, PplParser.RULE_qualifiedIdentifier);
        try {
            let alternative: number;
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 366;
            this.errorHandler.sync(this);
            alternative = this.interpreter.adaptivePredict(this.tokenStream, 26, this.context);
            while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                if (alternative === 1) {
                    {
                    {
                    this.state = 361;
                    this.qualifier();
                    this.state = 362;
                    this.match(PplParser.T__19);
                    }
                    }
                }
                this.state = 368;
                this.errorHandler.sync(this);
                alternative = this.interpreter.adaptivePredict(this.tokenStream, 26, this.context);
            }
            this.state = 369;
            this.identifier();
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public qualifier(): QualifierContext {
        let localContext = new QualifierContext(this.context, this.state);
        this.enterRule(localContext, 46, PplParser.RULE_qualifier);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 371;
            this.identifier();
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public referentialIdentifier(): ReferentialIdentifierContext {
        let localContext = new ReferentialIdentifierContext(this.context, this.state);
        this.enterRule(localContext, 48, PplParser.RULE_referentialIdentifier);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 373;
            this.identifier();
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public identifier(): IdentifierContext {
        let localContext = new IdentifierContext(this.context, this.state);
        this.enterRule(localContext, 50, PplParser.RULE_identifier);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 375;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 250)) & ~0x1F) === 0 && ((1 << (_la - 250)) & 7) !== 0))) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public annotation(): AnnotationContext {
        let localContext = new AnnotationContext(this.context, this.state);
        this.enterRule(localContext, 52, PplParser.RULE_annotation);
        try {
            this.state = 379;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__46:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 377;
                this.citesClause();
                }
                break;
            case PplParser.T__47:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 378;
                this.rationaleClause();
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public citesClause(): CitesClauseContext {
        let localContext = new CitesClauseContext(this.context, this.state);
        this.enterRule(localContext, 54, PplParser.RULE_citesClause);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 381;
            this.match(PplParser.T__46);
            this.state = 382;
            this.identifier();
            this.state = 387;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 25) {
                {
                {
                this.state = 383;
                this.match(PplParser.T__24);
                this.state = 384;
                this.identifier();
                }
                }
                this.state = 389;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public rationaleClause(): RationaleClauseContext {
        let localContext = new RationaleClauseContext(this.context, this.state);
        this.enterRule(localContext, 56, PplParser.RULE_rationaleClause);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 390;
            this.match(PplParser.T__47);
            this.state = 391;
            this.match(PplParser.STRING);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public expansionDeclaration(): ExpansionDeclarationContext {
        let localContext = new ExpansionDeclarationContext(this.context, this.state);
        this.enterRule(localContext, 58, PplParser.RULE_expansionDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 393;
            this.match(PplParser.T__48);
            this.state = 394;
            this.identifier();
            this.state = 395;
            this.match(PplParser.T__49);
            this.state = 396;
            this.identifier();
            this.state = 401;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 25) {
                {
                {
                this.state = 397;
                this.match(PplParser.T__24);
                this.state = 398;
                this.identifier();
                }
                }
                this.state = 403;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 404;
            this.match(PplParser.T__50);
            this.state = 418;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__51:
                {
                this.state = 405;
                this.match(PplParser.T__51);
                }
                break;
            case PplParser.T__3:
                {
                this.state = 406;
                this.match(PplParser.T__3);
                this.state = 415;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 253) {
                    {
                    this.state = 407;
                    this.expansionCode();
                    this.state = 412;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                    while (_la === 25) {
                        {
                        {
                        this.state = 408;
                        this.match(PplParser.T__24);
                        this.state = 409;
                        this.expansionCode();
                        }
                        }
                        this.state = 414;
                        this.errorHandler.sync(this);
                        _la = this.tokenStream.LA(1);
                    }
                    }
                }

                this.state = 417;
                this.match(PplParser.T__4);
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public expansionCode(): ExpansionCodeContext {
        let localContext = new ExpansionCodeContext(this.context, this.state);
        this.enterRule(localContext, 60, PplParser.RULE_expansionCode);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 420;
            this.codeId();
            this.state = 421;
            this.match(PplParser.T__52);
            this.state = 422;
            this.identifier();
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public coversDeclaration(): CoversDeclarationContext {
        let localContext = new CoversDeclarationContext(this.context, this.state);
        this.enterRule(localContext, 62, PplParser.RULE_coversDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 424;
            this.match(PplParser.T__49);
            this.state = 425;
            this.match(PplParser.STRING);
            this.state = 426;
            this.match(PplParser.T__53);
            this.state = 427;
            this.match(PplParser.NUMBER);
            this.state = 428;
            this.match(PplParser.T__54);
            this.state = 429;
            this.match(PplParser.NUMBER);
            this.state = 433;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 12) {
                {
                {
                this.state = 430;
                this.notARule();
                }
                }
                this.state = 435;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public notARule(): NotARuleContext {
        let localContext = new NotARuleContext(this.context, this.state);
        this.enterRule(localContext, 64, PplParser.RULE_notARule);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 436;
            this.match(PplParser.T__11);
            this.state = 437;
            this.match(PplParser.T__55);
            this.state = 438;
            this.match(PplParser.T__56);
            this.state = 439;
            this.match(PplParser.T__53);
            this.state = 440;
            this.match(PplParser.NUMBER);
            this.state = 441;
            this.match(PplParser.T__54);
            this.state = 442;
            this.match(PplParser.NUMBER);
            this.state = 443;
            this.match(PplParser.STRING);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public citationDeclaration(): CitationDeclarationContext {
        let localContext = new CitationDeclarationContext(this.context, this.state);
        this.enterRule(localContext, 66, PplParser.RULE_citationDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 445;
            this.match(PplParser.T__57);
            this.state = 446;
            this.identifier();
            this.state = 447;
            this.citationClause();
            this.state = 452;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 47)) & ~0x1F) === 0 && ((1 << (_la - 47)) & 28803) !== 0)) {
                {
                this.state = 450;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__53:
                case PplParser.T__58:
                case PplParser.T__59:
                case PplParser.T__60:
                    {
                    this.state = 448;
                    this.citationClause();
                    }
                    break;
                case PplParser.T__46:
                case PplParser.T__47:
                    {
                    this.state = 449;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 454;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public citationClause(): CitationClauseContext {
        let localContext = new CitationClauseContext(this.context, this.state);
        this.enterRule(localContext, 68, PplParser.RULE_citationClause);
        try {
            this.state = 467;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__58:
                localContext = new CitationFileContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 455;
                this.match(PplParser.T__58);
                this.state = 456;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__59:
                localContext = new CitationSha256Context(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 457;
                this.match(PplParser.T__59);
                this.state = 458;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__53:
                localContext = new CitationLinesContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 459;
                this.match(PplParser.T__53);
                this.state = 460;
                this.match(PplParser.NUMBER);
                this.state = 461;
                this.match(PplParser.T__54);
                this.state = 462;
                this.match(PplParser.NUMBER);
                }
                break;
            case PplParser.T__60:
                localContext = new CitationQuoteContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 463;
                this.match(PplParser.T__60);
                this.state = 464;
                this.match(PplParser.T__61);
                this.state = 465;
                this.match(PplParser.NUMBER);
                this.state = 466;
                this.match(PplParser.STRING);
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public periodDeclaration(): PeriodDeclarationContext {
        let localContext = new PeriodDeclarationContext(this.context, this.state);
        this.enterRule(localContext, 70, PplParser.RULE_periodDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 469;
            this.match(PplParser.T__62);
            this.state = 470;
            this.identifier();
            this.state = 475;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 47)) & ~0x1F) === 0 && ((1 << (_la - 47)) & 319946755) !== 0)) {
                {
                this.state = 473;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__63:
                case PplParser.T__66:
                case PplParser.T__70:
                case PplParser.T__71:
                case PplParser.T__74:
                    {
                    this.state = 471;
                    this.periodClause();
                    }
                    break;
                case PplParser.T__46:
                case PplParser.T__47:
                    {
                    this.state = 472;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 477;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public periodClause(): PeriodClauseContext {
        let localContext = new PeriodClauseContext(this.context, this.state);
        this.enterRule(localContext, 72, PplParser.RULE_periodClause);
        let _la: number;
        try {
            this.state = 502;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__63:
                localContext = new PeriodOneForEachContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 478;
                this.match(PplParser.T__63);
                this.state = 479;
                this.match(PplParser.T__64);
                this.state = 480;
                this.match(PplParser.T__65);
                this.state = 481;
                this.identifier();
                }
                break;
            case PplParser.T__66:
                localContext = new PeriodStartsContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 482;
                this.match(PplParser.T__66);
                this.state = 490;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__67:
                    {
                    this.state = 483;
                    this.match(PplParser.T__67);
                    }
                    break;
                case PplParser.NUMBER:
                    {
                    this.state = 484;
                    this.quantity();
                    this.state = 485;
                    _la = this.tokenStream.LA(1);
                    if(!(_la === 69 || _la === 70)) {
                    this.errorHandler.recoverInline(this);
                    }
                    else {
                        this.errorHandler.reportMatch(this);
                        this.consume();
                    }
                    }
                    break;
                case PplParser.IDENTIFIER:
                case PplParser.DELIMITEDIDENTIFIER:
                case PplParser.QUOTEDIDENTIFIER:
                    {
                    this.state = 487;
                    this.identifier();
                    this.state = 488;
                    this.match(PplParser.T__68);
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                this.state = 492;
                this.identifier();
                }
                break;
            case PplParser.T__70:
                localContext = new PeriodEndsContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 493;
                this.match(PplParser.T__70);
                this.state = 494;
                this.match(PplParser.T__67);
                this.state = 495;
                this.identifier();
                }
                break;
            case PplParser.T__71:
                localContext = new PeriodLastsContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 496;
                this.match(PplParser.T__71);
                this.state = 497;
                this.match(PplParser.T__72);
                this.state = 498;
                this.match(PplParser.T__73);
                this.state = 499;
                this.quantity();
                }
                break;
            case PplParser.T__74:
                localContext = new PeriodCheckVisitsContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 500;
                this.match(PplParser.T__74);
                this.state = 501;
                this.match(PplParser.T__75);
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public evidenceDeclaration(): EvidenceDeclarationContext {
        let localContext = new EvidenceDeclarationContext(this.context, this.state);
        this.enterRule(localContext, 74, PplParser.RULE_evidenceDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 504;
            this.match(PplParser.T__76);
            this.state = 505;
            this.identifier();
            this.state = 508;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 9) {
                {
                this.state = 506;
                this.match(PplParser.T__8);
                this.state = 507;
                this.undecidedReference();
                }
            }

            this.state = 514;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 12 || ((((_la - 47)) & ~0x1F) === 0 && ((1 << (_la - 47)) & 2147483651) !== 0) || ((((_la - 80)) & ~0x1F) === 0 && ((1 << (_la - 80)) & 296703) !== 0)) {
                {
                this.state = 512;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__11:
                case PplParser.T__77:
                case PplParser.T__79:
                case PplParser.T__80:
                case PplParser.T__81:
                case PplParser.T__82:
                case PplParser.T__83:
                case PplParser.T__84:
                case PplParser.T__85:
                case PplParser.T__86:
                case PplParser.T__88:
                case PplParser.T__89:
                case PplParser.T__94:
                case PplParser.T__97:
                    {
                    this.state = 510;
                    this.evidenceClause();
                    }
                    break;
                case PplParser.T__46:
                case PplParser.T__47:
                    {
                    this.state = 511;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 516;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public evidenceClause(): EvidenceClauseContext {
        let localContext = new EvidenceClauseContext(this.context, this.state);
        this.enterRule(localContext, 76, PplParser.RULE_evidenceClause);
        try {
            this.state = 524;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__11:
            case PplParser.T__80:
            case PplParser.T__81:
            case PplParser.T__82:
            case PplParser.T__83:
            case PplParser.T__84:
            case PplParser.T__85:
            case PplParser.T__86:
            case PplParser.T__88:
            case PplParser.T__89:
            case PplParser.T__94:
            case PplParser.T__97:
                localContext = new EvidenceSelectionContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 517;
                this.selectionClause();
                }
                break;
            case PplParser.T__77:
                localContext = new EvidenceEstablishedContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 518;
                this.match(PplParser.T__77);
                this.state = 519;
                this.match(PplParser.T__78);
                this.state = 520;
                this.criterion();
                }
                break;
            case PplParser.T__79:
                localContext = new EvidenceRefutedContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 521;
                this.match(PplParser.T__79);
                this.state = 522;
                this.match(PplParser.T__78);
                this.state = 523;
                this.criterion();
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public selectionClause(): SelectionClauseContext {
        let localContext = new SelectionClauseContext(this.context, this.state);
        this.enterRule(localContext, 78, PplParser.RULE_selectionClause);
        let _la: number;
        try {
            this.state = 616;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__80:
                localContext = new SelectPolicyContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 526;
                this.match(PplParser.T__80);
                this.state = 527;
                this.match(PplParser.STRING);
                this.state = 528;
                this.match(PplParser.T__6);
                this.state = 529;
                this.versionSpecifier();
                }
                break;
            case PplParser.T__81:
                localContext = new SelectRecordsContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 530;
                this.match(PplParser.T__81);
                this.state = 531;
                this.match(PplParser.STRING);
                this.state = 532;
                this.match(PplParser.T__6);
                this.state = 533;
                this.versionSpecifier();
                }
                break;
            case PplParser.T__82:
                localContext = new SelectSourcesContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 534;
                this.match(PplParser.T__82);
                this.state = 535;
                this.match(PplParser.STRING);
                this.state = 540;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 25) {
                    {
                    {
                    this.state = 536;
                    this.match(PplParser.T__24);
                    this.state = 537;
                    this.match(PplParser.STRING);
                    }
                    }
                    this.state = 542;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__83:
                localContext = new SelectConceptContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 543;
                this.match(PplParser.T__83);
                this.state = 544;
                this.match(PplParser.T__16);
                this.state = 545;
                this.identifier();
                }
                break;
            case PplParser.T__84:
                localContext = new SelectCorrectionsContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 546;
                this.match(PplParser.T__84);
                this.state = 547;
                this.match(PplParser.STRING);
                this.state = 548;
                this.match(PplParser.T__6);
                this.state = 549;
                this.versionSpecifier();
                }
                break;
            case PplParser.T__85:
                localContext = new SelectAdmitContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 550;
                this.match(PplParser.T__85);
                this.state = 551;
                this.admitRule();
                this.state = 556;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 25) {
                    {
                    {
                    this.state = 552;
                    this.match(PplParser.T__24);
                    this.state = 553;
                    this.admitRule();
                    }
                    }
                    this.state = 558;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__86:
                localContext = new SelectCurrentContext(localContext);
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 559;
                this.match(PplParser.T__86);
                this.state = 560;
                this.match(PplParser.T__87);
                this.state = 561;
                this.quantity();
                }
                break;
            case PplParser.T__88:
                localContext = new SelectCountsFromContext(localContext);
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 562;
                this.match(PplParser.T__88);
                this.state = 563;
                this.match(PplParser.T__52);
                this.state = 564;
                this.quantity();
                this.state = 565;
                this.match(PplParser.T__69);
                this.state = 566;
                this.identifier();
                this.state = 568;
                this.errorHandler.sync(this);
                switch (this.interpreter.adaptivePredict(this.tokenStream, 47, this.context) ) {
                case 1:
                    {
                    this.state = 567;
                    this.countsWhenMissing();
                    }
                    break;
                }
                }
                break;
            case PplParser.T__11:
                localContext = new SelectNotWithinContext(localContext);
                this.enterOuterAlt(localContext, 9);
                {
                this.state = 570;
                this.match(PplParser.T__11);
                this.state = 571;
                this.match(PplParser.T__87);
                this.state = 572;
                this.quantity();
                this.state = 573;
                this.match(PplParser.T__69);
                this.state = 574;
                this.identifier();
                this.state = 576;
                this.errorHandler.sync(this);
                switch (this.interpreter.adaptivePredict(this.tokenStream, 48, this.context) ) {
                case 1:
                    {
                    this.state = 575;
                    this.countsWhenMissing();
                    }
                    break;
                }
                }
                break;
            case PplParser.T__89:
                localContext = new SelectUseContext(localContext);
                this.enterOuterAlt(localContext, 10);
                {
                this.state = 578;
                this.match(PplParser.T__89);
                this.state = 579;
                _la = this.tokenStream.LA(1);
                if(!(((((_la - 91)) & ~0x1F) === 0 && ((1 << (_la - 91)) & 7) !== 0))) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 590;
                this.errorHandler.sync(this);
                switch (this.interpreter.adaptivePredict(this.tokenStream, 50, this.context) ) {
                case 1:
                    {
                    this.state = 580;
                    this.match(PplParser.T__93);
                    this.state = 581;
                    this.match(PplParser.T__78);
                    this.state = 582;
                    this.usePair();
                    this.state = 587;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                    while (_la === 25) {
                        {
                        {
                        this.state = 583;
                        this.match(PplParser.T__24);
                        this.state = 584;
                        this.usePair();
                        }
                        }
                        this.state = 589;
                        this.errorHandler.sync(this);
                        _la = this.tokenStream.LA(1);
                    }
                    }
                    break;
                }
                }
                break;
            case PplParser.T__94:
                localContext = new SelectAskContext(localContext);
                this.enterOuterAlt(localContext, 11);
                {
                this.state = 592;
                this.match(PplParser.T__94);
                this.state = 593;
                this.match(PplParser.T__95);
                this.state = 594;
                this.match(PplParser.STRING);
                this.state = 595;
                this.match(PplParser.T__96);
                this.state = 596;
                this.match(PplParser.STRING);
                this.state = 601;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 25) {
                    {
                    {
                    this.state = 597;
                    this.match(PplParser.T__24);
                    this.state = 598;
                    this.match(PplParser.STRING);
                    }
                    }
                    this.state = 603;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 605;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 110) {
                    {
                    this.state = 604;
                    this.settlesClause();
                    }
                }

                }
                break;
            case PplParser.T__97:
                localContext = new SelectDuringContext(localContext);
                this.enterOuterAlt(localContext, 12);
                {
                this.state = 607;
                this.match(PplParser.T__97);
                this.state = 608;
                _la = this.tokenStream.LA(1);
                if(!(_la === 87 || _la === 99)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 609;
                this.identifier();
                this.state = 614;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 100) {
                    {
                    this.state = 610;
                    this.match(PplParser.T__99);
                    this.state = 611;
                    this.quantity();
                    this.state = 612;
                    this.match(PplParser.T__69);
                    }
                }

                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public countsWhenMissing(): CountsWhenMissingContext {
        let localContext = new CountsWhenMissingContext(this.context, this.state);
        this.enterRule(localContext, 80, PplParser.RULE_countsWhenMissing);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 618;
            this.match(PplParser.T__88);
            this.state = 619;
            this.match(PplParser.T__78);
            this.state = 620;
            this.match(PplParser.T__100);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public usePair(): UsePairContext {
        let localContext = new UsePairContext(this.context, this.state);
        this.enterRule(localContext, 82, PplParser.RULE_usePair);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 622;
            this.useClass();
            this.state = 623;
            this.match(PplParser.T__101);
            this.state = 624;
            this.useClass();
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public useClass(): UseClassContext {
        let localContext = new UseClassContext(this.context, this.state);
        this.enterRule(localContext, 84, PplParser.RULE_useClass);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 626;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 78)) & ~0x1F) === 0 && ((1 << (_la - 78)) & 33554437) !== 0))) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public admitRule(): AdmitRuleContext {
        let localContext = new AdmitRuleContext(this.context, this.state);
        this.enterRule(localContext, 86, PplParser.RULE_admitRule);
        let _la: number;
        try {
            let alternative: number;
            this.state = 644;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__103:
                localContext = new AdmitEpisodeContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 628;
                this.match(PplParser.T__103);
                this.state = 629;
                _la = this.tokenStream.LA(1);
                if(!(((((_la - 99)) & ~0x1F) === 0 && ((1 << (_la - 99)) & 193) !== 0))) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                break;
            case PplParser.T__106:
                localContext = new AdmitEncounterContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 630;
                this.match(PplParser.T__106);
                this.state = 631;
                _la = this.tokenStream.LA(1);
                if(!(_la === 105 || _la === 106)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                break;
            case PplParser.T__107:
                localContext = new AdmitKindContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 632;
                this.match(PplParser.T__107);
                this.state = 642;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__51:
                    {
                    this.state = 633;
                    this.match(PplParser.T__51);
                    }
                    break;
                case PplParser.STRING:
                    {
                    this.state = 634;
                    this.match(PplParser.STRING);
                    this.state = 639;
                    this.errorHandler.sync(this);
                    alternative = this.interpreter.adaptivePredict(this.tokenStream, 55, this.context);
                    while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                        if (alternative === 1) {
                            {
                            {
                            this.state = 635;
                            this.match(PplParser.T__24);
                            this.state = 636;
                            this.match(PplParser.STRING);
                            }
                            }
                        }
                        this.state = 641;
                        this.errorHandler.sync(this);
                        alternative = this.interpreter.adaptivePredict(this.tokenStream, 55, this.context);
                    }
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public criterion(): CriterionContext {
        let localContext = new CriterionContext(this.context, this.state);
        this.enterRule(localContext, 88, PplParser.RULE_criterion);
        try {
            this.state = 651;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 646;
                this.identifier();
                this.state = 647;
                this.match(PplParser.T__108);
                this.state = 648;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__114:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 650;
                this.undecidedReference();
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public settlesClause(): SettlesClauseContext {
        let localContext = new SettlesClauseContext(this.context, this.state);
        this.enterRule(localContext, 90, PplParser.RULE_settlesClause);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 653;
            this.match(PplParser.T__109);
            this.state = 654;
            this.settledCause();
            this.state = 659;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 25) {
                {
                {
                this.state = 655;
                this.match(PplParser.T__24);
                this.state = 656;
                this.settledCause();
                }
                }
                this.state = 661;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public settledCause(): SettledCauseContext {
        let localContext = new SettledCauseContext(this.context, this.state);
        this.enterRule(localContext, 92, PplParser.RULE_settledCause);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 662;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 101)) & ~0x1F) === 0 && ((1 << (_la - 101)) & 7173) !== 0))) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public applicabilityDeclaration(): ApplicabilityDeclarationContext {
        let localContext = new ApplicabilityDeclarationContext(this.context, this.state);
        this.enterRule(localContext, 94, PplParser.RULE_applicabilityDeclaration);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 664;
            this.match(PplParser.T__113);
            this.state = 665;
            this.identifier();
            this.state = 666;
            this.match(PplParser.T__8);
            this.state = 667;
            this.expression(0);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public undecidedDeclaration(): UndecidedDeclarationContext {
        let localContext = new UndecidedDeclarationContext(this.context, this.state);
        this.enterRule(localContext, 96, PplParser.RULE_undecidedDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 669;
            this.match(PplParser.T__114);
            this.state = 670;
            this.identifier();
            this.state = 671;
            this.match(PplParser.T__8);
            this.state = 672;
            this.undecidedType();
            this.state = 676;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                this.state = 676;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__115:
                    {
                    this.state = 673;
                    this.match(PplParser.T__115);
                    this.state = 674;
                    this.match(PplParser.STRING);
                    }
                    break;
                case PplParser.T__46:
                case PplParser.T__47:
                    {
                    this.state = 675;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 678;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            } while (_la === 47 || _la === 48 || _la === 116);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public undecidedType(): UndecidedTypeContext {
        let localContext = new UndecidedTypeContext(this.context, this.state);
        this.enterRule(localContext, 98, PplParser.RULE_undecidedType);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 680;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 117)) & ~0x1F) === 0 && ((1 << (_la - 117)) & 31) !== 0))) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public undecidedReference(): UndecidedReferenceContext {
        let localContext = new UndecidedReferenceContext(this.context, this.state);
        this.enterRule(localContext, 100, PplParser.RULE_undecidedReference);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 682;
            this.match(PplParser.T__114);
            this.state = 683;
            this.identifier();
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public findingDeclaration(): FindingDeclarationContext {
        let localContext = new FindingDeclarationContext(this.context, this.state);
        this.enterRule(localContext, 102, PplParser.RULE_findingDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 685;
            this.match(PplParser.T__121);
            this.state = 686;
            this.identifier();
            this.state = 687;
            this.match(PplParser.T__8);
            this.state = 688;
            this.expression(0);
            this.state = 691;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                this.state = 691;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__122:
                case PplParser.T__123:
                case PplParser.T__124:
                    {
                    this.state = 689;
                    this.findingClause();
                    }
                    break;
                case PplParser.T__46:
                case PplParser.T__47:
                    {
                    this.state = 690;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 693;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            } while (_la === 47 || _la === 48 || ((((_la - 123)) & ~0x1F) === 0 && ((1 << (_la - 123)) & 7) !== 0));
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public findingClause(): FindingClauseContext {
        let localContext = new FindingClauseContext(this.context, this.state);
        this.enterRule(localContext, 104, PplParser.RULE_findingClause);
        try {
            this.state = 701;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__122:
                localContext = new FindingLabelContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 695;
                this.match(PplParser.T__122);
                this.state = 696;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__123:
                localContext = new FindingHeadingContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 697;
                this.match(PplParser.T__123);
                this.state = 698;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__124:
                localContext = new FindingUrgencyContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 699;
                this.match(PplParser.T__124);
                this.state = 700;
                this.undecidedReference();
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public recommendationDeclaration(): RecommendationDeclarationContext {
        let localContext = new RecommendationDeclarationContext(this.context, this.state);
        this.enterRule(localContext, 106, PplParser.RULE_recommendationDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 703;
            this.match(PplParser.T__125);
            this.state = 704;
            this.identifier();
            this.state = 707;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                this.state = 707;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__126:
                case PplParser.T__128:
                case PplParser.T__130:
                case PplParser.T__131:
                case PplParser.T__134:
                case PplParser.T__135:
                case PplParser.T__136:
                case PplParser.T__137:
                case PplParser.T__138:
                    {
                    this.state = 705;
                    this.recommendationClause();
                    }
                    break;
                case PplParser.T__46:
                case PplParser.T__47:
                    {
                    this.state = 706;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 709;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            } while (_la === 47 || _la === 48 || ((((_la - 127)) & ~0x1F) === 0 && ((1 << (_la - 127)) & 7989) !== 0));
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public recommendationClause(): RecommendationClauseContext {
        let localContext = new RecommendationClauseContext(this.context, this.state);
        this.enterRule(localContext, 108, PplParser.RULE_recommendationClause);
        let _la: number;
        try {
            this.state = 752;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 70, this.context) ) {
            case 1:
                localContext = new RecommendationActionContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 711;
                this.match(PplParser.T__126);
                this.state = 712;
                this.match(PplParser.T__127);
                this.state = 713;
                this.match(PplParser.STRING);
                }
                break;
            case 2:
                localContext = new RecommendationDirectionContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 714;
                this.match(PplParser.T__128);
                this.state = 715;
                _la = this.tokenStream.LA(1);
                if(!(_la === 65 || _la === 130)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                break;
            case 3:
                localContext = new RecommendationStrengthContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 716;
                this.match(PplParser.T__130);
                this.state = 717;
                _la = this.tokenStream.LA(1);
                if(!(_la === 52 || _la === 253)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                break;
            case 4:
                localContext = new RecommendationIndicatedContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 718;
                this.match(PplParser.T__131);
                this.state = 719;
                this.match(PplParser.T__78);
                this.state = 720;
                this.expression(0);
                }
                break;
            case 5:
                localContext = new RecommendationByRoutesContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 721;
                this.match(PplParser.T__131);
                this.state = 722;
                this.match(PplParser.T__132);
                this.state = 723;
                this.match(PplParser.T__133);
                }
                break;
            case 6:
                localContext = new RecommendationRequiresContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 724;
                this.match(PplParser.T__134);
                this.state = 725;
                this.conditionList();
                }
                break;
            case 7:
                localContext = new RecommendationExcludedContext(localContext);
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 726;
                this.match(PplParser.T__135);
                this.state = 727;
                this.match(PplParser.T__78);
                this.state = 728;
                this.conditionList();
                }
                break;
            case 8:
                localContext = new RecommendationOverridesContext(localContext);
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 729;
                this.match(PplParser.T__136);
                this.state = 730;
                this.identifier();
                this.state = 735;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 25) {
                    {
                    {
                    this.state = 731;
                    this.match(PplParser.T__24);
                    this.state = 732;
                    this.identifier();
                    }
                    }
                    this.state = 737;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case 9:
                localContext = new RecommendationSafetyContext(localContext);
                this.enterOuterAlt(localContext, 9);
                {
                this.state = 738;
                this.match(PplParser.T__137);
                this.state = 744;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.STRING:
                    {
                    this.state = 739;
                    this.match(PplParser.STRING);
                    this.state = 740;
                    this.match(PplParser.T__6);
                    this.state = 741;
                    this.versionSpecifier();
                    }
                    break;
                case PplParser.T__114:
                    {
                    this.state = 742;
                    this.undecidedReference();
                    }
                    break;
                case PplParser.T__51:
                    {
                    this.state = 743;
                    this.match(PplParser.T__51);
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                break;
            case 10:
                localContext = new RecommendationReviewContext(localContext);
                this.enterOuterAlt(localContext, 10);
                {
                this.state = 746;
                this.match(PplParser.T__138);
                this.state = 747;
                this.match(PplParser.T__95);
                this.state = 750;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 140) {
                    {
                    this.state = 748;
                    this.match(PplParser.T__139);
                    this.state = 749;
                    this.match(PplParser.T__140);
                    }
                }

                }
                break;
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public conditionList(): ConditionListContext {
        let localContext = new ConditionListContext(this.context, this.state);
        this.enterRule(localContext, 110, PplParser.RULE_conditionList);
        let _la: number;
        try {
            this.state = 766;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 72, this.context) ) {
            case 1:
                localContext = new NoConditionsContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 754;
                this.match(PplParser.T__51);
                }
                break;
            case 2:
                localContext = new UndecidedConditionsContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 755;
                this.match(PplParser.T__114);
                this.state = 756;
                this.match(PplParser.T__141);
                this.state = 757;
                this.identifier();
                }
                break;
            case 3:
                localContext = new SomeConditionsContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 758;
                this.expression(0);
                this.state = 763;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 25) {
                    {
                    {
                    this.state = 759;
                    this.match(PplParser.T__24);
                    this.state = 760;
                    this.expression(0);
                    }
                    }
                    this.state = 765;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public rootDeclaration(): RootDeclarationContext {
        let localContext = new RootDeclarationContext(this.context, this.state);
        this.enterRule(localContext, 112, PplParser.RULE_rootDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 768;
            this.match(PplParser.T__142);
            this.state = 769;
            this.identifier();
            this.state = 770;
            this.match(PplParser.T__78);
            this.state = 771;
            this.expression(0);
            this.state = 775;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 47 || _la === 48) {
                {
                {
                this.state = 772;
                this.annotation();
                }
                }
                this.state = 777;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 778;
            this.match(PplParser.T__3);
            this.state = 782;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 144)) & ~0x1F) === 0 && ((1 << (_la - 144)) & 55) !== 0)) {
                {
                {
                this.state = 779;
                this.nodeItem();
                }
                }
                this.state = 784;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 785;
            this.match(PplParser.T__4);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public rootGroup(): RootGroupContext {
        let localContext = new RootGroupContext(this.context, this.state);
        this.enterRule(localContext, 114, PplParser.RULE_rootGroup);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 787;
            this.match(PplParser.T__143);
            this.state = 788;
            this.identifier();
            this.state = 792;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 47 || _la === 48) {
                {
                {
                this.state = 789;
                this.annotation();
                }
                }
                this.state = 794;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 795;
            this.match(PplParser.T__3);
            this.state = 800;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 143 || _la === 144) {
                {
                this.state = 798;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__142:
                    {
                    this.state = 796;
                    this.rootDeclaration();
                    }
                    break;
                case PplParser.T__143:
                    {
                    this.state = 797;
                    this.rootGroup();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 802;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 803;
            this.match(PplParser.T__4);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public nodeItem(): NodeItemContext {
        let localContext = new NodeItemContext(this.context, this.state);
        this.enterRule(localContext, 116, PplParser.RULE_nodeItem);
        let _la: number;
        try {
            this.state = 871;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__144:
                localContext = new StepItemContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 805;
                this.match(PplParser.T__144);
                this.state = 806;
                this.identifier();
                this.state = 807;
                this.match(PplParser.T__78);
                this.state = 808;
                this.expression(0);
                this.state = 812;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 47 || _la === 48) {
                    {
                    {
                    this.state = 809;
                    this.annotation();
                    }
                    }
                    this.state = 814;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 815;
                this.match(PplParser.T__3);
                this.state = 819;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (((((_la - 144)) & ~0x1F) === 0 && ((1 << (_la - 144)) & 55) !== 0)) {
                    {
                    {
                    this.state = 816;
                    this.nodeItem();
                    }
                    }
                    this.state = 821;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 822;
                this.match(PplParser.T__4);
                }
                break;
            case PplParser.T__145:
                localContext = new ChoiceItemContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 824;
                this.match(PplParser.T__145);
                this.state = 825;
                this.identifier();
                this.state = 826;
                this.match(PplParser.T__63);
                this.state = 827;
                this.match(PplParser.T__146);
                this.state = 831;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 47 || _la === 48) {
                    {
                    {
                    this.state = 828;
                    this.annotation();
                    }
                    }
                    this.state = 833;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 834;
                this.match(PplParser.T__3);
                this.state = 838;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 150) {
                    {
                    {
                    this.state = 835;
                    this.optionDeclaration();
                    }
                    }
                    this.state = 840;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 841;
                this.match(PplParser.T__4);
                }
                break;
            case PplParser.T__143:
                localContext = new GroupItemContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 843;
                this.match(PplParser.T__143);
                this.state = 844;
                this.identifier();
                this.state = 848;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 47 || _la === 48) {
                    {
                    {
                    this.state = 845;
                    this.annotation();
                    }
                    }
                    this.state = 850;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 851;
                this.match(PplParser.T__3);
                this.state = 855;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (((((_la - 144)) & ~0x1F) === 0 && ((1 << (_la - 144)) & 55) !== 0)) {
                    {
                    {
                    this.state = 852;
                    this.nodeItem();
                    }
                    }
                    this.state = 857;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 858;
                this.match(PplParser.T__4);
                }
                break;
            case PplParser.T__147:
                localContext = new StopItemContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 860;
                this.match(PplParser.T__147);
                this.state = 861;
                this.match(PplParser.T__78);
                this.state = 862;
                this.expression(0);
                this.state = 866;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 47 || _la === 48) {
                    {
                    {
                    this.state = 863;
                    this.annotation();
                    }
                    }
                    this.state = 868;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__148:
                localContext = new RecommendItemContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 869;
                this.match(PplParser.T__148);
                this.state = 870;
                this.identifier();
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public optionDeclaration(): OptionDeclarationContext {
        let localContext = new OptionDeclarationContext(this.context, this.state);
        this.enterRule(localContext, 118, PplParser.RULE_optionDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 873;
            this.match(PplParser.T__149);
            this.state = 874;
            this.identifier();
            this.state = 875;
            this.match(PplParser.T__78);
            this.state = 876;
            this.expression(0);
            this.state = 880;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 47 || _la === 48) {
                {
                {
                this.state = 877;
                this.annotation();
                }
                }
                this.state = 882;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 883;
            this.match(PplParser.T__3);
            this.state = 887;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 144)) & ~0x1F) === 0 && ((1 << (_la - 144)) & 55) !== 0)) {
                {
                {
                this.state = 884;
                this.nodeItem();
                }
                }
                this.state = 889;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 890;
            this.match(PplParser.T__4);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public sequenceDeclaration(): SequenceDeclarationContext {
        let localContext = new SequenceDeclarationContext(this.context, this.state);
        this.enterRule(localContext, 120, PplParser.RULE_sequenceDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 892;
            this.match(PplParser.T__150);
            this.state = 893;
            this.identifier();
            this.state = 894;
            this.match(PplParser.T__8);
            this.state = 895;
            this.identifier();
            this.state = 896;
            _la = this.tokenStream.LA(1);
            if(!(_la === 69 || _la === 70)) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            this.state = 897;
            this.identifier();
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public readingDeclaration(): ReadingDeclarationContext {
        let localContext = new ReadingDeclarationContext(this.context, this.state);
        this.enterRule(localContext, 122, PplParser.RULE_readingDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 899;
            this.match(PplParser.T__151);
            this.state = 900;
            this.identifier();
            this.state = 906;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 9) {
                {
                this.state = 901;
                this.match(PplParser.T__8);
                this.state = 902;
                this.identifier();
                this.state = 903;
                this.match(PplParser.T__72);
                this.state = 904;
                this.identifier();
                }
            }

            this.state = 912;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 12 || ((((_la - 43)) & ~0x1F) === 0 && ((1 << (_la - 43)) & 49) !== 0) || ((((_la - 78)) & ~0x1F) === 0 && ((1 << (_la - 78)) & 1186813) !== 0) || ((((_la - 153)) & ~0x1F) === 0 && ((1 << (_la - 153)) & 19) !== 0)) {
                {
                this.state = 910;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__11:
                case PplParser.T__42:
                case PplParser.T__77:
                case PplParser.T__79:
                case PplParser.T__80:
                case PplParser.T__81:
                case PplParser.T__82:
                case PplParser.T__83:
                case PplParser.T__84:
                case PplParser.T__85:
                case PplParser.T__86:
                case PplParser.T__88:
                case PplParser.T__89:
                case PplParser.T__94:
                case PplParser.T__97:
                case PplParser.T__152:
                case PplParser.T__153:
                case PplParser.T__156:
                    {
                    this.state = 908;
                    this.readingClause();
                    }
                    break;
                case PplParser.T__46:
                case PplParser.T__47:
                    {
                    this.state = 909;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 914;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public readingClause(): ReadingClauseContext {
        let localContext = new ReadingClauseContext(this.context, this.state);
        this.enterRule(localContext, 124, PplParser.RULE_readingClause);
        let _la: number;
        try {
            this.state = 940;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__11:
            case PplParser.T__80:
            case PplParser.T__81:
            case PplParser.T__82:
            case PplParser.T__83:
            case PplParser.T__84:
            case PplParser.T__85:
            case PplParser.T__86:
            case PplParser.T__88:
            case PplParser.T__89:
            case PplParser.T__94:
            case PplParser.T__97:
                localContext = new ReadingSelectionContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 915;
                this.selectionClause();
                }
                break;
            case PplParser.T__152:
                localContext = new ReadingUnitContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 916;
                this.match(PplParser.T__152);
                this.state = 917;
                this.unit();
                this.state = 918;
                this.match(PplParser.T__144);
                this.state = 919;
                this.quantity();
                }
                break;
            case PplParser.T__42:
                localContext = new ReadingValueContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 921;
                this.match(PplParser.T__42);
                this.state = 922;
                this.identifier();
                }
                break;
            case PplParser.T__153:
                localContext = new ReadingAdvancesContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 923;
                this.match(PplParser.T__153);
                this.state = 924;
                this.match(PplParser.T__154);
                this.state = 927;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 156) {
                    {
                    this.state = 925;
                    this.match(PplParser.T__155);
                    this.state = 926;
                    this.identifier();
                    }
                }

                }
                break;
            case PplParser.T__156:
                localContext = new ReadingReachesContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 929;
                this.match(PplParser.T__156);
                this.state = 930;
                this.quantity();
                this.state = 931;
                this.match(PplParser.T__67);
                this.state = 932;
                this.identifier();
                this.state = 935;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 156) {
                    {
                    this.state = 933;
                    this.match(PplParser.T__155);
                    this.state = 934;
                    this.identifier();
                    }
                }

                }
                break;
            case PplParser.T__77:
            case PplParser.T__79:
                localContext = new ReadingCriterionContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 937;
                _la = this.tokenStream.LA(1);
                if(!(_la === 78 || _la === 80)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 938;
                this.match(PplParser.T__78);
                this.state = 939;
                this.criterion();
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public eventDeclaration(): EventDeclarationContext {
        let localContext = new EventDeclarationContext(this.context, this.state);
        this.enterRule(localContext, 126, PplParser.RULE_eventDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 942;
            this.match(PplParser.T__157);
            this.state = 943;
            this.identifier();
            this.state = 948;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 12 || ((((_la - 44)) & ~0x1F) === 0 && ((1 << (_la - 44)) & 25) !== 0) || ((((_la - 78)) & ~0x1F) === 0 && ((1 << (_la - 78)) & 1186813) !== 0) || _la === 159) {
                {
                this.state = 946;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__11:
                case PplParser.T__43:
                case PplParser.T__77:
                case PplParser.T__79:
                case PplParser.T__80:
                case PplParser.T__81:
                case PplParser.T__82:
                case PplParser.T__83:
                case PplParser.T__84:
                case PplParser.T__85:
                case PplParser.T__86:
                case PplParser.T__88:
                case PplParser.T__89:
                case PplParser.T__94:
                case PplParser.T__97:
                case PplParser.T__158:
                    {
                    this.state = 944;
                    this.eventClause();
                    }
                    break;
                case PplParser.T__46:
                case PplParser.T__47:
                    {
                    this.state = 945;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 950;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public eventClause(): EventClauseContext {
        let localContext = new EventClauseContext(this.context, this.state);
        this.enterRule(localContext, 128, PplParser.RULE_eventClause);
        let _la: number;
        try {
            this.state = 960;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__11:
            case PplParser.T__80:
            case PplParser.T__81:
            case PplParser.T__82:
            case PplParser.T__83:
            case PplParser.T__84:
            case PplParser.T__85:
            case PplParser.T__86:
            case PplParser.T__88:
            case PplParser.T__89:
            case PplParser.T__94:
            case PplParser.T__97:
                localContext = new EventSelectionContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 951;
                this.selectionClause();
                }
                break;
            case PplParser.T__158:
                localContext = new EventDatedByContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 952;
                this.match(PplParser.T__158);
                this.state = 953;
                this.match(PplParser.T__132);
                this.state = 954;
                this.identifier();
                }
                break;
            case PplParser.T__43:
                localContext = new EventElapsedContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 955;
                this.match(PplParser.T__43);
                this.state = 956;
                _la = this.tokenStream.LA(1);
                if(!(_la === 38 || _la === 39)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                break;
            case PplParser.T__77:
            case PplParser.T__79:
                localContext = new EventCriterionContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 957;
                _la = this.tokenStream.LA(1);
                if(!(_la === 78 || _la === 80)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 958;
                this.match(PplParser.T__78);
                this.state = 959;
                this.criterion();
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public knownDeclaration(): KnownDeclarationContext {
        let localContext = new KnownDeclarationContext(this.context, this.state);
        this.enterRule(localContext, 130, PplParser.RULE_knownDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 962;
            this.match(PplParser.T__159);
            this.state = 963;
            this.identifier();
            this.state = 964;
            this.match(PplParser.T__8);
            this.state = 965;
            this.identifier();
            this.state = 966;
            this.match(PplParser.T__45);
            this.state = 967;
            this.match(PplParser.T__78);
            this.state = 968;
            this.settledCause();
            this.state = 973;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 25) {
                {
                {
                this.state = 969;
                this.match(PplParser.T__24);
                this.state = 970;
                this.settledCause();
                }
                }
                this.state = 975;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public onlyOneDeclaration(): OnlyOneDeclarationContext {
        let localContext = new OnlyOneDeclarationContext(this.context, this.state);
        this.enterRule(localContext, 132, PplParser.RULE_onlyOneDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 976;
            this.match(PplParser.T__93);
            this.state = 977;
            this.match(PplParser.T__63);
            this.state = 978;
            this.identifier();
            this.state = 979;
            this.match(PplParser.T__8);
            this.state = 980;
            this.identifier();
            this.state = 985;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 25) {
                {
                {
                this.state = 981;
                this.match(PplParser.T__24);
                this.state = 982;
                this.identifier();
                }
                }
                this.state = 987;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public caseFile(): CaseFileContext {
        let localContext = new CaseFileContext(this.context, this.state);
        this.enterRule(localContext, 134, PplParser.RULE_caseFile);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 991;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 161) {
                {
                {
                this.state = 988;
                this.caseDefinition();
                }
                }
                this.state = 993;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 994;
            this.match(PplParser.EOF);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public caseDefinition(): CaseDefinitionContext {
        let localContext = new CaseDefinitionContext(this.context, this.state);
        this.enterRule(localContext, 136, PplParser.RULE_caseDefinition);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 996;
            this.match(PplParser.T__160);
            this.state = 997;
            this.identifier();
            this.state = 1001;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 104 || _la === 107 || _la === 250) {
                {
                {
                this.state = 998;
                this.caseStatement();
                }
                }
                this.state = 1003;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public caseStatement(): CaseStatementContext {
        let localContext = new CaseStatementContext(this.context, this.state);
        this.enterRule(localContext, 138, PplParser.RULE_caseStatement);
        let _la: number;
        try {
            this.state = 1019;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 101, this.context) ) {
            case 1:
                localContext = new CaseProgramContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 1004;
                this.match(PplParser.IDENTIFIER);
                this.state = 1005;
                this.qualifiedIdentifier();
                this.state = 1006;
                this.match(PplParser.T__6);
                this.state = 1007;
                this.versionSpecifier();
                }
                break;
            case 2:
                localContext = new CaseTextContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 1009;
                this.match(PplParser.IDENTIFIER);
                this.state = 1010;
                this.match(PplParser.STRING);
                }
                break;
            case 3:
                localContext = new CaseDateContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 1011;
                this.match(PplParser.IDENTIFIER);
                this.state = 1012;
                _la = this.tokenStream.LA(1);
                if(!(_la === 255 || _la === 256)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                break;
            case 4:
                localContext = new CaseContextContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 1013;
                _la = this.tokenStream.LA(1);
                if(!(_la === 104 || _la === 107)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 1014;
                this.caseBinding();
                }
                break;
            case 5:
                localContext = new CaseRecordContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 1015;
                this.match(PplParser.IDENTIFIER);
                this.state = 1016;
                this.caseTuple();
                }
                break;
            case 6:
                localContext = new CaseNoneContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 1017;
                this.match(PplParser.IDENTIFIER);
                this.state = 1018;
                this.match(PplParser.T__51);
                }
                break;
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public caseBinding(): CaseBindingContext {
        let localContext = new CaseBindingContext(this.context, this.state);
        this.enterRule(localContext, 140, PplParser.RULE_caseBinding);
        let _la: number;
        try {
            this.state = 1032;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.STRING:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 1021;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.IDENTIFIER:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 1022;
                this.match(PplParser.IDENTIFIER);
                this.state = 1023;
                this.match(PplParser.IDENTIFIER);
                this.state = 1024;
                this.match(PplParser.IDENTIFIER);
                this.state = 1029;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 25) {
                    {
                    {
                    this.state = 1025;
                    this.match(PplParser.T__24);
                    this.state = 1026;
                    this.match(PplParser.IDENTIFIER);
                    }
                    }
                    this.state = 1031;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public caseTuple(): CaseTupleContext {
        let localContext = new CaseTupleContext(this.context, this.state);
        this.enterRule(localContext, 142, PplParser.RULE_caseTuple);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1034;
            this.match(PplParser.T__161);
            this.state = 1035;
            this.match(PplParser.T__3);
            this.state = 1044;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 4261412302) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 4294967295) !== 0) || ((((_la - 64)) & ~0x1F) === 0 && ((1 << (_la - 64)) & 4294967295) !== 0) || ((((_la - 96)) & ~0x1F) === 0 && ((1 << (_la - 96)) & 4294967295) !== 0) || ((((_la - 128)) & ~0x1F) === 0 && ((1 << (_la - 128)) & 4294967295) !== 0) || ((((_la - 160)) & ~0x1F) === 0 && ((1 << (_la - 160)) & 4294967295) !== 0) || ((((_la - 192)) & ~0x1F) === 0 && ((1 << (_la - 192)) & 4294967295) !== 0) || ((((_la - 224)) & ~0x1F) === 0 && ((1 << (_la - 224)) & 4294967295) !== 0) || ((((_la - 256)) & ~0x1F) === 0 && ((1 << (_la - 256)) & 31) !== 0)) {
                {
                this.state = 1036;
                this.caseField();
                this.state = 1041;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 25) {
                    {
                    {
                    this.state = 1037;
                    this.match(PplParser.T__24);
                    this.state = 1038;
                    this.caseField();
                    }
                    }
                    this.state = 1043;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
            }

            this.state = 1046;
            this.match(PplParser.T__4);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public caseField(): CaseFieldContext {
        let localContext = new CaseFieldContext(this.context, this.state);
        this.enterRule(localContext, 144, PplParser.RULE_caseField);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1048;
            _la = this.tokenStream.LA(1);
            if(_la<=0 || (((_la) & ~0x1F) === 0 && ((1 << _la) & 33554992) !== 0)) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            this.state = 1049;
            this.match(PplParser.T__8);
            this.state = 1050;
            this.caseValue();
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public caseValue(): CaseValueContext {
        let localContext = new CaseValueContext(this.context, this.state);
        this.enterRule(localContext, 146, PplParser.RULE_caseValue);
        let _la: number;
        try {
            this.state = 1076;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
                localContext = new CaseMarkedValueContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 1052;
                this.match(PplParser.IDENTIFIER);
                this.state = 1054;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 163 || _la === 250) {
                    {
                    this.state = 1053;
                    _la = this.tokenStream.LA(1);
                    if(!(_la === 163 || _la === 250)) {
                    this.errorHandler.recoverInline(this);
                    }
                    else {
                        this.errorHandler.reportMatch(this);
                        this.consume();
                    }
                    }
                }

                this.state = 1057;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 253) {
                    {
                    this.state = 1056;
                    this.match(PplParser.STRING);
                    }
                }

                }
                break;
            case PplParser.STRING:
                localContext = new CaseTextValueContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 1059;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.DATE:
            case PplParser.DATETIME:
                localContext = new CaseDateValueContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 1060;
                _la = this.tokenStream.LA(1);
                if(!(_la === 255 || _la === 256)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                break;
            case PplParser.NUMBER:
                localContext = new CaseQuantityValueContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 1061;
                this.quantity();
                }
                break;
            case PplParser.T__161:
                localContext = new CaseTupleValueContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 1062;
                this.caseTuple();
                }
                break;
            case PplParser.T__3:
                localContext = new CaseListValueContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 1063;
                this.match(PplParser.T__3);
                this.state = 1072;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 4 || _la === 45 || _la === 46 || _la === 162 || _la === 163 || ((((_la - 250)) & ~0x1F) === 0 && ((1 << (_la - 250)) & 121) !== 0)) {
                    {
                    this.state = 1064;
                    this.caseValue();
                    this.state = 1069;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                    while (_la === 25) {
                        {
                        {
                        this.state = 1065;
                        this.match(PplParser.T__24);
                        this.state = 1066;
                        this.caseValue();
                        }
                        }
                        this.state = 1071;
                        this.errorHandler.sync(this);
                        _la = this.tokenStream.LA(1);
                    }
                    }
                }

                this.state = 1074;
                this.match(PplParser.T__4);
                }
                break;
            case PplParser.T__44:
            case PplParser.T__45:
            case PplParser.T__162:
                localContext = new CaseBareValueContext(localContext);
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 1075;
                _la = this.tokenStream.LA(1);
                if(!(_la === 45 || _la === 46 || _la === 163)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public reservedWord(): ReservedWordContext {
        let localContext = new ReservedWordContext(this.context, this.state);
        this.enterRule(localContext, 148, PplParser.RULE_reservedWord);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1078;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 12)) & ~0x1F) === 0 && ((1 << (_la - 12)) & 2147453153) !== 0) || ((((_la - 45)) & ~0x1F) === 0 && ((1 << (_la - 45)) & 50332931) !== 0) || ((((_la - 79)) & ~0x1F) === 0 && ((1 << (_la - 79)) & 67633665) !== 0) || ((((_la - 140)) & ~0x1F) === 0 && ((1 << (_la - 140)) & 4292870273) !== 0) || ((((_la - 172)) & ~0x1F) === 0 && ((1 << (_la - 172)) & 134217727) !== 0))) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public keywordIdentifier(): KeywordIdentifierContext {
        let localContext = new KeywordIdentifierContext(this.context, this.state);
        this.enterRule(localContext, 150, PplParser.RULE_keywordIdentifier);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1080;
            _la = this.tokenStream.LA(1);
            if(!((((_la) & ~0x1F) === 0 && ((1 << _la) & 3520) !== 0) || ((((_la - 67)) & ~0x1F) === 0 && ((1 << (_la - 67)) & 131089) !== 0) || _la === 133 || ((((_la - 199)) & ~0x1F) === 0 && ((1 << (_la - 199)) & 4294967295) !== 0) || ((((_la - 231)) & ~0x1F) === 0 && ((1 << (_la - 231)) & 2047) !== 0))) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public rejectedSymbol(): RejectedSymbolContext {
        let localContext = new RejectedSymbolContext(this.context, this.state);
        this.enterRule(localContext, 152, PplParser.RULE_rejectedSymbol);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1082;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 242)) & ~0x1F) === 0 && ((1 << (_la - 242)) & 255) !== 0))) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }

    public override sempred(localContext: antlr.ParserRuleContext | null, ruleIndex: number, predIndex: number): boolean {
        switch (ruleIndex) {
        case 11:
            return this.expression_sempred(localContext as ExpressionContext, predIndex);
        case 12:
            return this.expressionTerm_sempred(localContext as ExpressionTermContext, predIndex);
        }
        return true;
    }
    private expression_sempred(localContext: ExpressionContext | null, predIndex: number): boolean {
        switch (predIndex) {
        case 0:
            return this.precpred(this.context, 5);
        case 1:
            return this.precpred(this.context, 4);
        case 2:
            return this.precpred(this.context, 3);
        case 3:
            return this.precpred(this.context, 2);
        }
        return true;
    }
    private expressionTerm_sempred(localContext: ExpressionTermContext | null, predIndex: number): boolean {
        switch (predIndex) {
        case 4:
            return this.precpred(this.context, 1);
        }
        return true;
    }

    public static readonly _serializedATN: number[] = [
        4,1,260,1085,2,0,7,0,2,1,7,1,2,2,7,2,2,3,7,3,2,4,7,4,2,5,7,5,2,6,
        7,6,2,7,7,7,2,8,7,8,2,9,7,9,2,10,7,10,2,11,7,11,2,12,7,12,2,13,7,
        13,2,14,7,14,2,15,7,15,2,16,7,16,2,17,7,17,2,18,7,18,2,19,7,19,2,
        20,7,20,2,21,7,21,2,22,7,22,2,23,7,23,2,24,7,24,2,25,7,25,2,26,7,
        26,2,27,7,27,2,28,7,28,2,29,7,29,2,30,7,30,2,31,7,31,2,32,7,32,2,
        33,7,33,2,34,7,34,2,35,7,35,2,36,7,36,2,37,7,37,2,38,7,38,2,39,7,
        39,2,40,7,40,2,41,7,41,2,42,7,42,2,43,7,43,2,44,7,44,2,45,7,45,2,
        46,7,46,2,47,7,47,2,48,7,48,2,49,7,49,2,50,7,50,2,51,7,51,2,52,7,
        52,2,53,7,53,2,54,7,54,2,55,7,55,2,56,7,56,2,57,7,57,2,58,7,58,2,
        59,7,59,2,60,7,60,2,61,7,61,2,62,7,62,2,63,7,63,2,64,7,64,2,65,7,
        65,2,66,7,66,2,67,7,67,2,68,7,68,2,69,7,69,2,70,7,70,2,71,7,71,2,
        72,7,72,2,73,7,73,2,74,7,74,2,75,7,75,2,76,7,76,1,0,1,0,1,0,1,0,
        3,0,159,8,0,1,0,3,0,162,8,0,1,0,1,0,5,0,166,8,0,10,0,12,0,169,9,
        0,1,0,1,0,1,1,1,1,1,1,5,1,176,8,1,10,1,12,1,179,9,1,1,1,1,1,1,2,
        1,2,5,2,185,8,2,10,2,12,2,188,9,2,1,2,1,2,5,2,192,8,2,10,2,12,2,
        195,9,2,1,2,1,2,5,2,199,8,2,10,2,12,2,202,9,2,1,2,1,2,1,2,1,2,1,
        2,5,2,209,8,2,10,2,12,2,212,9,2,1,2,1,2,5,2,216,8,2,10,2,12,2,219,
        9,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,1,2,5,2,229,8,2,10,2,12,2,232,9,
        2,1,2,1,2,1,2,1,2,5,2,238,8,2,10,2,12,2,241,9,2,1,2,1,2,5,2,245,
        8,2,10,2,12,2,248,9,2,3,2,250,8,2,1,3,1,3,1,3,1,3,3,3,256,8,3,1,
        4,1,4,1,4,1,4,1,4,1,4,3,4,264,8,4,1,5,1,5,1,5,1,5,1,5,1,5,3,5,272,
        8,5,1,6,1,6,1,7,1,7,1,8,1,8,1,9,1,9,1,10,1,10,1,10,1,10,1,10,1,11,
        1,11,1,11,1,11,1,11,3,11,292,8,11,1,11,1,11,1,11,1,11,1,11,1,11,
        1,11,1,11,1,11,1,11,1,11,1,11,5,11,306,8,11,10,11,12,11,309,9,11,
        1,12,1,12,1,12,1,12,1,12,1,12,5,12,317,8,12,10,12,12,12,320,9,12,
        1,13,1,13,1,13,1,13,1,13,1,13,1,13,3,13,329,8,13,1,14,1,14,1,14,
        1,14,1,14,1,14,1,14,1,15,1,15,3,15,340,8,15,1,16,1,16,1,16,3,16,
        345,8,16,1,17,1,17,1,18,1,18,1,19,1,19,1,19,3,19,354,8,19,1,20,1,
        20,1,21,1,21,3,21,360,8,21,1,22,1,22,1,22,5,22,365,8,22,10,22,12,
        22,368,9,22,1,22,1,22,1,23,1,23,1,24,1,24,1,25,1,25,1,26,1,26,3,
        26,380,8,26,1,27,1,27,1,27,1,27,5,27,386,8,27,10,27,12,27,389,9,
        27,1,28,1,28,1,28,1,29,1,29,1,29,1,29,1,29,1,29,5,29,400,8,29,10,
        29,12,29,403,9,29,1,29,1,29,1,29,1,29,1,29,1,29,5,29,411,8,29,10,
        29,12,29,414,9,29,3,29,416,8,29,1,29,3,29,419,8,29,1,30,1,30,1,30,
        1,30,1,31,1,31,1,31,1,31,1,31,1,31,1,31,5,31,432,8,31,10,31,12,31,
        435,9,31,1,32,1,32,1,32,1,32,1,32,1,32,1,32,1,32,1,32,1,33,1,33,
        1,33,1,33,1,33,5,33,451,8,33,10,33,12,33,454,9,33,1,34,1,34,1,34,
        1,34,1,34,1,34,1,34,1,34,1,34,1,34,1,34,1,34,3,34,468,8,34,1,35,
        1,35,1,35,1,35,5,35,474,8,35,10,35,12,35,477,9,35,1,36,1,36,1,36,
        1,36,1,36,1,36,1,36,1,36,1,36,1,36,1,36,1,36,3,36,491,8,36,1,36,
        1,36,1,36,1,36,1,36,1,36,1,36,1,36,1,36,1,36,3,36,503,8,36,1,37,
        1,37,1,37,1,37,3,37,509,8,37,1,37,1,37,5,37,513,8,37,10,37,12,37,
        516,9,37,1,38,1,38,1,38,1,38,1,38,1,38,1,38,3,38,525,8,38,1,39,1,
        39,1,39,1,39,1,39,1,39,1,39,1,39,1,39,1,39,1,39,1,39,5,39,539,8,
        39,10,39,12,39,542,9,39,1,39,1,39,1,39,1,39,1,39,1,39,1,39,1,39,
        1,39,1,39,1,39,5,39,555,8,39,10,39,12,39,558,9,39,1,39,1,39,1,39,
        1,39,1,39,1,39,1,39,1,39,1,39,3,39,569,8,39,1,39,1,39,1,39,1,39,
        1,39,1,39,3,39,577,8,39,1,39,1,39,1,39,1,39,1,39,1,39,1,39,5,39,
        586,8,39,10,39,12,39,589,9,39,3,39,591,8,39,1,39,1,39,1,39,1,39,
        1,39,1,39,1,39,5,39,600,8,39,10,39,12,39,603,9,39,1,39,3,39,606,
        8,39,1,39,1,39,1,39,1,39,1,39,1,39,1,39,3,39,615,8,39,3,39,617,8,
        39,1,40,1,40,1,40,1,40,1,41,1,41,1,41,1,41,1,42,1,42,1,43,1,43,1,
        43,1,43,1,43,1,43,1,43,1,43,1,43,5,43,638,8,43,10,43,12,43,641,9,
        43,3,43,643,8,43,3,43,645,8,43,1,44,1,44,1,44,1,44,1,44,3,44,652,
        8,44,1,45,1,45,1,45,1,45,5,45,658,8,45,10,45,12,45,661,9,45,1,46,
        1,46,1,47,1,47,1,47,1,47,1,47,1,48,1,48,1,48,1,48,1,48,1,48,1,48,
        4,48,677,8,48,11,48,12,48,678,1,49,1,49,1,50,1,50,1,50,1,51,1,51,
        1,51,1,51,1,51,1,51,4,51,692,8,51,11,51,12,51,693,1,52,1,52,1,52,
        1,52,1,52,1,52,3,52,702,8,52,1,53,1,53,1,53,1,53,4,53,708,8,53,11,
        53,12,53,709,1,54,1,54,1,54,1,54,1,54,1,54,1,54,1,54,1,54,1,54,1,
        54,1,54,1,54,1,54,1,54,1,54,1,54,1,54,1,54,1,54,1,54,1,54,5,54,734,
        8,54,10,54,12,54,737,9,54,1,54,1,54,1,54,1,54,1,54,1,54,3,54,745,
        8,54,1,54,1,54,1,54,1,54,3,54,751,8,54,3,54,753,8,54,1,55,1,55,1,
        55,1,55,1,55,1,55,1,55,5,55,762,8,55,10,55,12,55,765,9,55,3,55,767,
        8,55,1,56,1,56,1,56,1,56,1,56,5,56,774,8,56,10,56,12,56,777,9,56,
        1,56,1,56,5,56,781,8,56,10,56,12,56,784,9,56,1,56,1,56,1,57,1,57,
        1,57,5,57,791,8,57,10,57,12,57,794,9,57,1,57,1,57,1,57,5,57,799,
        8,57,10,57,12,57,802,9,57,1,57,1,57,1,58,1,58,1,58,1,58,1,58,5,58,
        811,8,58,10,58,12,58,814,9,58,1,58,1,58,5,58,818,8,58,10,58,12,58,
        821,9,58,1,58,1,58,1,58,1,58,1,58,1,58,1,58,5,58,830,8,58,10,58,
        12,58,833,9,58,1,58,1,58,5,58,837,8,58,10,58,12,58,840,9,58,1,58,
        1,58,1,58,1,58,1,58,5,58,847,8,58,10,58,12,58,850,9,58,1,58,1,58,
        5,58,854,8,58,10,58,12,58,857,9,58,1,58,1,58,1,58,1,58,1,58,1,58,
        5,58,865,8,58,10,58,12,58,868,9,58,1,58,1,58,3,58,872,8,58,1,59,
        1,59,1,59,1,59,1,59,5,59,879,8,59,10,59,12,59,882,9,59,1,59,1,59,
        5,59,886,8,59,10,59,12,59,889,9,59,1,59,1,59,1,60,1,60,1,60,1,60,
        1,60,1,60,1,60,1,61,1,61,1,61,1,61,1,61,1,61,1,61,3,61,907,8,61,
        1,61,1,61,5,61,911,8,61,10,61,12,61,914,9,61,1,62,1,62,1,62,1,62,
        1,62,1,62,1,62,1,62,1,62,1,62,1,62,1,62,3,62,928,8,62,1,62,1,62,
        1,62,1,62,1,62,1,62,3,62,936,8,62,1,62,1,62,1,62,3,62,941,8,62,1,
        63,1,63,1,63,1,63,5,63,947,8,63,10,63,12,63,950,9,63,1,64,1,64,1,
        64,1,64,1,64,1,64,1,64,1,64,1,64,3,64,961,8,64,1,65,1,65,1,65,1,
        65,1,65,1,65,1,65,1,65,1,65,5,65,972,8,65,10,65,12,65,975,9,65,1,
        66,1,66,1,66,1,66,1,66,1,66,1,66,5,66,984,8,66,10,66,12,66,987,9,
        66,1,67,5,67,990,8,67,10,67,12,67,993,9,67,1,67,1,67,1,68,1,68,1,
        68,5,68,1000,8,68,10,68,12,68,1003,9,68,1,69,1,69,1,69,1,69,1,69,
        1,69,1,69,1,69,1,69,1,69,1,69,1,69,1,69,1,69,1,69,3,69,1020,8,69,
        1,70,1,70,1,70,1,70,1,70,1,70,5,70,1028,8,70,10,70,12,70,1031,9,
        70,3,70,1033,8,70,1,71,1,71,1,71,1,71,1,71,5,71,1040,8,71,10,71,
        12,71,1043,9,71,3,71,1045,8,71,1,71,1,71,1,72,1,72,1,72,1,72,1,73,
        1,73,3,73,1055,8,73,1,73,3,73,1058,8,73,1,73,1,73,1,73,1,73,1,73,
        1,73,1,73,1,73,5,73,1068,8,73,10,73,12,73,1071,9,73,3,73,1073,8,
        73,1,73,1,73,3,73,1077,8,73,1,74,1,74,1,75,1,75,1,76,1,76,1,76,0,
        2,22,24,77,0,2,4,6,8,10,12,14,16,18,20,22,24,26,28,30,32,34,36,38,
        40,42,44,46,48,50,52,54,56,58,60,62,64,66,68,70,72,74,76,78,80,82,
        84,86,88,90,92,94,96,98,100,102,104,106,108,110,112,114,116,118,
        120,122,124,126,128,130,132,134,136,138,140,142,144,146,148,150,
        152,0,27,1,0,13,16,2,0,21,21,24,24,2,0,22,22,26,26,1,0,27,34,1,0,
        35,42,1,0,45,46,1,0,250,252,1,0,69,70,1,0,91,93,2,0,87,87,99,99,
        3,0,78,78,80,80,103,103,2,0,99,99,105,106,1,0,105,106,3,0,101,101,
        103,103,111,113,1,0,117,121,2,0,65,65,130,130,2,0,52,52,253,253,
        2,0,78,78,80,80,1,0,38,39,1,0,255,256,2,0,104,104,107,107,3,0,4,
        5,9,9,25,25,2,0,163,163,250,250,2,0,45,46,163,163,15,0,12,12,17,
        19,23,23,27,42,45,46,53,53,55,55,69,70,79,79,88,88,98,98,105,105,
        140,140,147,147,161,198,7,0,6,8,10,11,67,67,71,71,84,84,133,133,
        199,241,1,0,242,249,1189,0,154,1,0,0,0,2,172,1,0,0,0,4,249,1,0,0,
        0,6,251,1,0,0,0,8,257,1,0,0,0,10,265,1,0,0,0,12,273,1,0,0,0,14,275,
        1,0,0,0,16,277,1,0,0,0,18,279,1,0,0,0,20,281,1,0,0,0,22,291,1,0,
        0,0,24,310,1,0,0,0,26,328,1,0,0,0,28,330,1,0,0,0,30,337,1,0,0,0,
        32,344,1,0,0,0,34,346,1,0,0,0,36,348,1,0,0,0,38,353,1,0,0,0,40,355,
        1,0,0,0,42,359,1,0,0,0,44,366,1,0,0,0,46,371,1,0,0,0,48,373,1,0,
        0,0,50,375,1,0,0,0,52,379,1,0,0,0,54,381,1,0,0,0,56,390,1,0,0,0,
        58,393,1,0,0,0,60,420,1,0,0,0,62,424,1,0,0,0,64,436,1,0,0,0,66,445,
        1,0,0,0,68,467,1,0,0,0,70,469,1,0,0,0,72,502,1,0,0,0,74,504,1,0,
        0,0,76,524,1,0,0,0,78,616,1,0,0,0,80,618,1,0,0,0,82,622,1,0,0,0,
        84,626,1,0,0,0,86,644,1,0,0,0,88,651,1,0,0,0,90,653,1,0,0,0,92,662,
        1,0,0,0,94,664,1,0,0,0,96,669,1,0,0,0,98,680,1,0,0,0,100,682,1,0,
        0,0,102,685,1,0,0,0,104,701,1,0,0,0,106,703,1,0,0,0,108,752,1,0,
        0,0,110,766,1,0,0,0,112,768,1,0,0,0,114,787,1,0,0,0,116,871,1,0,
        0,0,118,873,1,0,0,0,120,892,1,0,0,0,122,899,1,0,0,0,124,940,1,0,
        0,0,126,942,1,0,0,0,128,960,1,0,0,0,130,962,1,0,0,0,132,976,1,0,
        0,0,134,991,1,0,0,0,136,996,1,0,0,0,138,1019,1,0,0,0,140,1032,1,
        0,0,0,142,1034,1,0,0,0,144,1048,1,0,0,0,146,1076,1,0,0,0,148,1078,
        1,0,0,0,150,1080,1,0,0,0,152,1082,1,0,0,0,154,155,5,1,0,0,155,156,
        5,254,0,0,156,158,3,6,3,0,157,159,5,2,0,0,158,157,1,0,0,0,158,159,
        1,0,0,0,159,161,1,0,0,0,160,162,3,56,28,0,161,160,1,0,0,0,161,162,
        1,0,0,0,162,167,1,0,0,0,163,166,3,4,2,0,164,166,3,2,1,0,165,163,
        1,0,0,0,165,164,1,0,0,0,166,169,1,0,0,0,167,165,1,0,0,0,167,168,
        1,0,0,0,168,170,1,0,0,0,169,167,1,0,0,0,170,171,5,0,0,1,171,1,1,
        0,0,0,172,173,5,3,0,0,173,177,5,4,0,0,174,176,3,4,2,0,175,174,1,
        0,0,0,176,179,1,0,0,0,177,175,1,0,0,0,177,178,1,0,0,0,178,180,1,
        0,0,0,179,177,1,0,0,0,180,181,5,5,0,0,181,3,1,0,0,0,182,186,3,8,
        4,0,183,185,3,52,26,0,184,183,1,0,0,0,185,188,1,0,0,0,186,184,1,
        0,0,0,186,187,1,0,0,0,187,250,1,0,0,0,188,186,1,0,0,0,189,193,3,
        10,5,0,190,192,3,52,26,0,191,190,1,0,0,0,192,195,1,0,0,0,193,191,
        1,0,0,0,193,194,1,0,0,0,194,250,1,0,0,0,195,193,1,0,0,0,196,200,
        3,58,29,0,197,199,3,52,26,0,198,197,1,0,0,0,199,202,1,0,0,0,200,
        198,1,0,0,0,200,201,1,0,0,0,201,250,1,0,0,0,202,200,1,0,0,0,203,
        250,3,66,33,0,204,250,3,70,35,0,205,250,3,74,37,0,206,210,3,94,47,
        0,207,209,3,52,26,0,208,207,1,0,0,0,209,212,1,0,0,0,210,208,1,0,
        0,0,210,211,1,0,0,0,211,250,1,0,0,0,212,210,1,0,0,0,213,217,3,20,
        10,0,214,216,3,52,26,0,215,214,1,0,0,0,216,219,1,0,0,0,217,215,1,
        0,0,0,217,218,1,0,0,0,218,250,1,0,0,0,219,217,1,0,0,0,220,250,3,
        96,48,0,221,250,3,102,51,0,222,250,3,106,53,0,223,250,3,62,31,0,
        224,250,3,112,56,0,225,250,3,114,57,0,226,230,3,120,60,0,227,229,
        3,52,26,0,228,227,1,0,0,0,229,232,1,0,0,0,230,228,1,0,0,0,230,231,
        1,0,0,0,231,250,1,0,0,0,232,230,1,0,0,0,233,250,3,122,61,0,234,250,
        3,126,63,0,235,239,3,130,65,0,236,238,3,52,26,0,237,236,1,0,0,0,
        238,241,1,0,0,0,239,237,1,0,0,0,239,240,1,0,0,0,240,250,1,0,0,0,
        241,239,1,0,0,0,242,246,3,132,66,0,243,245,3,52,26,0,244,243,1,0,
        0,0,245,248,1,0,0,0,246,244,1,0,0,0,246,247,1,0,0,0,247,250,1,0,
        0,0,248,246,1,0,0,0,249,182,1,0,0,0,249,189,1,0,0,0,249,196,1,0,
        0,0,249,203,1,0,0,0,249,204,1,0,0,0,249,205,1,0,0,0,249,206,1,0,
        0,0,249,213,1,0,0,0,249,220,1,0,0,0,249,221,1,0,0,0,249,222,1,0,
        0,0,249,223,1,0,0,0,249,224,1,0,0,0,249,225,1,0,0,0,249,226,1,0,
        0,0,249,233,1,0,0,0,249,234,1,0,0,0,249,235,1,0,0,0,249,242,1,0,
        0,0,250,5,1,0,0,0,251,252,5,6,0,0,252,255,3,44,22,0,253,254,5,7,
        0,0,254,256,3,16,8,0,255,253,1,0,0,0,255,256,1,0,0,0,256,7,1,0,0,
        0,257,258,5,8,0,0,258,259,3,50,25,0,259,260,5,9,0,0,260,263,3,12,
        6,0,261,262,5,7,0,0,262,264,3,16,8,0,263,261,1,0,0,0,263,264,1,0,
        0,0,264,9,1,0,0,0,265,266,5,10,0,0,266,267,3,50,25,0,267,268,5,9,
        0,0,268,271,3,14,7,0,269,270,5,7,0,0,270,272,3,16,8,0,271,269,1,
        0,0,0,271,272,1,0,0,0,272,11,1,0,0,0,273,274,5,253,0,0,274,13,1,
        0,0,0,275,276,5,253,0,0,276,15,1,0,0,0,277,278,5,253,0,0,278,17,
        1,0,0,0,279,280,5,253,0,0,280,19,1,0,0,0,281,282,5,11,0,0,282,283,
        3,50,25,0,283,284,5,9,0,0,284,285,3,22,11,0,285,21,1,0,0,0,286,287,
        6,11,-1,0,287,292,3,24,12,0,288,289,5,12,0,0,289,292,3,22,11,6,290,
        292,3,100,50,0,291,286,1,0,0,0,291,288,1,0,0,0,291,290,1,0,0,0,292,
        307,1,0,0,0,293,294,10,5,0,0,294,295,7,0,0,0,295,306,3,22,11,6,296,
        297,10,4,0,0,297,298,5,17,0,0,298,306,3,22,11,5,299,300,10,3,0,0,
        300,301,5,18,0,0,301,306,3,22,11,4,302,303,10,2,0,0,303,304,5,19,
        0,0,304,306,3,22,11,3,305,293,1,0,0,0,305,296,1,0,0,0,305,299,1,
        0,0,0,305,302,1,0,0,0,306,309,1,0,0,0,307,305,1,0,0,0,307,308,1,
        0,0,0,308,23,1,0,0,0,309,307,1,0,0,0,310,311,6,12,-1,0,311,312,3,
        26,13,0,312,318,1,0,0,0,313,314,10,1,0,0,314,315,5,20,0,0,315,317,
        3,38,19,0,316,313,1,0,0,0,317,320,1,0,0,0,318,316,1,0,0,0,318,319,
        1,0,0,0,319,25,1,0,0,0,320,318,1,0,0,0,321,329,3,40,20,0,322,329,
        3,42,21,0,323,329,3,28,14,0,324,325,5,21,0,0,325,326,3,22,11,0,326,
        327,5,22,0,0,327,329,1,0,0,0,328,321,1,0,0,0,328,322,1,0,0,0,328,
        323,1,0,0,0,328,324,1,0,0,0,329,27,1,0,0,0,330,331,5,23,0,0,331,
        332,7,1,0,0,332,333,3,22,11,0,333,334,5,25,0,0,334,335,3,22,11,0,
        335,336,7,2,0,0,336,29,1,0,0,0,337,339,5,254,0,0,338,340,3,32,16,
        0,339,338,1,0,0,0,339,340,1,0,0,0,340,31,1,0,0,0,341,345,3,34,17,
        0,342,345,3,36,18,0,343,345,5,253,0,0,344,341,1,0,0,0,344,342,1,
        0,0,0,344,343,1,0,0,0,345,33,1,0,0,0,346,347,7,3,0,0,347,35,1,0,
        0,0,348,349,7,4,0,0,349,37,1,0,0,0,350,354,3,48,24,0,351,354,5,43,
        0,0,352,354,5,44,0,0,353,350,1,0,0,0,353,351,1,0,0,0,353,352,1,0,
        0,0,354,39,1,0,0,0,355,356,3,48,24,0,356,41,1,0,0,0,357,360,7,5,
        0,0,358,360,3,30,15,0,359,357,1,0,0,0,359,358,1,0,0,0,360,43,1,0,
        0,0,361,362,3,46,23,0,362,363,5,20,0,0,363,365,1,0,0,0,364,361,1,
        0,0,0,365,368,1,0,0,0,366,364,1,0,0,0,366,367,1,0,0,0,367,369,1,
        0,0,0,368,366,1,0,0,0,369,370,3,50,25,0,370,45,1,0,0,0,371,372,3,
        50,25,0,372,47,1,0,0,0,373,374,3,50,25,0,374,49,1,0,0,0,375,376,
        7,6,0,0,376,51,1,0,0,0,377,380,3,54,27,0,378,380,3,56,28,0,379,377,
        1,0,0,0,379,378,1,0,0,0,380,53,1,0,0,0,381,382,5,47,0,0,382,387,
        3,50,25,0,383,384,5,25,0,0,384,386,3,50,25,0,385,383,1,0,0,0,386,
        389,1,0,0,0,387,385,1,0,0,0,387,388,1,0,0,0,388,55,1,0,0,0,389,387,
        1,0,0,0,390,391,5,48,0,0,391,392,5,253,0,0,392,57,1,0,0,0,393,394,
        5,49,0,0,394,395,3,50,25,0,395,396,5,50,0,0,396,401,3,50,25,0,397,
        398,5,25,0,0,398,400,3,50,25,0,399,397,1,0,0,0,400,403,1,0,0,0,401,
        399,1,0,0,0,401,402,1,0,0,0,402,404,1,0,0,0,403,401,1,0,0,0,404,
        418,5,51,0,0,405,419,5,52,0,0,406,415,5,4,0,0,407,412,3,60,30,0,
        408,409,5,25,0,0,409,411,3,60,30,0,410,408,1,0,0,0,411,414,1,0,0,
        0,412,410,1,0,0,0,412,413,1,0,0,0,413,416,1,0,0,0,414,412,1,0,0,
        0,415,407,1,0,0,0,415,416,1,0,0,0,416,417,1,0,0,0,417,419,5,5,0,
        0,418,405,1,0,0,0,418,406,1,0,0,0,419,59,1,0,0,0,420,421,3,18,9,
        0,421,422,5,53,0,0,422,423,3,50,25,0,423,61,1,0,0,0,424,425,5,50,
        0,0,425,426,5,253,0,0,426,427,5,54,0,0,427,428,5,254,0,0,428,429,
        5,55,0,0,429,433,5,254,0,0,430,432,3,64,32,0,431,430,1,0,0,0,432,
        435,1,0,0,0,433,431,1,0,0,0,433,434,1,0,0,0,434,63,1,0,0,0,435,433,
        1,0,0,0,436,437,5,12,0,0,437,438,5,56,0,0,438,439,5,57,0,0,439,440,
        5,54,0,0,440,441,5,254,0,0,441,442,5,55,0,0,442,443,5,254,0,0,443,
        444,5,253,0,0,444,65,1,0,0,0,445,446,5,58,0,0,446,447,3,50,25,0,
        447,452,3,68,34,0,448,451,3,68,34,0,449,451,3,52,26,0,450,448,1,
        0,0,0,450,449,1,0,0,0,451,454,1,0,0,0,452,450,1,0,0,0,452,453,1,
        0,0,0,453,67,1,0,0,0,454,452,1,0,0,0,455,456,5,59,0,0,456,468,5,
        253,0,0,457,458,5,60,0,0,458,468,5,253,0,0,459,460,5,54,0,0,460,
        461,5,254,0,0,461,462,5,55,0,0,462,468,5,254,0,0,463,464,5,61,0,
        0,464,465,5,62,0,0,465,466,5,254,0,0,466,468,5,253,0,0,467,455,1,
        0,0,0,467,457,1,0,0,0,467,459,1,0,0,0,467,463,1,0,0,0,468,69,1,0,
        0,0,469,470,5,63,0,0,470,475,3,50,25,0,471,474,3,72,36,0,472,474,
        3,52,26,0,473,471,1,0,0,0,473,472,1,0,0,0,474,477,1,0,0,0,475,473,
        1,0,0,0,475,476,1,0,0,0,476,71,1,0,0,0,477,475,1,0,0,0,478,479,5,
        64,0,0,479,480,5,65,0,0,480,481,5,66,0,0,481,503,3,50,25,0,482,490,
        5,67,0,0,483,491,5,68,0,0,484,485,3,30,15,0,485,486,7,7,0,0,486,
        491,1,0,0,0,487,488,3,50,25,0,488,489,5,69,0,0,489,491,1,0,0,0,490,
        483,1,0,0,0,490,484,1,0,0,0,490,487,1,0,0,0,491,492,1,0,0,0,492,
        503,3,50,25,0,493,494,5,71,0,0,494,495,5,68,0,0,495,503,3,50,25,
        0,496,497,5,72,0,0,497,498,5,73,0,0,498,499,5,74,0,0,499,503,3,30,
        15,0,500,501,5,75,0,0,501,503,5,76,0,0,502,478,1,0,0,0,502,482,1,
        0,0,0,502,493,1,0,0,0,502,496,1,0,0,0,502,500,1,0,0,0,503,73,1,0,
        0,0,504,505,5,77,0,0,505,508,3,50,25,0,506,507,5,9,0,0,507,509,3,
        100,50,0,508,506,1,0,0,0,508,509,1,0,0,0,509,514,1,0,0,0,510,513,
        3,76,38,0,511,513,3,52,26,0,512,510,1,0,0,0,512,511,1,0,0,0,513,
        516,1,0,0,0,514,512,1,0,0,0,514,515,1,0,0,0,515,75,1,0,0,0,516,514,
        1,0,0,0,517,525,3,78,39,0,518,519,5,78,0,0,519,520,5,79,0,0,520,
        525,3,88,44,0,521,522,5,80,0,0,522,523,5,79,0,0,523,525,3,88,44,
        0,524,517,1,0,0,0,524,518,1,0,0,0,524,521,1,0,0,0,525,77,1,0,0,0,
        526,527,5,81,0,0,527,528,5,253,0,0,528,529,5,7,0,0,529,617,3,16,
        8,0,530,531,5,82,0,0,531,532,5,253,0,0,532,533,5,7,0,0,533,617,3,
        16,8,0,534,535,5,83,0,0,535,540,5,253,0,0,536,537,5,25,0,0,537,539,
        5,253,0,0,538,536,1,0,0,0,539,542,1,0,0,0,540,538,1,0,0,0,540,541,
        1,0,0,0,541,617,1,0,0,0,542,540,1,0,0,0,543,544,5,84,0,0,544,545,
        5,17,0,0,545,617,3,50,25,0,546,547,5,85,0,0,547,548,5,253,0,0,548,
        549,5,7,0,0,549,617,3,16,8,0,550,551,5,86,0,0,551,556,3,86,43,0,
        552,553,5,25,0,0,553,555,3,86,43,0,554,552,1,0,0,0,555,558,1,0,0,
        0,556,554,1,0,0,0,556,557,1,0,0,0,557,617,1,0,0,0,558,556,1,0,0,
        0,559,560,5,87,0,0,560,561,5,88,0,0,561,617,3,30,15,0,562,563,5,
        89,0,0,563,564,5,53,0,0,564,565,3,30,15,0,565,566,5,70,0,0,566,568,
        3,50,25,0,567,569,3,80,40,0,568,567,1,0,0,0,568,569,1,0,0,0,569,
        617,1,0,0,0,570,571,5,12,0,0,571,572,5,88,0,0,572,573,3,30,15,0,
        573,574,5,70,0,0,574,576,3,50,25,0,575,577,3,80,40,0,576,575,1,0,
        0,0,576,577,1,0,0,0,577,617,1,0,0,0,578,579,5,90,0,0,579,590,7,8,
        0,0,580,581,5,94,0,0,581,582,5,79,0,0,582,587,3,82,41,0,583,584,
        5,25,0,0,584,586,3,82,41,0,585,583,1,0,0,0,586,589,1,0,0,0,587,585,
        1,0,0,0,587,588,1,0,0,0,588,591,1,0,0,0,589,587,1,0,0,0,590,580,
        1,0,0,0,590,591,1,0,0,0,591,617,1,0,0,0,592,593,5,95,0,0,593,594,
        5,96,0,0,594,595,5,253,0,0,595,596,5,97,0,0,596,601,5,253,0,0,597,
        598,5,25,0,0,598,600,5,253,0,0,599,597,1,0,0,0,600,603,1,0,0,0,601,
        599,1,0,0,0,601,602,1,0,0,0,602,605,1,0,0,0,603,601,1,0,0,0,604,
        606,3,90,45,0,605,604,1,0,0,0,605,606,1,0,0,0,606,617,1,0,0,0,607,
        608,5,98,0,0,608,609,7,9,0,0,609,614,3,50,25,0,610,611,5,100,0,0,
        611,612,3,30,15,0,612,613,5,70,0,0,613,615,1,0,0,0,614,610,1,0,0,
        0,614,615,1,0,0,0,615,617,1,0,0,0,616,526,1,0,0,0,616,530,1,0,0,
        0,616,534,1,0,0,0,616,543,1,0,0,0,616,546,1,0,0,0,616,550,1,0,0,
        0,616,559,1,0,0,0,616,562,1,0,0,0,616,570,1,0,0,0,616,578,1,0,0,
        0,616,592,1,0,0,0,616,607,1,0,0,0,617,79,1,0,0,0,618,619,5,89,0,
        0,619,620,5,79,0,0,620,621,5,101,0,0,621,81,1,0,0,0,622,623,3,84,
        42,0,623,624,5,102,0,0,624,625,3,84,42,0,625,83,1,0,0,0,626,627,
        7,10,0,0,627,85,1,0,0,0,628,629,5,104,0,0,629,645,7,11,0,0,630,631,
        5,107,0,0,631,645,7,12,0,0,632,642,5,108,0,0,633,643,5,52,0,0,634,
        639,5,253,0,0,635,636,5,25,0,0,636,638,5,253,0,0,637,635,1,0,0,0,
        638,641,1,0,0,0,639,637,1,0,0,0,639,640,1,0,0,0,640,643,1,0,0,0,
        641,639,1,0,0,0,642,633,1,0,0,0,642,634,1,0,0,0,643,645,1,0,0,0,
        644,628,1,0,0,0,644,630,1,0,0,0,644,632,1,0,0,0,645,87,1,0,0,0,646,
        647,3,50,25,0,647,648,5,109,0,0,648,649,5,253,0,0,649,652,1,0,0,
        0,650,652,3,100,50,0,651,646,1,0,0,0,651,650,1,0,0,0,652,89,1,0,
        0,0,653,654,5,110,0,0,654,659,3,92,46,0,655,656,5,25,0,0,656,658,
        3,92,46,0,657,655,1,0,0,0,658,661,1,0,0,0,659,657,1,0,0,0,659,660,
        1,0,0,0,660,91,1,0,0,0,661,659,1,0,0,0,662,663,7,13,0,0,663,93,1,
        0,0,0,664,665,5,114,0,0,665,666,3,50,25,0,666,667,5,9,0,0,667,668,
        3,22,11,0,668,95,1,0,0,0,669,670,5,115,0,0,670,671,3,50,25,0,671,
        672,5,9,0,0,672,676,3,98,49,0,673,674,5,116,0,0,674,677,5,253,0,
        0,675,677,3,52,26,0,676,673,1,0,0,0,676,675,1,0,0,0,677,678,1,0,
        0,0,678,676,1,0,0,0,678,679,1,0,0,0,679,97,1,0,0,0,680,681,7,14,
        0,0,681,99,1,0,0,0,682,683,5,115,0,0,683,684,3,50,25,0,684,101,1,
        0,0,0,685,686,5,122,0,0,686,687,3,50,25,0,687,688,5,9,0,0,688,691,
        3,22,11,0,689,692,3,104,52,0,690,692,3,52,26,0,691,689,1,0,0,0,691,
        690,1,0,0,0,692,693,1,0,0,0,693,691,1,0,0,0,693,694,1,0,0,0,694,
        103,1,0,0,0,695,696,5,123,0,0,696,702,5,253,0,0,697,698,5,124,0,
        0,698,702,5,253,0,0,699,700,5,125,0,0,700,702,3,100,50,0,701,695,
        1,0,0,0,701,697,1,0,0,0,701,699,1,0,0,0,702,105,1,0,0,0,703,704,
        5,126,0,0,704,707,3,50,25,0,705,708,3,108,54,0,706,708,3,52,26,0,
        707,705,1,0,0,0,707,706,1,0,0,0,708,709,1,0,0,0,709,707,1,0,0,0,
        709,710,1,0,0,0,710,107,1,0,0,0,711,712,5,127,0,0,712,713,5,128,
        0,0,713,753,5,253,0,0,714,715,5,129,0,0,715,753,7,15,0,0,716,717,
        5,131,0,0,717,753,7,16,0,0,718,719,5,132,0,0,719,720,5,79,0,0,720,
        753,3,22,11,0,721,722,5,132,0,0,722,723,5,133,0,0,723,753,5,134,
        0,0,724,725,5,135,0,0,725,753,3,110,55,0,726,727,5,136,0,0,727,728,
        5,79,0,0,728,753,3,110,55,0,729,730,5,137,0,0,730,735,3,50,25,0,
        731,732,5,25,0,0,732,734,3,50,25,0,733,731,1,0,0,0,734,737,1,0,0,
        0,735,733,1,0,0,0,735,736,1,0,0,0,736,753,1,0,0,0,737,735,1,0,0,
        0,738,744,5,138,0,0,739,740,5,253,0,0,740,741,5,7,0,0,741,745,3,
        16,8,0,742,745,3,100,50,0,743,745,5,52,0,0,744,739,1,0,0,0,744,742,
        1,0,0,0,744,743,1,0,0,0,745,753,1,0,0,0,746,747,5,139,0,0,747,750,
        5,96,0,0,748,749,5,140,0,0,749,751,5,141,0,0,750,748,1,0,0,0,750,
        751,1,0,0,0,751,753,1,0,0,0,752,711,1,0,0,0,752,714,1,0,0,0,752,
        716,1,0,0,0,752,718,1,0,0,0,752,721,1,0,0,0,752,724,1,0,0,0,752,
        726,1,0,0,0,752,729,1,0,0,0,752,738,1,0,0,0,752,746,1,0,0,0,753,
        109,1,0,0,0,754,767,5,52,0,0,755,756,5,115,0,0,756,757,5,142,0,0,
        757,767,3,50,25,0,758,763,3,22,11,0,759,760,5,25,0,0,760,762,3,22,
        11,0,761,759,1,0,0,0,762,765,1,0,0,0,763,761,1,0,0,0,763,764,1,0,
        0,0,764,767,1,0,0,0,765,763,1,0,0,0,766,754,1,0,0,0,766,755,1,0,
        0,0,766,758,1,0,0,0,767,111,1,0,0,0,768,769,5,143,0,0,769,770,3,
        50,25,0,770,771,5,79,0,0,771,775,3,22,11,0,772,774,3,52,26,0,773,
        772,1,0,0,0,774,777,1,0,0,0,775,773,1,0,0,0,775,776,1,0,0,0,776,
        778,1,0,0,0,777,775,1,0,0,0,778,782,5,4,0,0,779,781,3,116,58,0,780,
        779,1,0,0,0,781,784,1,0,0,0,782,780,1,0,0,0,782,783,1,0,0,0,783,
        785,1,0,0,0,784,782,1,0,0,0,785,786,5,5,0,0,786,113,1,0,0,0,787,
        788,5,144,0,0,788,792,3,50,25,0,789,791,3,52,26,0,790,789,1,0,0,
        0,791,794,1,0,0,0,792,790,1,0,0,0,792,793,1,0,0,0,793,795,1,0,0,
        0,794,792,1,0,0,0,795,800,5,4,0,0,796,799,3,112,56,0,797,799,3,114,
        57,0,798,796,1,0,0,0,798,797,1,0,0,0,799,802,1,0,0,0,800,798,1,0,
        0,0,800,801,1,0,0,0,801,803,1,0,0,0,802,800,1,0,0,0,803,804,5,5,
        0,0,804,115,1,0,0,0,805,806,5,145,0,0,806,807,3,50,25,0,807,808,
        5,79,0,0,808,812,3,22,11,0,809,811,3,52,26,0,810,809,1,0,0,0,811,
        814,1,0,0,0,812,810,1,0,0,0,812,813,1,0,0,0,813,815,1,0,0,0,814,
        812,1,0,0,0,815,819,5,4,0,0,816,818,3,116,58,0,817,816,1,0,0,0,818,
        821,1,0,0,0,819,817,1,0,0,0,819,820,1,0,0,0,820,822,1,0,0,0,821,
        819,1,0,0,0,822,823,5,5,0,0,823,872,1,0,0,0,824,825,5,146,0,0,825,
        826,3,50,25,0,826,827,5,64,0,0,827,831,5,147,0,0,828,830,3,52,26,
        0,829,828,1,0,0,0,830,833,1,0,0,0,831,829,1,0,0,0,831,832,1,0,0,
        0,832,834,1,0,0,0,833,831,1,0,0,0,834,838,5,4,0,0,835,837,3,118,
        59,0,836,835,1,0,0,0,837,840,1,0,0,0,838,836,1,0,0,0,838,839,1,0,
        0,0,839,841,1,0,0,0,840,838,1,0,0,0,841,842,5,5,0,0,842,872,1,0,
        0,0,843,844,5,144,0,0,844,848,3,50,25,0,845,847,3,52,26,0,846,845,
        1,0,0,0,847,850,1,0,0,0,848,846,1,0,0,0,848,849,1,0,0,0,849,851,
        1,0,0,0,850,848,1,0,0,0,851,855,5,4,0,0,852,854,3,116,58,0,853,852,
        1,0,0,0,854,857,1,0,0,0,855,853,1,0,0,0,855,856,1,0,0,0,856,858,
        1,0,0,0,857,855,1,0,0,0,858,859,5,5,0,0,859,872,1,0,0,0,860,861,
        5,148,0,0,861,862,5,79,0,0,862,866,3,22,11,0,863,865,3,52,26,0,864,
        863,1,0,0,0,865,868,1,0,0,0,866,864,1,0,0,0,866,867,1,0,0,0,867,
        872,1,0,0,0,868,866,1,0,0,0,869,870,5,149,0,0,870,872,3,50,25,0,
        871,805,1,0,0,0,871,824,1,0,0,0,871,843,1,0,0,0,871,860,1,0,0,0,
        871,869,1,0,0,0,872,117,1,0,0,0,873,874,5,150,0,0,874,875,3,50,25,
        0,875,876,5,79,0,0,876,880,3,22,11,0,877,879,3,52,26,0,878,877,1,
        0,0,0,879,882,1,0,0,0,880,878,1,0,0,0,880,881,1,0,0,0,881,883,1,
        0,0,0,882,880,1,0,0,0,883,887,5,4,0,0,884,886,3,116,58,0,885,884,
        1,0,0,0,886,889,1,0,0,0,887,885,1,0,0,0,887,888,1,0,0,0,888,890,
        1,0,0,0,889,887,1,0,0,0,890,891,5,5,0,0,891,119,1,0,0,0,892,893,
        5,151,0,0,893,894,3,50,25,0,894,895,5,9,0,0,895,896,3,50,25,0,896,
        897,7,7,0,0,897,898,3,50,25,0,898,121,1,0,0,0,899,900,5,152,0,0,
        900,906,3,50,25,0,901,902,5,9,0,0,902,903,3,50,25,0,903,904,5,73,
        0,0,904,905,3,50,25,0,905,907,1,0,0,0,906,901,1,0,0,0,906,907,1,
        0,0,0,907,912,1,0,0,0,908,911,3,124,62,0,909,911,3,52,26,0,910,908,
        1,0,0,0,910,909,1,0,0,0,911,914,1,0,0,0,912,910,1,0,0,0,912,913,
        1,0,0,0,913,123,1,0,0,0,914,912,1,0,0,0,915,941,3,78,39,0,916,917,
        5,153,0,0,917,918,3,32,16,0,918,919,5,145,0,0,919,920,3,30,15,0,
        920,941,1,0,0,0,921,922,5,43,0,0,922,941,3,50,25,0,923,924,5,154,
        0,0,924,927,5,155,0,0,925,926,5,156,0,0,926,928,3,50,25,0,927,925,
        1,0,0,0,927,928,1,0,0,0,928,941,1,0,0,0,929,930,5,157,0,0,930,931,
        3,30,15,0,931,932,5,68,0,0,932,935,3,50,25,0,933,934,5,156,0,0,934,
        936,3,50,25,0,935,933,1,0,0,0,935,936,1,0,0,0,936,941,1,0,0,0,937,
        938,7,17,0,0,938,939,5,79,0,0,939,941,3,88,44,0,940,915,1,0,0,0,
        940,916,1,0,0,0,940,921,1,0,0,0,940,923,1,0,0,0,940,929,1,0,0,0,
        940,937,1,0,0,0,941,125,1,0,0,0,942,943,5,158,0,0,943,948,3,50,25,
        0,944,947,3,128,64,0,945,947,3,52,26,0,946,944,1,0,0,0,946,945,1,
        0,0,0,947,950,1,0,0,0,948,946,1,0,0,0,948,949,1,0,0,0,949,127,1,
        0,0,0,950,948,1,0,0,0,951,961,3,78,39,0,952,953,5,159,0,0,953,954,
        5,133,0,0,954,961,3,50,25,0,955,956,5,44,0,0,956,961,7,18,0,0,957,
        958,7,17,0,0,958,959,5,79,0,0,959,961,3,88,44,0,960,951,1,0,0,0,
        960,952,1,0,0,0,960,955,1,0,0,0,960,957,1,0,0,0,961,129,1,0,0,0,
        962,963,5,160,0,0,963,964,3,50,25,0,964,965,5,9,0,0,965,966,3,50,
        25,0,966,967,5,46,0,0,967,968,5,79,0,0,968,973,3,92,46,0,969,970,
        5,25,0,0,970,972,3,92,46,0,971,969,1,0,0,0,972,975,1,0,0,0,973,971,
        1,0,0,0,973,974,1,0,0,0,974,131,1,0,0,0,975,973,1,0,0,0,976,977,
        5,94,0,0,977,978,5,64,0,0,978,979,3,50,25,0,979,980,5,9,0,0,980,
        985,3,50,25,0,981,982,5,25,0,0,982,984,3,50,25,0,983,981,1,0,0,0,
        984,987,1,0,0,0,985,983,1,0,0,0,985,986,1,0,0,0,986,133,1,0,0,0,
        987,985,1,0,0,0,988,990,3,136,68,0,989,988,1,0,0,0,990,993,1,0,0,
        0,991,989,1,0,0,0,991,992,1,0,0,0,992,994,1,0,0,0,993,991,1,0,0,
        0,994,995,5,0,0,1,995,135,1,0,0,0,996,997,5,161,0,0,997,1001,3,50,
        25,0,998,1000,3,138,69,0,999,998,1,0,0,0,1000,1003,1,0,0,0,1001,
        999,1,0,0,0,1001,1002,1,0,0,0,1002,137,1,0,0,0,1003,1001,1,0,0,0,
        1004,1005,5,250,0,0,1005,1006,3,44,22,0,1006,1007,5,7,0,0,1007,1008,
        3,16,8,0,1008,1020,1,0,0,0,1009,1010,5,250,0,0,1010,1020,5,253,0,
        0,1011,1012,5,250,0,0,1012,1020,7,19,0,0,1013,1014,7,20,0,0,1014,
        1020,3,140,70,0,1015,1016,5,250,0,0,1016,1020,3,142,71,0,1017,1018,
        5,250,0,0,1018,1020,5,52,0,0,1019,1004,1,0,0,0,1019,1009,1,0,0,0,
        1019,1011,1,0,0,0,1019,1013,1,0,0,0,1019,1015,1,0,0,0,1019,1017,
        1,0,0,0,1020,139,1,0,0,0,1021,1033,5,253,0,0,1022,1023,5,250,0,0,
        1023,1024,5,250,0,0,1024,1029,5,250,0,0,1025,1026,5,25,0,0,1026,
        1028,5,250,0,0,1027,1025,1,0,0,0,1028,1031,1,0,0,0,1029,1027,1,0,
        0,0,1029,1030,1,0,0,0,1030,1033,1,0,0,0,1031,1029,1,0,0,0,1032,1021,
        1,0,0,0,1032,1022,1,0,0,0,1033,141,1,0,0,0,1034,1035,5,162,0,0,1035,
        1044,5,4,0,0,1036,1041,3,144,72,0,1037,1038,5,25,0,0,1038,1040,3,
        144,72,0,1039,1037,1,0,0,0,1040,1043,1,0,0,0,1041,1039,1,0,0,0,1041,
        1042,1,0,0,0,1042,1045,1,0,0,0,1043,1041,1,0,0,0,1044,1036,1,0,0,
        0,1044,1045,1,0,0,0,1045,1046,1,0,0,0,1046,1047,5,5,0,0,1047,143,
        1,0,0,0,1048,1049,8,21,0,0,1049,1050,5,9,0,0,1050,1051,3,146,73,
        0,1051,145,1,0,0,0,1052,1054,5,250,0,0,1053,1055,7,22,0,0,1054,1053,
        1,0,0,0,1054,1055,1,0,0,0,1055,1057,1,0,0,0,1056,1058,5,253,0,0,
        1057,1056,1,0,0,0,1057,1058,1,0,0,0,1058,1077,1,0,0,0,1059,1077,
        5,253,0,0,1060,1077,7,19,0,0,1061,1077,3,30,15,0,1062,1077,3,142,
        71,0,1063,1072,5,4,0,0,1064,1069,3,146,73,0,1065,1066,5,25,0,0,1066,
        1068,3,146,73,0,1067,1065,1,0,0,0,1068,1071,1,0,0,0,1069,1067,1,
        0,0,0,1069,1070,1,0,0,0,1070,1073,1,0,0,0,1071,1069,1,0,0,0,1072,
        1064,1,0,0,0,1072,1073,1,0,0,0,1073,1074,1,0,0,0,1074,1077,5,5,0,
        0,1075,1077,7,23,0,0,1076,1052,1,0,0,0,1076,1059,1,0,0,0,1076,1060,
        1,0,0,0,1076,1061,1,0,0,0,1076,1062,1,0,0,0,1076,1063,1,0,0,0,1076,
        1075,1,0,0,0,1077,147,1,0,0,0,1078,1079,7,24,0,0,1079,149,1,0,0,
        0,1080,1081,7,25,0,0,1081,151,1,0,0,0,1082,1083,7,26,0,0,1083,153,
        1,0,0,0,111,158,161,165,167,177,186,193,200,210,217,230,239,246,
        249,255,263,271,291,305,307,318,328,339,344,353,359,366,379,387,
        401,412,415,418,433,450,452,467,473,475,490,502,508,512,514,524,
        540,556,568,576,587,590,601,605,614,616,639,642,644,651,659,676,
        678,691,693,701,707,709,735,744,750,752,763,766,775,782,792,798,
        800,812,819,831,838,848,855,866,871,880,887,906,910,912,927,935,
        940,946,948,960,973,985,991,1001,1019,1029,1032,1041,1044,1054,1057,
        1069,1072,1076
    ];

    private static __ATN: antlr.ATN;
    public static get _ATN(): antlr.ATN {
        if (!PplParser.__ATN) {
            PplParser.__ATN = new antlr.ATNDeserializer().deserialize(PplParser._serializedATN);
        }

        return PplParser.__ATN;
    }


    private static readonly vocabulary = new antlr.Vocabulary(PplParser.literalNames, PplParser.symbolicNames, []);

    public override get vocabulary(): antlr.Vocabulary {
        return PplParser.vocabulary;
    }

    private static readonly decisionsToDFA = PplParser._ATN.decisionToState.map( (ds: antlr.DecisionState, index: number) => new antlr.DFA(ds, index) );
}

export class ProgramContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public NUMBER(): antlr.TerminalNode {
        return this.getToken(PplParser.NUMBER, 0)!;
    }
    public libraryDefinition(): LibraryDefinitionContext {
        return this.getRuleContext(0, LibraryDefinitionContext)!;
    }
    public EOF(): antlr.TerminalNode {
        return this.getToken(PplParser.EOF, 0)!;
    }
    public rationaleClause(): RationaleClauseContext | null {
        return this.getRuleContext(0, RationaleClauseContext);
    }
    public statement(): StatementContext[];
    public statement(i: number): StatementContext | null;
    public statement(i?: number): StatementContext[] | StatementContext | null {
        if (i === undefined) {
            return this.getRuleContexts(StatementContext);
        }

        return this.getRuleContext(i, StatementContext);
    }
    public definitionsSection(): DefinitionsSectionContext[];
    public definitionsSection(i: number): DefinitionsSectionContext | null;
    public definitionsSection(i?: number): DefinitionsSectionContext[] | DefinitionsSectionContext | null {
        if (i === undefined) {
            return this.getRuleContexts(DefinitionsSectionContext);
        }

        return this.getRuleContext(i, DefinitionsSectionContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_program;
    }
}


export class DefinitionsSectionContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public statement(): StatementContext[];
    public statement(i: number): StatementContext | null;
    public statement(i?: number): StatementContext[] | StatementContext | null {
        if (i === undefined) {
            return this.getRuleContexts(StatementContext);
        }

        return this.getRuleContext(i, StatementContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_definitionsSection;
    }
}


export class StatementContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public codesystemDefinition(): CodesystemDefinitionContext | null {
        return this.getRuleContext(0, CodesystemDefinitionContext);
    }
    public annotation(): AnnotationContext[];
    public annotation(i: number): AnnotationContext | null;
    public annotation(i?: number): AnnotationContext[] | AnnotationContext | null {
        if (i === undefined) {
            return this.getRuleContexts(AnnotationContext);
        }

        return this.getRuleContext(i, AnnotationContext);
    }
    public valuesetDefinition(): ValuesetDefinitionContext | null {
        return this.getRuleContext(0, ValuesetDefinitionContext);
    }
    public expansionDeclaration(): ExpansionDeclarationContext | null {
        return this.getRuleContext(0, ExpansionDeclarationContext);
    }
    public citationDeclaration(): CitationDeclarationContext | null {
        return this.getRuleContext(0, CitationDeclarationContext);
    }
    public periodDeclaration(): PeriodDeclarationContext | null {
        return this.getRuleContext(0, PeriodDeclarationContext);
    }
    public evidenceDeclaration(): EvidenceDeclarationContext | null {
        return this.getRuleContext(0, EvidenceDeclarationContext);
    }
    public applicabilityDeclaration(): ApplicabilityDeclarationContext | null {
        return this.getRuleContext(0, ApplicabilityDeclarationContext);
    }
    public expressionDefinition(): ExpressionDefinitionContext | null {
        return this.getRuleContext(0, ExpressionDefinitionContext);
    }
    public undecidedDeclaration(): UndecidedDeclarationContext | null {
        return this.getRuleContext(0, UndecidedDeclarationContext);
    }
    public findingDeclaration(): FindingDeclarationContext | null {
        return this.getRuleContext(0, FindingDeclarationContext);
    }
    public recommendationDeclaration(): RecommendationDeclarationContext | null {
        return this.getRuleContext(0, RecommendationDeclarationContext);
    }
    public coversDeclaration(): CoversDeclarationContext | null {
        return this.getRuleContext(0, CoversDeclarationContext);
    }
    public rootDeclaration(): RootDeclarationContext | null {
        return this.getRuleContext(0, RootDeclarationContext);
    }
    public rootGroup(): RootGroupContext | null {
        return this.getRuleContext(0, RootGroupContext);
    }
    public sequenceDeclaration(): SequenceDeclarationContext | null {
        return this.getRuleContext(0, SequenceDeclarationContext);
    }
    public readingDeclaration(): ReadingDeclarationContext | null {
        return this.getRuleContext(0, ReadingDeclarationContext);
    }
    public eventDeclaration(): EventDeclarationContext | null {
        return this.getRuleContext(0, EventDeclarationContext);
    }
    public knownDeclaration(): KnownDeclarationContext | null {
        return this.getRuleContext(0, KnownDeclarationContext);
    }
    public onlyOneDeclaration(): OnlyOneDeclarationContext | null {
        return this.getRuleContext(0, OnlyOneDeclarationContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_statement;
    }
}


export class LibraryDefinitionContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public qualifiedIdentifier(): QualifiedIdentifierContext {
        return this.getRuleContext(0, QualifiedIdentifierContext)!;
    }
    public versionSpecifier(): VersionSpecifierContext | null {
        return this.getRuleContext(0, VersionSpecifierContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_libraryDefinition;
    }
}


export class CodesystemDefinitionContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public codesystemId(): CodesystemIdContext {
        return this.getRuleContext(0, CodesystemIdContext)!;
    }
    public versionSpecifier(): VersionSpecifierContext | null {
        return this.getRuleContext(0, VersionSpecifierContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_codesystemDefinition;
    }
}


export class ValuesetDefinitionContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public valuesetId(): ValuesetIdContext {
        return this.getRuleContext(0, ValuesetIdContext)!;
    }
    public versionSpecifier(): VersionSpecifierContext | null {
        return this.getRuleContext(0, VersionSpecifierContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_valuesetDefinition;
    }
}


export class CodesystemIdContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public STRING(): antlr.TerminalNode {
        return this.getToken(PplParser.STRING, 0)!;
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_codesystemId;
    }
}


export class ValuesetIdContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public STRING(): antlr.TerminalNode {
        return this.getToken(PplParser.STRING, 0)!;
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_valuesetId;
    }
}


export class VersionSpecifierContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public STRING(): antlr.TerminalNode {
        return this.getToken(PplParser.STRING, 0)!;
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_versionSpecifier;
    }
}


export class CodeIdContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public STRING(): antlr.TerminalNode {
        return this.getToken(PplParser.STRING, 0)!;
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_codeId;
    }
}


export class ExpressionDefinitionContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public expression(): ExpressionContext {
        return this.getRuleContext(0, ExpressionContext)!;
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_expressionDefinition;
    }
}


export class ExpressionContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_expression;
    }
    public override copyFrom(ctx: ExpressionContext): void {
        super.copyFrom(ctx);
    }
}
export class TermExpressionContext extends ExpressionContext {
    public constructor(ctx: ExpressionContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public expressionTerm(): ExpressionTermContext {
        return this.getRuleContext(0, ExpressionTermContext)!;
    }
}
export class NotExpressionContext extends ExpressionContext {
    public constructor(ctx: ExpressionContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public expression(): ExpressionContext {
        return this.getRuleContext(0, ExpressionContext)!;
    }
}
export class UndecidedExpressionContext extends ExpressionContext {
    public constructor(ctx: ExpressionContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public undecidedReference(): UndecidedReferenceContext {
        return this.getRuleContext(0, UndecidedReferenceContext)!;
    }
}
export class InequalityExpressionContext extends ExpressionContext {
    public constructor(ctx: ExpressionContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public expression(): ExpressionContext[];
    public expression(i: number): ExpressionContext | null;
    public expression(i?: number): ExpressionContext[] | ExpressionContext | null {
        if (i === undefined) {
            return this.getRuleContexts(ExpressionContext);
        }

        return this.getRuleContext(i, ExpressionContext);
    }
}
export class MembershipExpressionContext extends ExpressionContext {
    public constructor(ctx: ExpressionContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public expression(): ExpressionContext[];
    public expression(i: number): ExpressionContext | null;
    public expression(i?: number): ExpressionContext[] | ExpressionContext | null {
        if (i === undefined) {
            return this.getRuleContexts(ExpressionContext);
        }

        return this.getRuleContext(i, ExpressionContext);
    }
}
export class AndExpressionContext extends ExpressionContext {
    public constructor(ctx: ExpressionContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public expression(): ExpressionContext[];
    public expression(i: number): ExpressionContext | null;
    public expression(i?: number): ExpressionContext[] | ExpressionContext | null {
        if (i === undefined) {
            return this.getRuleContexts(ExpressionContext);
        }

        return this.getRuleContext(i, ExpressionContext);
    }
}
export class OrExpressionContext extends ExpressionContext {
    public constructor(ctx: ExpressionContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public expression(): ExpressionContext[];
    public expression(i: number): ExpressionContext | null;
    public expression(i?: number): ExpressionContext[] | ExpressionContext | null {
        if (i === undefined) {
            return this.getRuleContexts(ExpressionContext);
        }

        return this.getRuleContext(i, ExpressionContext);
    }
}


export class ExpressionTermContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_expressionTerm;
    }
    public override copyFrom(ctx: ExpressionTermContext): void {
        super.copyFrom(ctx);
    }
}
export class TermExpressionTermContext extends ExpressionTermContext {
    public constructor(ctx: ExpressionTermContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public term(): TermContext {
        return this.getRuleContext(0, TermContext)!;
    }
}
export class InvocationExpressionTermContext extends ExpressionTermContext {
    public constructor(ctx: ExpressionTermContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public expressionTerm(): ExpressionTermContext {
        return this.getRuleContext(0, ExpressionTermContext)!;
    }
    public qualifiedInvocation(): QualifiedInvocationContext {
        return this.getRuleContext(0, QualifiedInvocationContext)!;
    }
}


export class TermContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_term;
    }
    public override copyFrom(ctx: TermContext): void {
        super.copyFrom(ctx);
    }
}
export class InvocationTermContext extends TermContext {
    public constructor(ctx: TermContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public invocation(): InvocationContext {
        return this.getRuleContext(0, InvocationContext)!;
    }
}
export class LiteralTermContext extends TermContext {
    public constructor(ctx: TermContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public literal(): LiteralContext {
        return this.getRuleContext(0, LiteralContext)!;
    }
}
export class IntervalSelectorTermContext extends TermContext {
    public constructor(ctx: TermContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public intervalSelector(): IntervalSelectorContext {
        return this.getRuleContext(0, IntervalSelectorContext)!;
    }
}
export class ParenthesizedTermContext extends TermContext {
    public constructor(ctx: TermContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public expression(): ExpressionContext {
        return this.getRuleContext(0, ExpressionContext)!;
    }
}


export class IntervalSelectorContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public expression(): ExpressionContext[];
    public expression(i: number): ExpressionContext | null;
    public expression(i?: number): ExpressionContext[] | ExpressionContext | null {
        if (i === undefined) {
            return this.getRuleContexts(ExpressionContext);
        }

        return this.getRuleContext(i, ExpressionContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_intervalSelector;
    }
}


export class QuantityContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public NUMBER(): antlr.TerminalNode {
        return this.getToken(PplParser.NUMBER, 0)!;
    }
    public unit(): UnitContext | null {
        return this.getRuleContext(0, UnitContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_quantity;
    }
}


export class UnitContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public dateTimePrecision(): DateTimePrecisionContext | null {
        return this.getRuleContext(0, DateTimePrecisionContext);
    }
    public pluralDateTimePrecision(): PluralDateTimePrecisionContext | null {
        return this.getRuleContext(0, PluralDateTimePrecisionContext);
    }
    public STRING(): antlr.TerminalNode | null {
        return this.getToken(PplParser.STRING, 0);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_unit;
    }
}


export class DateTimePrecisionContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_dateTimePrecision;
    }
}


export class PluralDateTimePrecisionContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_pluralDateTimePrecision;
    }
}


export class QualifiedInvocationContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_qualifiedInvocation;
    }
    public override copyFrom(ctx: QualifiedInvocationContext): void {
        super.copyFrom(ctx);
    }
}
export class QualifiedMemberInvocationContext extends QualifiedInvocationContext {
    public constructor(ctx: QualifiedInvocationContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public referentialIdentifier(): ReferentialIdentifierContext | null {
        return this.getRuleContext(0, ReferentialIdentifierContext);
    }
}


export class InvocationContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_invocation;
    }
    public override copyFrom(ctx: InvocationContext): void {
        super.copyFrom(ctx);
    }
}
export class MemberInvocationContext extends InvocationContext {
    public constructor(ctx: InvocationContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public referentialIdentifier(): ReferentialIdentifierContext {
        return this.getRuleContext(0, ReferentialIdentifierContext)!;
    }
}


export class LiteralContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_literal;
    }
    public override copyFrom(ctx: LiteralContext): void {
        super.copyFrom(ctx);
    }
}
export class BooleanLiteralContext extends LiteralContext {
    public constructor(ctx: LiteralContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
}
export class QuantityLiteralContext extends LiteralContext {
    public constructor(ctx: LiteralContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public quantity(): QuantityContext {
        return this.getRuleContext(0, QuantityContext)!;
    }
}


export class QualifiedIdentifierContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public qualifier(): QualifierContext[];
    public qualifier(i: number): QualifierContext | null;
    public qualifier(i?: number): QualifierContext[] | QualifierContext | null {
        if (i === undefined) {
            return this.getRuleContexts(QualifierContext);
        }

        return this.getRuleContext(i, QualifierContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_qualifiedIdentifier;
    }
}


export class QualifierContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_qualifier;
    }
}


export class ReferentialIdentifierContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_referentialIdentifier;
    }
}


export class IdentifierContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public IDENTIFIER(): antlr.TerminalNode | null {
        return this.getToken(PplParser.IDENTIFIER, 0);
    }
    public DELIMITEDIDENTIFIER(): antlr.TerminalNode | null {
        return this.getToken(PplParser.DELIMITEDIDENTIFIER, 0);
    }
    public QUOTEDIDENTIFIER(): antlr.TerminalNode | null {
        return this.getToken(PplParser.QUOTEDIDENTIFIER, 0);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_identifier;
    }
}


export class AnnotationContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public citesClause(): CitesClauseContext | null {
        return this.getRuleContext(0, CitesClauseContext);
    }
    public rationaleClause(): RationaleClauseContext | null {
        return this.getRuleContext(0, RationaleClauseContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_annotation;
    }
}


export class CitesClauseContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext[];
    public identifier(i: number): IdentifierContext | null;
    public identifier(i?: number): IdentifierContext[] | IdentifierContext | null {
        if (i === undefined) {
            return this.getRuleContexts(IdentifierContext);
        }

        return this.getRuleContext(i, IdentifierContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_citesClause;
    }
}


export class RationaleClauseContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public STRING(): antlr.TerminalNode {
        return this.getToken(PplParser.STRING, 0)!;
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_rationaleClause;
    }
}


export class ExpansionDeclarationContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext[];
    public identifier(i: number): IdentifierContext | null;
    public identifier(i?: number): IdentifierContext[] | IdentifierContext | null {
        if (i === undefined) {
            return this.getRuleContexts(IdentifierContext);
        }

        return this.getRuleContext(i, IdentifierContext);
    }
    public expansionCode(): ExpansionCodeContext[];
    public expansionCode(i: number): ExpansionCodeContext | null;
    public expansionCode(i?: number): ExpansionCodeContext[] | ExpansionCodeContext | null {
        if (i === undefined) {
            return this.getRuleContexts(ExpansionCodeContext);
        }

        return this.getRuleContext(i, ExpansionCodeContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_expansionDeclaration;
    }
}


export class ExpansionCodeContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public codeId(): CodeIdContext {
        return this.getRuleContext(0, CodeIdContext)!;
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_expansionCode;
    }
}


export class CoversDeclarationContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public STRING(): antlr.TerminalNode {
        return this.getToken(PplParser.STRING, 0)!;
    }
    public NUMBER(): antlr.TerminalNode[];
    public NUMBER(i: number): antlr.TerminalNode | null;
    public NUMBER(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(PplParser.NUMBER);
    	} else {
    		return this.getToken(PplParser.NUMBER, i);
    	}
    }
    public notARule(): NotARuleContext[];
    public notARule(i: number): NotARuleContext | null;
    public notARule(i?: number): NotARuleContext[] | NotARuleContext | null {
        if (i === undefined) {
            return this.getRuleContexts(NotARuleContext);
        }

        return this.getRuleContext(i, NotARuleContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_coversDeclaration;
    }
}


export class NotARuleContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public NUMBER(): antlr.TerminalNode[];
    public NUMBER(i: number): antlr.TerminalNode | null;
    public NUMBER(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(PplParser.NUMBER);
    	} else {
    		return this.getToken(PplParser.NUMBER, i);
    	}
    }
    public STRING(): antlr.TerminalNode {
        return this.getToken(PplParser.STRING, 0)!;
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_notARule;
    }
}


export class CitationDeclarationContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public citationClause(): CitationClauseContext[];
    public citationClause(i: number): CitationClauseContext | null;
    public citationClause(i?: number): CitationClauseContext[] | CitationClauseContext | null {
        if (i === undefined) {
            return this.getRuleContexts(CitationClauseContext);
        }

        return this.getRuleContext(i, CitationClauseContext);
    }
    public annotation(): AnnotationContext[];
    public annotation(i: number): AnnotationContext | null;
    public annotation(i?: number): AnnotationContext[] | AnnotationContext | null {
        if (i === undefined) {
            return this.getRuleContexts(AnnotationContext);
        }

        return this.getRuleContext(i, AnnotationContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_citationDeclaration;
    }
}


export class CitationClauseContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_citationClause;
    }
    public override copyFrom(ctx: CitationClauseContext): void {
        super.copyFrom(ctx);
    }
}
export class CitationFileContext extends CitationClauseContext {
    public constructor(ctx: CitationClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public STRING(): antlr.TerminalNode {
        return this.getToken(PplParser.STRING, 0)!;
    }
}
export class CitationSha256Context extends CitationClauseContext {
    public constructor(ctx: CitationClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public STRING(): antlr.TerminalNode {
        return this.getToken(PplParser.STRING, 0)!;
    }
}
export class CitationLinesContext extends CitationClauseContext {
    public constructor(ctx: CitationClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public NUMBER(): antlr.TerminalNode[];
    public NUMBER(i: number): antlr.TerminalNode | null;
    public NUMBER(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(PplParser.NUMBER);
    	} else {
    		return this.getToken(PplParser.NUMBER, i);
    	}
    }
}
export class CitationQuoteContext extends CitationClauseContext {
    public constructor(ctx: CitationClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public NUMBER(): antlr.TerminalNode {
        return this.getToken(PplParser.NUMBER, 0)!;
    }
    public STRING(): antlr.TerminalNode {
        return this.getToken(PplParser.STRING, 0)!;
    }
}


export class PeriodDeclarationContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public periodClause(): PeriodClauseContext[];
    public periodClause(i: number): PeriodClauseContext | null;
    public periodClause(i?: number): PeriodClauseContext[] | PeriodClauseContext | null {
        if (i === undefined) {
            return this.getRuleContexts(PeriodClauseContext);
        }

        return this.getRuleContext(i, PeriodClauseContext);
    }
    public annotation(): AnnotationContext[];
    public annotation(i: number): AnnotationContext | null;
    public annotation(i?: number): AnnotationContext[] | AnnotationContext | null {
        if (i === undefined) {
            return this.getRuleContexts(AnnotationContext);
        }

        return this.getRuleContext(i, AnnotationContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_periodDeclaration;
    }
}


export class PeriodClauseContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_periodClause;
    }
    public override copyFrom(ctx: PeriodClauseContext): void {
        super.copyFrom(ctx);
    }
}
export class PeriodOneForEachContext extends PeriodClauseContext {
    public constructor(ctx: PeriodClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
}
export class PeriodStartsContext extends PeriodClauseContext {
    public constructor(ctx: PeriodClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public identifier(): IdentifierContext[];
    public identifier(i: number): IdentifierContext | null;
    public identifier(i?: number): IdentifierContext[] | IdentifierContext | null {
        if (i === undefined) {
            return this.getRuleContexts(IdentifierContext);
        }

        return this.getRuleContext(i, IdentifierContext);
    }
    public quantity(): QuantityContext | null {
        return this.getRuleContext(0, QuantityContext);
    }
}
export class PeriodEndsContext extends PeriodClauseContext {
    public constructor(ctx: PeriodClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
}
export class PeriodLastsContext extends PeriodClauseContext {
    public constructor(ctx: PeriodClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public quantity(): QuantityContext {
        return this.getRuleContext(0, QuantityContext)!;
    }
}
export class PeriodCheckVisitsContext extends PeriodClauseContext {
    public constructor(ctx: PeriodClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
}


export class EvidenceDeclarationContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public undecidedReference(): UndecidedReferenceContext | null {
        return this.getRuleContext(0, UndecidedReferenceContext);
    }
    public evidenceClause(): EvidenceClauseContext[];
    public evidenceClause(i: number): EvidenceClauseContext | null;
    public evidenceClause(i?: number): EvidenceClauseContext[] | EvidenceClauseContext | null {
        if (i === undefined) {
            return this.getRuleContexts(EvidenceClauseContext);
        }

        return this.getRuleContext(i, EvidenceClauseContext);
    }
    public annotation(): AnnotationContext[];
    public annotation(i: number): AnnotationContext | null;
    public annotation(i?: number): AnnotationContext[] | AnnotationContext | null {
        if (i === undefined) {
            return this.getRuleContexts(AnnotationContext);
        }

        return this.getRuleContext(i, AnnotationContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_evidenceDeclaration;
    }
}


export class EvidenceClauseContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_evidenceClause;
    }
    public override copyFrom(ctx: EvidenceClauseContext): void {
        super.copyFrom(ctx);
    }
}
export class EvidenceSelectionContext extends EvidenceClauseContext {
    public constructor(ctx: EvidenceClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public selectionClause(): SelectionClauseContext {
        return this.getRuleContext(0, SelectionClauseContext)!;
    }
}
export class EvidenceEstablishedContext extends EvidenceClauseContext {
    public constructor(ctx: EvidenceClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public criterion(): CriterionContext {
        return this.getRuleContext(0, CriterionContext)!;
    }
}
export class EvidenceRefutedContext extends EvidenceClauseContext {
    public constructor(ctx: EvidenceClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public criterion(): CriterionContext {
        return this.getRuleContext(0, CriterionContext)!;
    }
}


export class SelectionClauseContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_selectionClause;
    }
    public override copyFrom(ctx: SelectionClauseContext): void {
        super.copyFrom(ctx);
    }
}
export class SelectPolicyContext extends SelectionClauseContext {
    public constructor(ctx: SelectionClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public STRING(): antlr.TerminalNode {
        return this.getToken(PplParser.STRING, 0)!;
    }
    public versionSpecifier(): VersionSpecifierContext {
        return this.getRuleContext(0, VersionSpecifierContext)!;
    }
}
export class SelectRecordsContext extends SelectionClauseContext {
    public constructor(ctx: SelectionClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public STRING(): antlr.TerminalNode {
        return this.getToken(PplParser.STRING, 0)!;
    }
    public versionSpecifier(): VersionSpecifierContext {
        return this.getRuleContext(0, VersionSpecifierContext)!;
    }
}
export class SelectSourcesContext extends SelectionClauseContext {
    public constructor(ctx: SelectionClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public STRING(): antlr.TerminalNode[];
    public STRING(i: number): antlr.TerminalNode | null;
    public STRING(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(PplParser.STRING);
    	} else {
    		return this.getToken(PplParser.STRING, i);
    	}
    }
}
export class SelectConceptContext extends SelectionClauseContext {
    public constructor(ctx: SelectionClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
}
export class SelectCorrectionsContext extends SelectionClauseContext {
    public constructor(ctx: SelectionClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public STRING(): antlr.TerminalNode {
        return this.getToken(PplParser.STRING, 0)!;
    }
    public versionSpecifier(): VersionSpecifierContext {
        return this.getRuleContext(0, VersionSpecifierContext)!;
    }
}
export class SelectAdmitContext extends SelectionClauseContext {
    public constructor(ctx: SelectionClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public admitRule(): AdmitRuleContext[];
    public admitRule(i: number): AdmitRuleContext | null;
    public admitRule(i?: number): AdmitRuleContext[] | AdmitRuleContext | null {
        if (i === undefined) {
            return this.getRuleContexts(AdmitRuleContext);
        }

        return this.getRuleContext(i, AdmitRuleContext);
    }
}
export class SelectCurrentContext extends SelectionClauseContext {
    public constructor(ctx: SelectionClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public quantity(): QuantityContext {
        return this.getRuleContext(0, QuantityContext)!;
    }
}
export class SelectCountsFromContext extends SelectionClauseContext {
    public constructor(ctx: SelectionClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public quantity(): QuantityContext {
        return this.getRuleContext(0, QuantityContext)!;
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public countsWhenMissing(): CountsWhenMissingContext | null {
        return this.getRuleContext(0, CountsWhenMissingContext);
    }
}
export class SelectNotWithinContext extends SelectionClauseContext {
    public constructor(ctx: SelectionClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public quantity(): QuantityContext {
        return this.getRuleContext(0, QuantityContext)!;
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public countsWhenMissing(): CountsWhenMissingContext | null {
        return this.getRuleContext(0, CountsWhenMissingContext);
    }
}
export class SelectUseContext extends SelectionClauseContext {
    public constructor(ctx: SelectionClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public usePair(): UsePairContext[];
    public usePair(i: number): UsePairContext | null;
    public usePair(i?: number): UsePairContext[] | UsePairContext | null {
        if (i === undefined) {
            return this.getRuleContexts(UsePairContext);
        }

        return this.getRuleContext(i, UsePairContext);
    }
}
export class SelectAskContext extends SelectionClauseContext {
    public constructor(ctx: SelectionClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public STRING(): antlr.TerminalNode[];
    public STRING(i: number): antlr.TerminalNode | null;
    public STRING(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(PplParser.STRING);
    	} else {
    		return this.getToken(PplParser.STRING, i);
    	}
    }
    public settlesClause(): SettlesClauseContext | null {
        return this.getRuleContext(0, SettlesClauseContext);
    }
}
export class SelectDuringContext extends SelectionClauseContext {
    public constructor(ctx: SelectionClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public quantity(): QuantityContext | null {
        return this.getRuleContext(0, QuantityContext);
    }
}


export class CountsWhenMissingContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_countsWhenMissing;
    }
}


export class UsePairContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public useClass(): UseClassContext[];
    public useClass(i: number): UseClassContext | null;
    public useClass(i?: number): UseClassContext[] | UseClassContext | null {
        if (i === undefined) {
            return this.getRuleContexts(UseClassContext);
        }

        return this.getRuleContext(i, UseClassContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_usePair;
    }
}


export class UseClassContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_useClass;
    }
}


export class AdmitRuleContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_admitRule;
    }
    public override copyFrom(ctx: AdmitRuleContext): void {
        super.copyFrom(ctx);
    }
}
export class AdmitEpisodeContext extends AdmitRuleContext {
    public constructor(ctx: AdmitRuleContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
}
export class AdmitEncounterContext extends AdmitRuleContext {
    public constructor(ctx: AdmitRuleContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
}
export class AdmitKindContext extends AdmitRuleContext {
    public constructor(ctx: AdmitRuleContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public STRING(): antlr.TerminalNode[];
    public STRING(i: number): antlr.TerminalNode | null;
    public STRING(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(PplParser.STRING);
    	} else {
    		return this.getToken(PplParser.STRING, i);
    	}
    }
}


export class CriterionContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext | null {
        return this.getRuleContext(0, IdentifierContext);
    }
    public STRING(): antlr.TerminalNode | null {
        return this.getToken(PplParser.STRING, 0);
    }
    public undecidedReference(): UndecidedReferenceContext | null {
        return this.getRuleContext(0, UndecidedReferenceContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_criterion;
    }
}


export class SettlesClauseContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public settledCause(): SettledCauseContext[];
    public settledCause(i: number): SettledCauseContext | null;
    public settledCause(i?: number): SettledCauseContext[] | SettledCauseContext | null {
        if (i === undefined) {
            return this.getRuleContexts(SettledCauseContext);
        }

        return this.getRuleContext(i, SettledCauseContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_settlesClause;
    }
}


export class SettledCauseContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_settledCause;
    }
}


export class ApplicabilityDeclarationContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public expression(): ExpressionContext {
        return this.getRuleContext(0, ExpressionContext)!;
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_applicabilityDeclaration;
    }
}


export class UndecidedDeclarationContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public undecidedType(): UndecidedTypeContext {
        return this.getRuleContext(0, UndecidedTypeContext)!;
    }
    public STRING(): antlr.TerminalNode[];
    public STRING(i: number): antlr.TerminalNode | null;
    public STRING(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(PplParser.STRING);
    	} else {
    		return this.getToken(PplParser.STRING, i);
    	}
    }
    public annotation(): AnnotationContext[];
    public annotation(i: number): AnnotationContext | null;
    public annotation(i?: number): AnnotationContext[] | AnnotationContext | null {
        if (i === undefined) {
            return this.getRuleContexts(AnnotationContext);
        }

        return this.getRuleContext(i, AnnotationContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_undecidedDeclaration;
    }
}


export class UndecidedTypeContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_undecidedType;
    }
}


export class UndecidedReferenceContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_undecidedReference;
    }
}


export class FindingDeclarationContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public expression(): ExpressionContext {
        return this.getRuleContext(0, ExpressionContext)!;
    }
    public findingClause(): FindingClauseContext[];
    public findingClause(i: number): FindingClauseContext | null;
    public findingClause(i?: number): FindingClauseContext[] | FindingClauseContext | null {
        if (i === undefined) {
            return this.getRuleContexts(FindingClauseContext);
        }

        return this.getRuleContext(i, FindingClauseContext);
    }
    public annotation(): AnnotationContext[];
    public annotation(i: number): AnnotationContext | null;
    public annotation(i?: number): AnnotationContext[] | AnnotationContext | null {
        if (i === undefined) {
            return this.getRuleContexts(AnnotationContext);
        }

        return this.getRuleContext(i, AnnotationContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_findingDeclaration;
    }
}


export class FindingClauseContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_findingClause;
    }
    public override copyFrom(ctx: FindingClauseContext): void {
        super.copyFrom(ctx);
    }
}
export class FindingLabelContext extends FindingClauseContext {
    public constructor(ctx: FindingClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public STRING(): antlr.TerminalNode {
        return this.getToken(PplParser.STRING, 0)!;
    }
}
export class FindingHeadingContext extends FindingClauseContext {
    public constructor(ctx: FindingClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public STRING(): antlr.TerminalNode {
        return this.getToken(PplParser.STRING, 0)!;
    }
}
export class FindingUrgencyContext extends FindingClauseContext {
    public constructor(ctx: FindingClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public undecidedReference(): UndecidedReferenceContext {
        return this.getRuleContext(0, UndecidedReferenceContext)!;
    }
}


export class RecommendationDeclarationContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public recommendationClause(): RecommendationClauseContext[];
    public recommendationClause(i: number): RecommendationClauseContext | null;
    public recommendationClause(i?: number): RecommendationClauseContext[] | RecommendationClauseContext | null {
        if (i === undefined) {
            return this.getRuleContexts(RecommendationClauseContext);
        }

        return this.getRuleContext(i, RecommendationClauseContext);
    }
    public annotation(): AnnotationContext[];
    public annotation(i: number): AnnotationContext | null;
    public annotation(i?: number): AnnotationContext[] | AnnotationContext | null {
        if (i === undefined) {
            return this.getRuleContexts(AnnotationContext);
        }

        return this.getRuleContext(i, AnnotationContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_recommendationDeclaration;
    }
}


export class RecommendationClauseContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_recommendationClause;
    }
    public override copyFrom(ctx: RecommendationClauseContext): void {
        super.copyFrom(ctx);
    }
}
export class RecommendationActionContext extends RecommendationClauseContext {
    public constructor(ctx: RecommendationClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public STRING(): antlr.TerminalNode {
        return this.getToken(PplParser.STRING, 0)!;
    }
}
export class RecommendationDirectionContext extends RecommendationClauseContext {
    public constructor(ctx: RecommendationClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
}
export class RecommendationStrengthContext extends RecommendationClauseContext {
    public constructor(ctx: RecommendationClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public STRING(): antlr.TerminalNode {
        return this.getToken(PplParser.STRING, 0)!;
    }
}
export class RecommendationIndicatedContext extends RecommendationClauseContext {
    public constructor(ctx: RecommendationClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public expression(): ExpressionContext {
        return this.getRuleContext(0, ExpressionContext)!;
    }
}
export class RecommendationByRoutesContext extends RecommendationClauseContext {
    public constructor(ctx: RecommendationClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
}
export class RecommendationRequiresContext extends RecommendationClauseContext {
    public constructor(ctx: RecommendationClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public conditionList(): ConditionListContext {
        return this.getRuleContext(0, ConditionListContext)!;
    }
}
export class RecommendationExcludedContext extends RecommendationClauseContext {
    public constructor(ctx: RecommendationClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public conditionList(): ConditionListContext {
        return this.getRuleContext(0, ConditionListContext)!;
    }
}
export class RecommendationOverridesContext extends RecommendationClauseContext {
    public constructor(ctx: RecommendationClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public identifier(): IdentifierContext[];
    public identifier(i: number): IdentifierContext | null;
    public identifier(i?: number): IdentifierContext[] | IdentifierContext | null {
        if (i === undefined) {
            return this.getRuleContexts(IdentifierContext);
        }

        return this.getRuleContext(i, IdentifierContext);
    }
}
export class RecommendationSafetyContext extends RecommendationClauseContext {
    public constructor(ctx: RecommendationClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public STRING(): antlr.TerminalNode | null {
        return this.getToken(PplParser.STRING, 0);
    }
    public versionSpecifier(): VersionSpecifierContext | null {
        return this.getRuleContext(0, VersionSpecifierContext);
    }
    public undecidedReference(): UndecidedReferenceContext | null {
        return this.getRuleContext(0, UndecidedReferenceContext);
    }
}
export class RecommendationReviewContext extends RecommendationClauseContext {
    public constructor(ctx: RecommendationClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
}


export class ConditionListContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_conditionList;
    }
    public override copyFrom(ctx: ConditionListContext): void {
        super.copyFrom(ctx);
    }
}
export class NoConditionsContext extends ConditionListContext {
    public constructor(ctx: ConditionListContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
}
export class UndecidedConditionsContext extends ConditionListContext {
    public constructor(ctx: ConditionListContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
}
export class SomeConditionsContext extends ConditionListContext {
    public constructor(ctx: ConditionListContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public expression(): ExpressionContext[];
    public expression(i: number): ExpressionContext | null;
    public expression(i?: number): ExpressionContext[] | ExpressionContext | null {
        if (i === undefined) {
            return this.getRuleContexts(ExpressionContext);
        }

        return this.getRuleContext(i, ExpressionContext);
    }
}


export class RootDeclarationContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public expression(): ExpressionContext {
        return this.getRuleContext(0, ExpressionContext)!;
    }
    public annotation(): AnnotationContext[];
    public annotation(i: number): AnnotationContext | null;
    public annotation(i?: number): AnnotationContext[] | AnnotationContext | null {
        if (i === undefined) {
            return this.getRuleContexts(AnnotationContext);
        }

        return this.getRuleContext(i, AnnotationContext);
    }
    public nodeItem(): NodeItemContext[];
    public nodeItem(i: number): NodeItemContext | null;
    public nodeItem(i?: number): NodeItemContext[] | NodeItemContext | null {
        if (i === undefined) {
            return this.getRuleContexts(NodeItemContext);
        }

        return this.getRuleContext(i, NodeItemContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_rootDeclaration;
    }
}


export class RootGroupContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public annotation(): AnnotationContext[];
    public annotation(i: number): AnnotationContext | null;
    public annotation(i?: number): AnnotationContext[] | AnnotationContext | null {
        if (i === undefined) {
            return this.getRuleContexts(AnnotationContext);
        }

        return this.getRuleContext(i, AnnotationContext);
    }
    public rootDeclaration(): RootDeclarationContext[];
    public rootDeclaration(i: number): RootDeclarationContext | null;
    public rootDeclaration(i?: number): RootDeclarationContext[] | RootDeclarationContext | null {
        if (i === undefined) {
            return this.getRuleContexts(RootDeclarationContext);
        }

        return this.getRuleContext(i, RootDeclarationContext);
    }
    public rootGroup(): RootGroupContext[];
    public rootGroup(i: number): RootGroupContext | null;
    public rootGroup(i?: number): RootGroupContext[] | RootGroupContext | null {
        if (i === undefined) {
            return this.getRuleContexts(RootGroupContext);
        }

        return this.getRuleContext(i, RootGroupContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_rootGroup;
    }
}


export class NodeItemContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_nodeItem;
    }
    public override copyFrom(ctx: NodeItemContext): void {
        super.copyFrom(ctx);
    }
}
export class StepItemContext extends NodeItemContext {
    public constructor(ctx: NodeItemContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public expression(): ExpressionContext {
        return this.getRuleContext(0, ExpressionContext)!;
    }
    public annotation(): AnnotationContext[];
    public annotation(i: number): AnnotationContext | null;
    public annotation(i?: number): AnnotationContext[] | AnnotationContext | null {
        if (i === undefined) {
            return this.getRuleContexts(AnnotationContext);
        }

        return this.getRuleContext(i, AnnotationContext);
    }
    public nodeItem(): NodeItemContext[];
    public nodeItem(i: number): NodeItemContext | null;
    public nodeItem(i?: number): NodeItemContext[] | NodeItemContext | null {
        if (i === undefined) {
            return this.getRuleContexts(NodeItemContext);
        }

        return this.getRuleContext(i, NodeItemContext);
    }
}
export class ChoiceItemContext extends NodeItemContext {
    public constructor(ctx: NodeItemContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public annotation(): AnnotationContext[];
    public annotation(i: number): AnnotationContext | null;
    public annotation(i?: number): AnnotationContext[] | AnnotationContext | null {
        if (i === undefined) {
            return this.getRuleContexts(AnnotationContext);
        }

        return this.getRuleContext(i, AnnotationContext);
    }
    public optionDeclaration(): OptionDeclarationContext[];
    public optionDeclaration(i: number): OptionDeclarationContext | null;
    public optionDeclaration(i?: number): OptionDeclarationContext[] | OptionDeclarationContext | null {
        if (i === undefined) {
            return this.getRuleContexts(OptionDeclarationContext);
        }

        return this.getRuleContext(i, OptionDeclarationContext);
    }
}
export class GroupItemContext extends NodeItemContext {
    public constructor(ctx: NodeItemContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public annotation(): AnnotationContext[];
    public annotation(i: number): AnnotationContext | null;
    public annotation(i?: number): AnnotationContext[] | AnnotationContext | null {
        if (i === undefined) {
            return this.getRuleContexts(AnnotationContext);
        }

        return this.getRuleContext(i, AnnotationContext);
    }
    public nodeItem(): NodeItemContext[];
    public nodeItem(i: number): NodeItemContext | null;
    public nodeItem(i?: number): NodeItemContext[] | NodeItemContext | null {
        if (i === undefined) {
            return this.getRuleContexts(NodeItemContext);
        }

        return this.getRuleContext(i, NodeItemContext);
    }
}
export class StopItemContext extends NodeItemContext {
    public constructor(ctx: NodeItemContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public expression(): ExpressionContext {
        return this.getRuleContext(0, ExpressionContext)!;
    }
    public annotation(): AnnotationContext[];
    public annotation(i: number): AnnotationContext | null;
    public annotation(i?: number): AnnotationContext[] | AnnotationContext | null {
        if (i === undefined) {
            return this.getRuleContexts(AnnotationContext);
        }

        return this.getRuleContext(i, AnnotationContext);
    }
}
export class RecommendItemContext extends NodeItemContext {
    public constructor(ctx: NodeItemContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
}


export class OptionDeclarationContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public expression(): ExpressionContext {
        return this.getRuleContext(0, ExpressionContext)!;
    }
    public annotation(): AnnotationContext[];
    public annotation(i: number): AnnotationContext | null;
    public annotation(i?: number): AnnotationContext[] | AnnotationContext | null {
        if (i === undefined) {
            return this.getRuleContexts(AnnotationContext);
        }

        return this.getRuleContext(i, AnnotationContext);
    }
    public nodeItem(): NodeItemContext[];
    public nodeItem(i: number): NodeItemContext | null;
    public nodeItem(i?: number): NodeItemContext[] | NodeItemContext | null {
        if (i === undefined) {
            return this.getRuleContexts(NodeItemContext);
        }

        return this.getRuleContext(i, NodeItemContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_optionDeclaration;
    }
}


export class SequenceDeclarationContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext[];
    public identifier(i: number): IdentifierContext | null;
    public identifier(i?: number): IdentifierContext[] | IdentifierContext | null {
        if (i === undefined) {
            return this.getRuleContexts(IdentifierContext);
        }

        return this.getRuleContext(i, IdentifierContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_sequenceDeclaration;
    }
}


export class ReadingDeclarationContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext[];
    public identifier(i: number): IdentifierContext | null;
    public identifier(i?: number): IdentifierContext[] | IdentifierContext | null {
        if (i === undefined) {
            return this.getRuleContexts(IdentifierContext);
        }

        return this.getRuleContext(i, IdentifierContext);
    }
    public readingClause(): ReadingClauseContext[];
    public readingClause(i: number): ReadingClauseContext | null;
    public readingClause(i?: number): ReadingClauseContext[] | ReadingClauseContext | null {
        if (i === undefined) {
            return this.getRuleContexts(ReadingClauseContext);
        }

        return this.getRuleContext(i, ReadingClauseContext);
    }
    public annotation(): AnnotationContext[];
    public annotation(i: number): AnnotationContext | null;
    public annotation(i?: number): AnnotationContext[] | AnnotationContext | null {
        if (i === undefined) {
            return this.getRuleContexts(AnnotationContext);
        }

        return this.getRuleContext(i, AnnotationContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_readingDeclaration;
    }
}


export class ReadingClauseContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_readingClause;
    }
    public override copyFrom(ctx: ReadingClauseContext): void {
        super.copyFrom(ctx);
    }
}
export class ReadingSelectionContext extends ReadingClauseContext {
    public constructor(ctx: ReadingClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public selectionClause(): SelectionClauseContext {
        return this.getRuleContext(0, SelectionClauseContext)!;
    }
}
export class ReadingUnitContext extends ReadingClauseContext {
    public constructor(ctx: ReadingClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public unit(): UnitContext {
        return this.getRuleContext(0, UnitContext)!;
    }
    public quantity(): QuantityContext {
        return this.getRuleContext(0, QuantityContext)!;
    }
}
export class ReadingValueContext extends ReadingClauseContext {
    public constructor(ctx: ReadingClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
}
export class ReadingAdvancesContext extends ReadingClauseContext {
    public constructor(ctx: ReadingClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public identifier(): IdentifierContext | null {
        return this.getRuleContext(0, IdentifierContext);
    }
}
export class ReadingReachesContext extends ReadingClauseContext {
    public constructor(ctx: ReadingClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public quantity(): QuantityContext {
        return this.getRuleContext(0, QuantityContext)!;
    }
    public identifier(): IdentifierContext[];
    public identifier(i: number): IdentifierContext | null;
    public identifier(i?: number): IdentifierContext[] | IdentifierContext | null {
        if (i === undefined) {
            return this.getRuleContexts(IdentifierContext);
        }

        return this.getRuleContext(i, IdentifierContext);
    }
}
export class ReadingCriterionContext extends ReadingClauseContext {
    public constructor(ctx: ReadingClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public criterion(): CriterionContext {
        return this.getRuleContext(0, CriterionContext)!;
    }
}


export class EventDeclarationContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public eventClause(): EventClauseContext[];
    public eventClause(i: number): EventClauseContext | null;
    public eventClause(i?: number): EventClauseContext[] | EventClauseContext | null {
        if (i === undefined) {
            return this.getRuleContexts(EventClauseContext);
        }

        return this.getRuleContext(i, EventClauseContext);
    }
    public annotation(): AnnotationContext[];
    public annotation(i: number): AnnotationContext | null;
    public annotation(i?: number): AnnotationContext[] | AnnotationContext | null {
        if (i === undefined) {
            return this.getRuleContexts(AnnotationContext);
        }

        return this.getRuleContext(i, AnnotationContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_eventDeclaration;
    }
}


export class EventClauseContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_eventClause;
    }
    public override copyFrom(ctx: EventClauseContext): void {
        super.copyFrom(ctx);
    }
}
export class EventSelectionContext extends EventClauseContext {
    public constructor(ctx: EventClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public selectionClause(): SelectionClauseContext {
        return this.getRuleContext(0, SelectionClauseContext)!;
    }
}
export class EventDatedByContext extends EventClauseContext {
    public constructor(ctx: EventClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
}
export class EventElapsedContext extends EventClauseContext {
    public constructor(ctx: EventClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
}
export class EventCriterionContext extends EventClauseContext {
    public constructor(ctx: EventClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public criterion(): CriterionContext {
        return this.getRuleContext(0, CriterionContext)!;
    }
}


export class KnownDeclarationContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext[];
    public identifier(i: number): IdentifierContext | null;
    public identifier(i?: number): IdentifierContext[] | IdentifierContext | null {
        if (i === undefined) {
            return this.getRuleContexts(IdentifierContext);
        }

        return this.getRuleContext(i, IdentifierContext);
    }
    public settledCause(): SettledCauseContext[];
    public settledCause(i: number): SettledCauseContext | null;
    public settledCause(i?: number): SettledCauseContext[] | SettledCauseContext | null {
        if (i === undefined) {
            return this.getRuleContexts(SettledCauseContext);
        }

        return this.getRuleContext(i, SettledCauseContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_knownDeclaration;
    }
}


export class OnlyOneDeclarationContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext[];
    public identifier(i: number): IdentifierContext | null;
    public identifier(i?: number): IdentifierContext[] | IdentifierContext | null {
        if (i === undefined) {
            return this.getRuleContexts(IdentifierContext);
        }

        return this.getRuleContext(i, IdentifierContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_onlyOneDeclaration;
    }
}


export class CaseFileContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public EOF(): antlr.TerminalNode {
        return this.getToken(PplParser.EOF, 0)!;
    }
    public caseDefinition(): CaseDefinitionContext[];
    public caseDefinition(i: number): CaseDefinitionContext | null;
    public caseDefinition(i?: number): CaseDefinitionContext[] | CaseDefinitionContext | null {
        if (i === undefined) {
            return this.getRuleContexts(CaseDefinitionContext);
        }

        return this.getRuleContext(i, CaseDefinitionContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_caseFile;
    }
}


export class CaseDefinitionContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public caseStatement(): CaseStatementContext[];
    public caseStatement(i: number): CaseStatementContext | null;
    public caseStatement(i?: number): CaseStatementContext[] | CaseStatementContext | null {
        if (i === undefined) {
            return this.getRuleContexts(CaseStatementContext);
        }

        return this.getRuleContext(i, CaseStatementContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_caseDefinition;
    }
}


export class CaseStatementContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_caseStatement;
    }
    public override copyFrom(ctx: CaseStatementContext): void {
        super.copyFrom(ctx);
    }
}
export class CaseProgramContext extends CaseStatementContext {
    public constructor(ctx: CaseStatementContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public IDENTIFIER(): antlr.TerminalNode {
        return this.getToken(PplParser.IDENTIFIER, 0)!;
    }
    public qualifiedIdentifier(): QualifiedIdentifierContext {
        return this.getRuleContext(0, QualifiedIdentifierContext)!;
    }
    public versionSpecifier(): VersionSpecifierContext {
        return this.getRuleContext(0, VersionSpecifierContext)!;
    }
}
export class CaseTextContext extends CaseStatementContext {
    public constructor(ctx: CaseStatementContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public IDENTIFIER(): antlr.TerminalNode {
        return this.getToken(PplParser.IDENTIFIER, 0)!;
    }
    public STRING(): antlr.TerminalNode {
        return this.getToken(PplParser.STRING, 0)!;
    }
}
export class CaseDateContext extends CaseStatementContext {
    public constructor(ctx: CaseStatementContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public IDENTIFIER(): antlr.TerminalNode {
        return this.getToken(PplParser.IDENTIFIER, 0)!;
    }
    public DATE(): antlr.TerminalNode | null {
        return this.getToken(PplParser.DATE, 0);
    }
    public DATETIME(): antlr.TerminalNode | null {
        return this.getToken(PplParser.DATETIME, 0);
    }
}
export class CaseContextContext extends CaseStatementContext {
    public constructor(ctx: CaseStatementContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public caseBinding(): CaseBindingContext {
        return this.getRuleContext(0, CaseBindingContext)!;
    }
}
export class CaseRecordContext extends CaseStatementContext {
    public constructor(ctx: CaseStatementContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public IDENTIFIER(): antlr.TerminalNode {
        return this.getToken(PplParser.IDENTIFIER, 0)!;
    }
    public caseTuple(): CaseTupleContext {
        return this.getRuleContext(0, CaseTupleContext)!;
    }
}
export class CaseNoneContext extends CaseStatementContext {
    public constructor(ctx: CaseStatementContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public IDENTIFIER(): antlr.TerminalNode {
        return this.getToken(PplParser.IDENTIFIER, 0)!;
    }
}


export class CaseBindingContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public STRING(): antlr.TerminalNode | null {
        return this.getToken(PplParser.STRING, 0);
    }
    public IDENTIFIER(): antlr.TerminalNode[];
    public IDENTIFIER(i: number): antlr.TerminalNode | null;
    public IDENTIFIER(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(PplParser.IDENTIFIER);
    	} else {
    		return this.getToken(PplParser.IDENTIFIER, i);
    	}
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_caseBinding;
    }
}


export class CaseTupleContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public caseField(): CaseFieldContext[];
    public caseField(i: number): CaseFieldContext | null;
    public caseField(i?: number): CaseFieldContext[] | CaseFieldContext | null {
        if (i === undefined) {
            return this.getRuleContexts(CaseFieldContext);
        }

        return this.getRuleContext(i, CaseFieldContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_caseTuple;
    }
}


export class CaseFieldContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public caseValue(): CaseValueContext {
        return this.getRuleContext(0, CaseValueContext)!;
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_caseField;
    }
}


export class CaseValueContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_caseValue;
    }
    public override copyFrom(ctx: CaseValueContext): void {
        super.copyFrom(ctx);
    }
}
export class CaseMarkedValueContext extends CaseValueContext {
    public constructor(ctx: CaseValueContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public IDENTIFIER(): antlr.TerminalNode[];
    public IDENTIFIER(i: number): antlr.TerminalNode | null;
    public IDENTIFIER(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(PplParser.IDENTIFIER);
    	} else {
    		return this.getToken(PplParser.IDENTIFIER, i);
    	}
    }
    public STRING(): antlr.TerminalNode | null {
        return this.getToken(PplParser.STRING, 0);
    }
}
export class CaseTextValueContext extends CaseValueContext {
    public constructor(ctx: CaseValueContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public STRING(): antlr.TerminalNode {
        return this.getToken(PplParser.STRING, 0)!;
    }
}
export class CaseDateValueContext extends CaseValueContext {
    public constructor(ctx: CaseValueContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public DATE(): antlr.TerminalNode | null {
        return this.getToken(PplParser.DATE, 0);
    }
    public DATETIME(): antlr.TerminalNode | null {
        return this.getToken(PplParser.DATETIME, 0);
    }
}
export class CaseQuantityValueContext extends CaseValueContext {
    public constructor(ctx: CaseValueContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public quantity(): QuantityContext {
        return this.getRuleContext(0, QuantityContext)!;
    }
}
export class CaseTupleValueContext extends CaseValueContext {
    public constructor(ctx: CaseValueContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public caseTuple(): CaseTupleContext {
        return this.getRuleContext(0, CaseTupleContext)!;
    }
}
export class CaseListValueContext extends CaseValueContext {
    public constructor(ctx: CaseValueContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public caseValue(): CaseValueContext[];
    public caseValue(i: number): CaseValueContext | null;
    public caseValue(i?: number): CaseValueContext[] | CaseValueContext | null {
        if (i === undefined) {
            return this.getRuleContexts(CaseValueContext);
        }

        return this.getRuleContext(i, CaseValueContext);
    }
}
export class CaseBareValueContext extends CaseValueContext {
    public constructor(ctx: CaseValueContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
}


export class ReservedWordContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_reservedWord;
    }
}


export class KeywordIdentifierContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_keywordIdentifier;
    }
}


export class RejectedSymbolContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_rejectedSymbol;
    }
}
