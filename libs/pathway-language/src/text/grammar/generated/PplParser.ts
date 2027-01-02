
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
    public static readonly T__249 = 250;
    public static readonly T__250 = 251;
    public static readonly T__251 = 252;
    public static readonly T__252 = 253;
    public static readonly T__253 = 254;
    public static readonly T__254 = 255;
    public static readonly T__255 = 256;
    public static readonly T__256 = 257;
    public static readonly T__257 = 258;
    public static readonly IDENTIFIER = 259;
    public static readonly DELIMITEDIDENTIFIER = 260;
    public static readonly QUOTEDIDENTIFIER = 261;
    public static readonly STRING = 262;
    public static readonly NUMBER = 263;
    public static readonly DATE = 264;
    public static readonly DATETIME = 265;
    public static readonly TIME = 266;
    public static readonly WS = 267;
    public static readonly COMMENT = 268;
    public static readonly LINE_COMMENT = 269;
    public static readonly RULE_program = 0;
    public static readonly RULE_partDefinition = 1;
    public static readonly RULE_partsDeclaration = 2;
    public static readonly RULE_definitionsSection = 3;
    public static readonly RULE_statement = 4;
    public static readonly RULE_libraryDefinition = 5;
    public static readonly RULE_includeDefinition = 6;
    public static readonly RULE_localIdentifier = 7;
    public static readonly RULE_codesystemDefinition = 8;
    public static readonly RULE_valuesetDefinition = 9;
    public static readonly RULE_codesystemId = 10;
    public static readonly RULE_valuesetId = 11;
    public static readonly RULE_versionSpecifier = 12;
    public static readonly RULE_codeId = 13;
    public static readonly RULE_expressionDefinition = 14;
    public static readonly RULE_expression = 15;
    public static readonly RULE_expressionTerm = 16;
    public static readonly RULE_term = 17;
    public static readonly RULE_intervalSelector = 18;
    public static readonly RULE_quantity = 19;
    public static readonly RULE_unit = 20;
    public static readonly RULE_dateTimePrecision = 21;
    public static readonly RULE_pluralDateTimePrecision = 22;
    public static readonly RULE_qualifiedInvocation = 23;
    public static readonly RULE_invocation = 24;
    public static readonly RULE_literal = 25;
    public static readonly RULE_qualifiedIdentifier = 26;
    public static readonly RULE_qualifier = 27;
    public static readonly RULE_referentialIdentifier = 28;
    public static readonly RULE_identifier = 29;
    public static readonly RULE_reference = 30;
    public static readonly RULE_annotation = 31;
    public static readonly RULE_citesClause = 32;
    public static readonly RULE_rationaleClause = 33;
    public static readonly RULE_expansionDeclaration = 34;
    public static readonly RULE_expansionCode = 35;
    public static readonly RULE_coversDeclaration = 36;
    public static readonly RULE_notARule = 37;
    public static readonly RULE_citationDeclaration = 38;
    public static readonly RULE_citationClause = 39;
    public static readonly RULE_periodDeclaration = 40;
    public static readonly RULE_periodClause = 41;
    public static readonly RULE_evidenceDeclaration = 42;
    public static readonly RULE_evidenceClause = 43;
    public static readonly RULE_selectionClause = 44;
    public static readonly RULE_countsWhenMissing = 45;
    public static readonly RULE_usePair = 46;
    public static readonly RULE_useClass = 47;
    public static readonly RULE_admitRule = 48;
    public static readonly RULE_criterion = 49;
    public static readonly RULE_settlesClause = 50;
    public static readonly RULE_settledCause = 51;
    public static readonly RULE_applicabilityDeclaration = 52;
    public static readonly RULE_undecidedDeclaration = 53;
    public static readonly RULE_undecidedType = 54;
    public static readonly RULE_undecidedReference = 55;
    public static readonly RULE_findingDeclaration = 56;
    public static readonly RULE_findingClause = 57;
    public static readonly RULE_recommendationDeclaration = 58;
    public static readonly RULE_recommendationClause = 59;
    public static readonly RULE_medicationClause = 60;
    public static readonly RULE_doseAmount = 61;
    public static readonly RULE_dosePart = 62;
    public static readonly RULE_frequencyTimes = 63;
    public static readonly RULE_conditionList = 64;
    public static readonly RULE_rootDeclaration = 65;
    public static readonly RULE_rootGroup = 66;
    public static readonly RULE_nodeItem = 67;
    public static readonly RULE_optionDeclaration = 68;
    public static readonly RULE_sequenceDeclaration = 69;
    public static readonly RULE_readingDeclaration = 70;
    public static readonly RULE_readingClause = 71;
    public static readonly RULE_eventDeclaration = 72;
    public static readonly RULE_eventClause = 73;
    public static readonly RULE_knownDeclaration = 74;
    public static readonly RULE_onlyOneDeclaration = 75;
    public static readonly RULE_caseFile = 76;
    public static readonly RULE_caseDefinition = 77;
    public static readonly RULE_caseStatement = 78;
    public static readonly RULE_caseBinding = 79;
    public static readonly RULE_caseTuple = 80;
    public static readonly RULE_caseField = 81;
    public static readonly RULE_caseValue = 82;
    public static readonly RULE_reservedWord = 83;
    public static readonly RULE_keywordIdentifier = 84;
    public static readonly RULE_rejectedSymbol = 85;

    public static readonly literalNames = [
        null, "'ppl'", "'nonclinical'", "'part'", "'of'", "'parts'", "','", 
        "'definitions'", "'{'", "'}'", "'library'", "'version'", "'include'", 
        "'called'", "'codesystem'", "':'", "'valueset'", "'define'", "'not'", 
        "'<='", "'<'", "'>'", "'>='", "'in'", "'and'", "'or'", "'.'", "'('", 
        "')'", "'Interval'", "'['", "']'", "'year'", "'month'", "'week'", 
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
        "'action'", "'education'", "'medication'", "'direction'", "'against'", 
        "'strength'", "'indicated'", "'by'", "'routes'", "'requires'", "'excluded'", 
        "'overrides'", "'safety'", "'review'", "'with'", "'patient'", "'drug'", 
        "'dose'", "'route'", "'frequency'", "'once'", "'per'", "'duration'", 
        "'note'", "'list'", "'root'", "'group'", "'step'", "'choice'", "'stop'", 
        "'recommend'", "'option'", "'sequence'", "'reading'", "'unit'", 
        "'advances'", "'daily'", "'while'", "'reaches'", "'event'", "'dated'", 
        "'known'", "'case'", "'Tuple'", "'null'", "'-'", "'aggregate'", 
        "'all'", "'as'", "'between'", "'cast'", "'Code'", "'collapse'", 
        "'Concept'", "'convert'", "'difference'", "'distinct'", "'else'", 
        "'exists'", "'expand'", "'flatten'", "'if'", "'included in'", "'is'", 
        "'let'", "'List'", "'maximum'", "'minimum'", "'occurs'", "'on or'", 
        "'or on'", "'point'", "'properly'", "'return'", "'singleton'", "'sort'", 
        "'such that'", "'then'", "'without'", "'asc'", "'ascending'", "'code'", 
        "'codesystems'", "'contains'", "'context'", "'date'", "'default'", 
        "'desc'", "'descending'", "'display'", "'div'", "'end'", "'except'", 
        "'fluent'", "'function'", "'implies'", "'includes'", "'intersect'", 
        "'meets'", "'mod'", "'or after'", "'or before'", "'or less'", "'or more'", 
        "'overlaps'", "'parameter'", "'predecessor'", "'private'", "'public'", 
        "'start'", "'starting'", "'successor'", "'time'", "'timezone'", 
        "'timezoneoffset'", "'union'", "'using'", "'where'", "'width'", 
        "'xor'", "'!='", "'~'", "'!~'", "'+'", "'*'", "'/'", "'^'"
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
        null, null, null, null, null, null, null, null, null, null, null, 
        null, null, null, null, null, null, "IDENTIFIER", "DELIMITEDIDENTIFIER", 
        "QUOTEDIDENTIFIER", "STRING", "NUMBER", "DATE", "DATETIME", "TIME", 
        "WS", "COMMENT", "LINE_COMMENT"
    ];
    public static readonly ruleNames = [
        "program", "partDefinition", "partsDeclaration", "definitionsSection", 
        "statement", "libraryDefinition", "includeDefinition", "localIdentifier", 
        "codesystemDefinition", "valuesetDefinition", "codesystemId", "valuesetId", 
        "versionSpecifier", "codeId", "expressionDefinition", "expression", 
        "expressionTerm", "term", "intervalSelector", "quantity", "unit", 
        "dateTimePrecision", "pluralDateTimePrecision", "qualifiedInvocation", 
        "invocation", "literal", "qualifiedIdentifier", "qualifier", "referentialIdentifier", 
        "identifier", "reference", "annotation", "citesClause", "rationaleClause", 
        "expansionDeclaration", "expansionCode", "coversDeclaration", "notARule", 
        "citationDeclaration", "citationClause", "periodDeclaration", "periodClause", 
        "evidenceDeclaration", "evidenceClause", "selectionClause", "countsWhenMissing", 
        "usePair", "useClass", "admitRule", "criterion", "settlesClause", 
        "settledCause", "applicabilityDeclaration", "undecidedDeclaration", 
        "undecidedType", "undecidedReference", "findingDeclaration", "findingClause", 
        "recommendationDeclaration", "recommendationClause", "medicationClause", 
        "doseAmount", "dosePart", "frequencyTimes", "conditionList", "rootDeclaration", 
        "rootGroup", "nodeItem", "optionDeclaration", "sequenceDeclaration", 
        "readingDeclaration", "readingClause", "eventDeclaration", "eventClause", 
        "knownDeclaration", "onlyOneDeclaration", "caseFile", "caseDefinition", 
        "caseStatement", "caseBinding", "caseTuple", "caseField", "caseValue", 
        "reservedWord", "keywordIdentifier", "rejectedSymbol",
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
            this.state = 172;
            this.match(PplParser.T__0);
            this.state = 173;
            this.match(PplParser.NUMBER);
            this.state = 176;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__9:
                {
                this.state = 174;
                this.libraryDefinition();
                }
                break;
            case PplParser.T__2:
                {
                this.state = 175;
                this.partDefinition();
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
            this.state = 179;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 2) {
                {
                this.state = 178;
                this.match(PplParser.T__1);
                }
            }

            this.state = 182;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 53) {
                {
                this.state = 181;
                this.rationaleClause();
                }
            }

            this.state = 190;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 217248) !== 0) || ((((_la - 54)) & ~0x1F) === 0 && ((1 << (_la - 54)) & 268452355) !== 0) || ((((_la - 99)) & ~0x1F) === 0 && ((1 << (_la - 99)) & 271581185) !== 0) || ((((_la - 131)) & ~0x1F) === 0 && ((1 << (_la - 131)) & 201326593) !== 0) || ((((_la - 164)) & ~0x1F) === 0 && ((1 << (_la - 164)) & 643) !== 0)) {
                {
                this.state = 188;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__4:
                    {
                    this.state = 184;
                    this.partsDeclaration();
                    }
                    break;
                case PplParser.T__11:
                    {
                    this.state = 185;
                    this.includeDefinition();
                    }
                    break;
                case PplParser.T__13:
                case PplParser.T__15:
                case PplParser.T__16:
                case PplParser.T__53:
                case PplParser.T__54:
                case PplParser.T__62:
                case PplParser.T__67:
                case PplParser.T__81:
                case PplParser.T__98:
                case PplParser.T__118:
                case PplParser.T__119:
                case PplParser.T__126:
                case PplParser.T__130:
                case PplParser.T__156:
                case PplParser.T__157:
                case PplParser.T__163:
                case PplParser.T__164:
                case PplParser.T__170:
                case PplParser.T__172:
                    {
                    this.state = 186;
                    this.statement();
                    }
                    break;
                case PplParser.T__6:
                    {
                    this.state = 187;
                    this.definitionsSection();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 192;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 193;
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
    public partDefinition(): PartDefinitionContext {
        let localContext = new PartDefinitionContext(this.context, this.state);
        this.enterRule(localContext, 2, PplParser.RULE_partDefinition);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 195;
            this.match(PplParser.T__2);
            this.state = 196;
            this.identifier();
            this.state = 197;
            this.match(PplParser.T__3);
            this.state = 198;
            this.qualifiedIdentifier();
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
    public partsDeclaration(): PartsDeclarationContext {
        let localContext = new PartsDeclarationContext(this.context, this.state);
        this.enterRule(localContext, 4, PplParser.RULE_partsDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 200;
            this.match(PplParser.T__4);
            this.state = 201;
            this.identifier();
            this.state = 206;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 6) {
                {
                {
                this.state = 202;
                this.match(PplParser.T__5);
                this.state = 203;
                this.identifier();
                }
                }
                this.state = 208;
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
    public definitionsSection(): DefinitionsSectionContext {
        let localContext = new DefinitionsSectionContext(this.context, this.state);
        this.enterRule(localContext, 6, PplParser.RULE_definitionsSection);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 209;
            this.match(PplParser.T__6);
            this.state = 210;
            this.match(PplParser.T__7);
            this.state = 214;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 212992) !== 0) || ((((_la - 54)) & ~0x1F) === 0 && ((1 << (_la - 54)) & 268452355) !== 0) || ((((_la - 99)) & ~0x1F) === 0 && ((1 << (_la - 99)) & 271581185) !== 0) || ((((_la - 131)) & ~0x1F) === 0 && ((1 << (_la - 131)) & 201326593) !== 0) || ((((_la - 164)) & ~0x1F) === 0 && ((1 << (_la - 164)) & 643) !== 0)) {
                {
                {
                this.state = 211;
                this.statement();
                }
                }
                this.state = 216;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 217;
            this.match(PplParser.T__8);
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
        this.enterRule(localContext, 8, PplParser.RULE_statement);
        let _la: number;
        try {
            this.state = 286;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__13:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 219;
                this.codesystemDefinition();
                this.state = 223;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 220;
                    this.annotation();
                    }
                    }
                    this.state = 225;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__15:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 226;
                this.valuesetDefinition();
                this.state = 230;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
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
            case PplParser.T__53:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 233;
                this.expansionDeclaration();
                this.state = 237;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 234;
                    this.annotation();
                    }
                    }
                    this.state = 239;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__62:
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 240;
                this.citationDeclaration();
                }
                break;
            case PplParser.T__67:
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 241;
                this.periodDeclaration();
                }
                break;
            case PplParser.T__81:
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 242;
                this.evidenceDeclaration();
                }
                break;
            case PplParser.T__118:
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 243;
                this.applicabilityDeclaration();
                this.state = 247;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 244;
                    this.annotation();
                    }
                    }
                    this.state = 249;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__16:
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 250;
                this.expressionDefinition();
                this.state = 254;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 251;
                    this.annotation();
                    }
                    }
                    this.state = 256;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__119:
                this.enterOuterAlt(localContext, 9);
                {
                this.state = 257;
                this.undecidedDeclaration();
                }
                break;
            case PplParser.T__126:
                this.enterOuterAlt(localContext, 10);
                {
                this.state = 258;
                this.findingDeclaration();
                }
                break;
            case PplParser.T__130:
                this.enterOuterAlt(localContext, 11);
                {
                this.state = 259;
                this.recommendationDeclaration();
                }
                break;
            case PplParser.T__54:
                this.enterOuterAlt(localContext, 12);
                {
                this.state = 260;
                this.coversDeclaration();
                }
                break;
            case PplParser.T__156:
                this.enterOuterAlt(localContext, 13);
                {
                this.state = 261;
                this.rootDeclaration();
                }
                break;
            case PplParser.T__157:
                this.enterOuterAlt(localContext, 14);
                {
                this.state = 262;
                this.rootGroup();
                }
                break;
            case PplParser.T__163:
                this.enterOuterAlt(localContext, 15);
                {
                this.state = 263;
                this.sequenceDeclaration();
                this.state = 267;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 264;
                    this.annotation();
                    }
                    }
                    this.state = 269;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__164:
                this.enterOuterAlt(localContext, 16);
                {
                this.state = 270;
                this.readingDeclaration();
                }
                break;
            case PplParser.T__170:
                this.enterOuterAlt(localContext, 17);
                {
                this.state = 271;
                this.eventDeclaration();
                }
                break;
            case PplParser.T__172:
                this.enterOuterAlt(localContext, 18);
                {
                this.state = 272;
                this.knownDeclaration();
                this.state = 276;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 273;
                    this.annotation();
                    }
                    }
                    this.state = 278;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__98:
                this.enterOuterAlt(localContext, 19);
                {
                this.state = 279;
                this.onlyOneDeclaration();
                this.state = 283;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 280;
                    this.annotation();
                    }
                    }
                    this.state = 285;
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
        this.enterRule(localContext, 10, PplParser.RULE_libraryDefinition);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 288;
            this.match(PplParser.T__9);
            this.state = 289;
            this.qualifiedIdentifier();
            this.state = 292;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 11) {
                {
                this.state = 290;
                this.match(PplParser.T__10);
                this.state = 291;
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
    public includeDefinition(): IncludeDefinitionContext {
        let localContext = new IncludeDefinitionContext(this.context, this.state);
        this.enterRule(localContext, 12, PplParser.RULE_includeDefinition);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 294;
            this.match(PplParser.T__11);
            this.state = 295;
            this.qualifiedIdentifier();
            this.state = 298;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 11) {
                {
                this.state = 296;
                this.match(PplParser.T__10);
                this.state = 297;
                this.versionSpecifier();
                }
            }

            this.state = 302;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 13) {
                {
                this.state = 300;
                this.match(PplParser.T__12);
                this.state = 301;
                this.localIdentifier();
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
    public localIdentifier(): LocalIdentifierContext {
        let localContext = new LocalIdentifierContext(this.context, this.state);
        this.enterRule(localContext, 14, PplParser.RULE_localIdentifier);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 304;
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
    public codesystemDefinition(): CodesystemDefinitionContext {
        let localContext = new CodesystemDefinitionContext(this.context, this.state);
        this.enterRule(localContext, 16, PplParser.RULE_codesystemDefinition);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 306;
            this.match(PplParser.T__13);
            this.state = 307;
            this.identifier();
            this.state = 308;
            this.match(PplParser.T__14);
            this.state = 309;
            this.codesystemId();
            this.state = 312;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 11) {
                {
                this.state = 310;
                this.match(PplParser.T__10);
                this.state = 311;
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
        this.enterRule(localContext, 18, PplParser.RULE_valuesetDefinition);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 314;
            this.match(PplParser.T__15);
            this.state = 315;
            this.identifier();
            this.state = 316;
            this.match(PplParser.T__14);
            this.state = 317;
            this.valuesetId();
            this.state = 320;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 11) {
                {
                this.state = 318;
                this.match(PplParser.T__10);
                this.state = 319;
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
        this.enterRule(localContext, 20, PplParser.RULE_codesystemId);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 322;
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
        this.enterRule(localContext, 22, PplParser.RULE_valuesetId);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 324;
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
        this.enterRule(localContext, 24, PplParser.RULE_versionSpecifier);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 326;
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
        this.enterRule(localContext, 26, PplParser.RULE_codeId);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 328;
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
        this.enterRule(localContext, 28, PplParser.RULE_expressionDefinition);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 330;
            this.match(PplParser.T__16);
            this.state = 331;
            this.identifier();
            this.state = 332;
            this.match(PplParser.T__14);
            this.state = 333;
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
        let _startState = 30;
        this.enterRecursionRule(localContext, 30, PplParser.RULE_expression, _p);
        let _la: number;
        try {
            let alternative: number;
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 340;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__26:
            case PplParser.T__28:
            case PplParser.T__49:
            case PplParser.T__50:
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
            case PplParser.NUMBER:
                {
                localContext = new TermExpressionContext(localContext);
                this.context = localContext;
                previousContext = localContext;

                this.state = 336;
                this.expressionTerm(0);
                }
                break;
            case PplParser.T__17:
                {
                localContext = new NotExpressionContext(localContext);
                this.context = localContext;
                previousContext = localContext;
                this.state = 337;
                this.match(PplParser.T__17);
                this.state = 338;
                this.expression(6);
                }
                break;
            case PplParser.T__119:
                {
                localContext = new UndecidedExpressionContext(localContext);
                this.context = localContext;
                previousContext = localContext;
                this.state = 339;
                this.undecidedReference();
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
            this.context!.stop = this.tokenStream.LT(-1);
            this.state = 356;
            this.errorHandler.sync(this);
            alternative = this.interpreter.adaptivePredict(this.tokenStream, 23, this.context);
            while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                if (alternative === 1) {
                    if (this.parseListeners != null) {
                        this.triggerExitRuleEvent();
                    }
                    previousContext = localContext;
                    {
                    this.state = 354;
                    this.errorHandler.sync(this);
                    switch (this.interpreter.adaptivePredict(this.tokenStream, 22, this.context) ) {
                    case 1:
                        {
                        localContext = new InequalityExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 342;
                        if (!(this.precpred(this.context, 5))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 5)");
                        }
                        this.state = 343;
                        _la = this.tokenStream.LA(1);
                        if(!((((_la) & ~0x1F) === 0 && ((1 << _la) & 7864320) !== 0))) {
                        this.errorHandler.recoverInline(this);
                        }
                        else {
                            this.errorHandler.reportMatch(this);
                            this.consume();
                        }
                        this.state = 344;
                        this.expression(6);
                        }
                        break;
                    case 2:
                        {
                        localContext = new MembershipExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 345;
                        if (!(this.precpred(this.context, 4))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 4)");
                        }
                        this.state = 346;
                        this.match(PplParser.T__22);
                        this.state = 347;
                        this.expression(5);
                        }
                        break;
                    case 3:
                        {
                        localContext = new AndExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 348;
                        if (!(this.precpred(this.context, 3))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 3)");
                        }
                        this.state = 349;
                        this.match(PplParser.T__23);
                        this.state = 350;
                        this.expression(4);
                        }
                        break;
                    case 4:
                        {
                        localContext = new OrExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 351;
                        if (!(this.precpred(this.context, 2))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 2)");
                        }
                        this.state = 352;
                        this.match(PplParser.T__24);
                        this.state = 353;
                        this.expression(3);
                        }
                        break;
                    }
                    }
                }
                this.state = 358;
                this.errorHandler.sync(this);
                alternative = this.interpreter.adaptivePredict(this.tokenStream, 23, this.context);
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
        let _startState = 32;
        this.enterRecursionRule(localContext, 32, PplParser.RULE_expressionTerm, _p);
        try {
            let alternative: number;
            this.enterOuterAlt(localContext, 1);
            {
            {
            localContext = new TermExpressionTermContext(localContext);
            this.context = localContext;
            previousContext = localContext;

            this.state = 360;
            this.term();
            }
            this.context!.stop = this.tokenStream.LT(-1);
            this.state = 367;
            this.errorHandler.sync(this);
            alternative = this.interpreter.adaptivePredict(this.tokenStream, 24, this.context);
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
                    this.state = 362;
                    if (!(this.precpred(this.context, 1))) {
                        throw this.createFailedPredicateException("this.precpred(this.context, 1)");
                    }
                    this.state = 363;
                    this.match(PplParser.T__25);
                    this.state = 364;
                    this.qualifiedInvocation();
                    }
                    }
                }
                this.state = 369;
                this.errorHandler.sync(this);
                alternative = this.interpreter.adaptivePredict(this.tokenStream, 24, this.context);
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
        this.enterRule(localContext, 34, PplParser.RULE_term);
        try {
            this.state = 377;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
                localContext = new InvocationTermContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 370;
                this.invocation();
                }
                break;
            case PplParser.T__49:
            case PplParser.T__50:
            case PplParser.NUMBER:
                localContext = new LiteralTermContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 371;
                this.literal();
                }
                break;
            case PplParser.T__28:
                localContext = new IntervalSelectorTermContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 372;
                this.intervalSelector();
                }
                break;
            case PplParser.T__26:
                localContext = new ParenthesizedTermContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 373;
                this.match(PplParser.T__26);
                this.state = 374;
                this.expression(0);
                this.state = 375;
                this.match(PplParser.T__27);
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
        this.enterRule(localContext, 36, PplParser.RULE_intervalSelector);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 379;
            this.match(PplParser.T__28);
            this.state = 380;
            _la = this.tokenStream.LA(1);
            if(!(_la === 27 || _la === 30)) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            this.state = 381;
            this.expression(0);
            this.state = 382;
            this.match(PplParser.T__5);
            this.state = 383;
            this.expression(0);
            this.state = 384;
            _la = this.tokenStream.LA(1);
            if(!(_la === 28 || _la === 31)) {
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
        this.enterRule(localContext, 38, PplParser.RULE_quantity);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 386;
            this.match(PplParser.NUMBER);
            this.state = 388;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 26, this.context) ) {
            case 1:
                {
                this.state = 387;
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
        this.enterRule(localContext, 40, PplParser.RULE_unit);
        try {
            this.state = 393;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__31:
            case PplParser.T__32:
            case PplParser.T__33:
            case PplParser.T__34:
            case PplParser.T__35:
            case PplParser.T__36:
            case PplParser.T__37:
            case PplParser.T__38:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 390;
                this.dateTimePrecision();
                }
                break;
            case PplParser.T__39:
            case PplParser.T__40:
            case PplParser.T__41:
            case PplParser.T__42:
            case PplParser.T__43:
            case PplParser.T__44:
            case PplParser.T__45:
            case PplParser.T__46:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 391;
                this.pluralDateTimePrecision();
                }
                break;
            case PplParser.STRING:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 392;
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
        this.enterRule(localContext, 42, PplParser.RULE_dateTimePrecision);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 395;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 255) !== 0))) {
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
        this.enterRule(localContext, 44, PplParser.RULE_pluralDateTimePrecision);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 397;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 40)) & ~0x1F) === 0 && ((1 << (_la - 40)) & 255) !== 0))) {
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
        this.enterRule(localContext, 46, PplParser.RULE_qualifiedInvocation);
        try {
            localContext = new QualifiedMemberInvocationContext(localContext);
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 402;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
                {
                this.state = 399;
                this.referentialIdentifier();
                }
                break;
            case PplParser.T__47:
                {
                this.state = 400;
                this.match(PplParser.T__47);
                }
                break;
            case PplParser.T__48:
                {
                this.state = 401;
                this.match(PplParser.T__48);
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
        this.enterRule(localContext, 48, PplParser.RULE_invocation);
        try {
            localContext = new MemberInvocationContext(localContext);
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 404;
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
        this.enterRule(localContext, 50, PplParser.RULE_literal);
        let _la: number;
        try {
            this.state = 408;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__49:
            case PplParser.T__50:
                localContext = new BooleanLiteralContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 406;
                _la = this.tokenStream.LA(1);
                if(!(_la === 50 || _la === 51)) {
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
                this.state = 407;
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
        this.enterRule(localContext, 52, PplParser.RULE_qualifiedIdentifier);
        try {
            let alternative: number;
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 415;
            this.errorHandler.sync(this);
            alternative = this.interpreter.adaptivePredict(this.tokenStream, 30, this.context);
            while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                if (alternative === 1) {
                    {
                    {
                    this.state = 410;
                    this.qualifier();
                    this.state = 411;
                    this.match(PplParser.T__25);
                    }
                    }
                }
                this.state = 417;
                this.errorHandler.sync(this);
                alternative = this.interpreter.adaptivePredict(this.tokenStream, 30, this.context);
            }
            this.state = 418;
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
        this.enterRule(localContext, 54, PplParser.RULE_qualifier);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 420;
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
        this.enterRule(localContext, 56, PplParser.RULE_referentialIdentifier);
        try {
            this.enterOuterAlt(localContext, 1);
            {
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
    public identifier(): IdentifierContext {
        let localContext = new IdentifierContext(this.context, this.state);
        this.enterRule(localContext, 58, PplParser.RULE_identifier);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 424;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 259)) & ~0x1F) === 0 && ((1 << (_la - 259)) & 7) !== 0))) {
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
    public reference(): ReferenceContext {
        let localContext = new ReferenceContext(this.context, this.state);
        this.enterRule(localContext, 60, PplParser.RULE_reference);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 429;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 31, this.context) ) {
            case 1:
                {
                this.state = 426;
                this.identifier();
                this.state = 427;
                this.match(PplParser.T__25);
                }
                break;
            }
            this.state = 431;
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
    public annotation(): AnnotationContext {
        let localContext = new AnnotationContext(this.context, this.state);
        this.enterRule(localContext, 62, PplParser.RULE_annotation);
        try {
            this.state = 435;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__51:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 433;
                this.citesClause();
                }
                break;
            case PplParser.T__52:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 434;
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
        this.enterRule(localContext, 64, PplParser.RULE_citesClause);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 437;
            this.match(PplParser.T__51);
            this.state = 438;
            this.reference();
            this.state = 443;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 6) {
                {
                {
                this.state = 439;
                this.match(PplParser.T__5);
                this.state = 440;
                this.reference();
                }
                }
                this.state = 445;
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
        this.enterRule(localContext, 66, PplParser.RULE_rationaleClause);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 446;
            this.match(PplParser.T__52);
            this.state = 447;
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
        this.enterRule(localContext, 68, PplParser.RULE_expansionDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 449;
            this.match(PplParser.T__53);
            this.state = 450;
            this.reference();
            this.state = 451;
            this.match(PplParser.T__54);
            this.state = 452;
            this.reference();
            this.state = 457;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 6) {
                {
                {
                this.state = 453;
                this.match(PplParser.T__5);
                this.state = 454;
                this.reference();
                }
                }
                this.state = 459;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 460;
            this.match(PplParser.T__55);
            this.state = 474;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__56:
                {
                this.state = 461;
                this.match(PplParser.T__56);
                }
                break;
            case PplParser.T__7:
                {
                this.state = 462;
                this.match(PplParser.T__7);
                this.state = 471;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 262) {
                    {
                    this.state = 463;
                    this.expansionCode();
                    this.state = 468;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                    while (_la === 6) {
                        {
                        {
                        this.state = 464;
                        this.match(PplParser.T__5);
                        this.state = 465;
                        this.expansionCode();
                        }
                        }
                        this.state = 470;
                        this.errorHandler.sync(this);
                        _la = this.tokenStream.LA(1);
                    }
                    }
                }

                this.state = 473;
                this.match(PplParser.T__8);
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
        this.enterRule(localContext, 70, PplParser.RULE_expansionCode);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 476;
            this.codeId();
            this.state = 477;
            this.match(PplParser.T__57);
            this.state = 478;
            this.reference();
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
        this.enterRule(localContext, 72, PplParser.RULE_coversDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 480;
            this.match(PplParser.T__54);
            this.state = 481;
            this.match(PplParser.STRING);
            this.state = 482;
            this.match(PplParser.T__58);
            this.state = 483;
            this.match(PplParser.NUMBER);
            this.state = 484;
            this.match(PplParser.T__59);
            this.state = 485;
            this.match(PplParser.NUMBER);
            this.state = 489;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 18) {
                {
                {
                this.state = 486;
                this.notARule();
                }
                }
                this.state = 491;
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
        this.enterRule(localContext, 74, PplParser.RULE_notARule);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 492;
            this.match(PplParser.T__17);
            this.state = 493;
            this.match(PplParser.T__60);
            this.state = 494;
            this.match(PplParser.T__61);
            this.state = 495;
            this.match(PplParser.T__58);
            this.state = 496;
            this.match(PplParser.NUMBER);
            this.state = 497;
            this.match(PplParser.T__59);
            this.state = 498;
            this.match(PplParser.NUMBER);
            this.state = 499;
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
        this.enterRule(localContext, 76, PplParser.RULE_citationDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 501;
            this.match(PplParser.T__62);
            this.state = 502;
            this.identifier();
            this.state = 503;
            this.citationClause();
            this.state = 508;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 52)) & ~0x1F) === 0 && ((1 << (_la - 52)) & 28803) !== 0)) {
                {
                this.state = 506;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__58:
                case PplParser.T__63:
                case PplParser.T__64:
                case PplParser.T__65:
                    {
                    this.state = 504;
                    this.citationClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 505;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 510;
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
        this.enterRule(localContext, 78, PplParser.RULE_citationClause);
        try {
            this.state = 523;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__63:
                localContext = new CitationFileContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 511;
                this.match(PplParser.T__63);
                this.state = 512;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__64:
                localContext = new CitationSha256Context(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 513;
                this.match(PplParser.T__64);
                this.state = 514;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__58:
                localContext = new CitationLinesContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 515;
                this.match(PplParser.T__58);
                this.state = 516;
                this.match(PplParser.NUMBER);
                this.state = 517;
                this.match(PplParser.T__59);
                this.state = 518;
                this.match(PplParser.NUMBER);
                }
                break;
            case PplParser.T__65:
                localContext = new CitationQuoteContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 519;
                this.match(PplParser.T__65);
                this.state = 520;
                this.match(PplParser.T__66);
                this.state = 521;
                this.match(PplParser.NUMBER);
                this.state = 522;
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
        this.enterRule(localContext, 80, PplParser.RULE_periodDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 525;
            this.match(PplParser.T__67);
            this.state = 526;
            this.identifier();
            this.state = 531;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 52)) & ~0x1F) === 0 && ((1 << (_la - 52)) & 319946755) !== 0)) {
                {
                this.state = 529;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__68:
                case PplParser.T__71:
                case PplParser.T__75:
                case PplParser.T__76:
                case PplParser.T__79:
                    {
                    this.state = 527;
                    this.periodClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 528;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 533;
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
        this.enterRule(localContext, 82, PplParser.RULE_periodClause);
        let _la: number;
        try {
            this.state = 558;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__68:
                localContext = new PeriodOneForEachContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 534;
                this.match(PplParser.T__68);
                this.state = 535;
                this.match(PplParser.T__69);
                this.state = 536;
                this.match(PplParser.T__70);
                this.state = 537;
                this.identifier();
                }
                break;
            case PplParser.T__71:
                localContext = new PeriodStartsContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 538;
                this.match(PplParser.T__71);
                this.state = 546;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__72:
                    {
                    this.state = 539;
                    this.match(PplParser.T__72);
                    }
                    break;
                case PplParser.NUMBER:
                    {
                    this.state = 540;
                    this.quantity();
                    this.state = 541;
                    _la = this.tokenStream.LA(1);
                    if(!(_la === 74 || _la === 75)) {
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
                    this.state = 543;
                    this.identifier();
                    this.state = 544;
                    this.match(PplParser.T__73);
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                this.state = 548;
                this.reference();
                }
                break;
            case PplParser.T__75:
                localContext = new PeriodEndsContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 549;
                this.match(PplParser.T__75);
                this.state = 550;
                this.match(PplParser.T__72);
                this.state = 551;
                this.reference();
                }
                break;
            case PplParser.T__76:
                localContext = new PeriodLastsContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 552;
                this.match(PplParser.T__76);
                this.state = 553;
                this.match(PplParser.T__77);
                this.state = 554;
                this.match(PplParser.T__78);
                this.state = 555;
                this.quantity();
                }
                break;
            case PplParser.T__79:
                localContext = new PeriodCheckVisitsContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 556;
                this.match(PplParser.T__79);
                this.state = 557;
                this.match(PplParser.T__80);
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
        this.enterRule(localContext, 84, PplParser.RULE_evidenceDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 560;
            this.match(PplParser.T__81);
            this.state = 561;
            this.identifier();
            this.state = 564;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 15) {
                {
                this.state = 562;
                this.match(PplParser.T__14);
                this.state = 563;
                this.undecidedReference();
                }
            }

            this.state = 570;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 18 || ((((_la - 52)) & ~0x1F) === 0 && ((1 << (_la - 52)) & 2147483651) !== 0) || ((((_la - 85)) & ~0x1F) === 0 && ((1 << (_la - 85)) & 296703) !== 0)) {
                {
                this.state = 568;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__17:
                case PplParser.T__82:
                case PplParser.T__84:
                case PplParser.T__85:
                case PplParser.T__86:
                case PplParser.T__87:
                case PplParser.T__88:
                case PplParser.T__89:
                case PplParser.T__90:
                case PplParser.T__91:
                case PplParser.T__93:
                case PplParser.T__94:
                case PplParser.T__99:
                case PplParser.T__102:
                    {
                    this.state = 566;
                    this.evidenceClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 567;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 572;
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
        this.enterRule(localContext, 86, PplParser.RULE_evidenceClause);
        try {
            this.state = 580;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__17:
            case PplParser.T__85:
            case PplParser.T__86:
            case PplParser.T__87:
            case PplParser.T__88:
            case PplParser.T__89:
            case PplParser.T__90:
            case PplParser.T__91:
            case PplParser.T__93:
            case PplParser.T__94:
            case PplParser.T__99:
            case PplParser.T__102:
                localContext = new EvidenceSelectionContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 573;
                this.selectionClause();
                }
                break;
            case PplParser.T__82:
                localContext = new EvidenceEstablishedContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 574;
                this.match(PplParser.T__82);
                this.state = 575;
                this.match(PplParser.T__83);
                this.state = 576;
                this.criterion();
                }
                break;
            case PplParser.T__84:
                localContext = new EvidenceRefutedContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 577;
                this.match(PplParser.T__84);
                this.state = 578;
                this.match(PplParser.T__83);
                this.state = 579;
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
        this.enterRule(localContext, 88, PplParser.RULE_selectionClause);
        let _la: number;
        try {
            this.state = 672;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__85:
                localContext = new SelectPolicyContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 582;
                this.match(PplParser.T__85);
                this.state = 583;
                this.match(PplParser.STRING);
                this.state = 584;
                this.match(PplParser.T__10);
                this.state = 585;
                this.versionSpecifier();
                }
                break;
            case PplParser.T__86:
                localContext = new SelectRecordsContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 586;
                this.match(PplParser.T__86);
                this.state = 587;
                this.match(PplParser.STRING);
                this.state = 588;
                this.match(PplParser.T__10);
                this.state = 589;
                this.versionSpecifier();
                }
                break;
            case PplParser.T__87:
                localContext = new SelectSourcesContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 590;
                this.match(PplParser.T__87);
                this.state = 591;
                this.match(PplParser.STRING);
                this.state = 596;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 592;
                    this.match(PplParser.T__5);
                    this.state = 593;
                    this.match(PplParser.STRING);
                    }
                    }
                    this.state = 598;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__88:
                localContext = new SelectConceptContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 599;
                this.match(PplParser.T__88);
                this.state = 600;
                this.match(PplParser.T__22);
                this.state = 601;
                this.reference();
                }
                break;
            case PplParser.T__89:
                localContext = new SelectCorrectionsContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 602;
                this.match(PplParser.T__89);
                this.state = 603;
                this.match(PplParser.STRING);
                this.state = 604;
                this.match(PplParser.T__10);
                this.state = 605;
                this.versionSpecifier();
                }
                break;
            case PplParser.T__90:
                localContext = new SelectAdmitContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 606;
                this.match(PplParser.T__90);
                this.state = 607;
                this.admitRule();
                this.state = 612;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 608;
                    this.match(PplParser.T__5);
                    this.state = 609;
                    this.admitRule();
                    }
                    }
                    this.state = 614;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__91:
                localContext = new SelectCurrentContext(localContext);
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 615;
                this.match(PplParser.T__91);
                this.state = 616;
                this.match(PplParser.T__92);
                this.state = 617;
                this.quantity();
                }
                break;
            case PplParser.T__93:
                localContext = new SelectCountsFromContext(localContext);
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 618;
                this.match(PplParser.T__93);
                this.state = 619;
                this.match(PplParser.T__57);
                this.state = 620;
                this.quantity();
                this.state = 621;
                this.match(PplParser.T__74);
                this.state = 622;
                this.reference();
                this.state = 624;
                this.errorHandler.sync(this);
                switch (this.interpreter.adaptivePredict(this.tokenStream, 52, this.context) ) {
                case 1:
                    {
                    this.state = 623;
                    this.countsWhenMissing();
                    }
                    break;
                }
                }
                break;
            case PplParser.T__17:
                localContext = new SelectNotWithinContext(localContext);
                this.enterOuterAlt(localContext, 9);
                {
                this.state = 626;
                this.match(PplParser.T__17);
                this.state = 627;
                this.match(PplParser.T__92);
                this.state = 628;
                this.quantity();
                this.state = 629;
                this.match(PplParser.T__74);
                this.state = 630;
                this.reference();
                this.state = 632;
                this.errorHandler.sync(this);
                switch (this.interpreter.adaptivePredict(this.tokenStream, 53, this.context) ) {
                case 1:
                    {
                    this.state = 631;
                    this.countsWhenMissing();
                    }
                    break;
                }
                }
                break;
            case PplParser.T__94:
                localContext = new SelectUseContext(localContext);
                this.enterOuterAlt(localContext, 10);
                {
                this.state = 634;
                this.match(PplParser.T__94);
                this.state = 635;
                _la = this.tokenStream.LA(1);
                if(!(((((_la - 96)) & ~0x1F) === 0 && ((1 << (_la - 96)) & 7) !== 0))) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 646;
                this.errorHandler.sync(this);
                switch (this.interpreter.adaptivePredict(this.tokenStream, 55, this.context) ) {
                case 1:
                    {
                    this.state = 636;
                    this.match(PplParser.T__98);
                    this.state = 637;
                    this.match(PplParser.T__83);
                    this.state = 638;
                    this.usePair();
                    this.state = 643;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                    while (_la === 6) {
                        {
                        {
                        this.state = 639;
                        this.match(PplParser.T__5);
                        this.state = 640;
                        this.usePair();
                        }
                        }
                        this.state = 645;
                        this.errorHandler.sync(this);
                        _la = this.tokenStream.LA(1);
                    }
                    }
                    break;
                }
                }
                break;
            case PplParser.T__99:
                localContext = new SelectAskContext(localContext);
                this.enterOuterAlt(localContext, 11);
                {
                this.state = 648;
                this.match(PplParser.T__99);
                this.state = 649;
                this.match(PplParser.T__100);
                this.state = 650;
                this.match(PplParser.STRING);
                this.state = 651;
                this.match(PplParser.T__101);
                this.state = 652;
                this.match(PplParser.STRING);
                this.state = 657;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 653;
                    this.match(PplParser.T__5);
                    this.state = 654;
                    this.match(PplParser.STRING);
                    }
                    }
                    this.state = 659;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 661;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 115) {
                    {
                    this.state = 660;
                    this.settlesClause();
                    }
                }

                }
                break;
            case PplParser.T__102:
                localContext = new SelectDuringContext(localContext);
                this.enterOuterAlt(localContext, 12);
                {
                this.state = 663;
                this.match(PplParser.T__102);
                this.state = 664;
                _la = this.tokenStream.LA(1);
                if(!(_la === 92 || _la === 104)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 665;
                this.reference();
                this.state = 670;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 105) {
                    {
                    this.state = 666;
                    this.match(PplParser.T__104);
                    this.state = 667;
                    this.quantity();
                    this.state = 668;
                    this.match(PplParser.T__74);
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
        this.enterRule(localContext, 90, PplParser.RULE_countsWhenMissing);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 674;
            this.match(PplParser.T__93);
            this.state = 675;
            this.match(PplParser.T__83);
            this.state = 676;
            this.match(PplParser.T__105);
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
        this.enterRule(localContext, 92, PplParser.RULE_usePair);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 678;
            this.useClass();
            this.state = 679;
            this.match(PplParser.T__106);
            this.state = 680;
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
        this.enterRule(localContext, 94, PplParser.RULE_useClass);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 682;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 83)) & ~0x1F) === 0 && ((1 << (_la - 83)) & 33554437) !== 0))) {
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
        this.enterRule(localContext, 96, PplParser.RULE_admitRule);
        let _la: number;
        try {
            let alternative: number;
            this.state = 700;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__108:
                localContext = new AdmitEpisodeContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 684;
                this.match(PplParser.T__108);
                this.state = 685;
                _la = this.tokenStream.LA(1);
                if(!(((((_la - 104)) & ~0x1F) === 0 && ((1 << (_la - 104)) & 193) !== 0))) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                break;
            case PplParser.T__111:
                localContext = new AdmitEncounterContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 686;
                this.match(PplParser.T__111);
                this.state = 687;
                _la = this.tokenStream.LA(1);
                if(!(_la === 110 || _la === 111)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                break;
            case PplParser.T__112:
                localContext = new AdmitKindContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 688;
                this.match(PplParser.T__112);
                this.state = 698;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__56:
                    {
                    this.state = 689;
                    this.match(PplParser.T__56);
                    }
                    break;
                case PplParser.STRING:
                    {
                    this.state = 690;
                    this.match(PplParser.STRING);
                    this.state = 695;
                    this.errorHandler.sync(this);
                    alternative = this.interpreter.adaptivePredict(this.tokenStream, 60, this.context);
                    while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                        if (alternative === 1) {
                            {
                            {
                            this.state = 691;
                            this.match(PplParser.T__5);
                            this.state = 692;
                            this.match(PplParser.STRING);
                            }
                            }
                        }
                        this.state = 697;
                        this.errorHandler.sync(this);
                        alternative = this.interpreter.adaptivePredict(this.tokenStream, 60, this.context);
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
        this.enterRule(localContext, 98, PplParser.RULE_criterion);
        try {
            this.state = 707;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 702;
                this.identifier();
                this.state = 703;
                this.match(PplParser.T__113);
                this.state = 704;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__119:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 706;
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
        this.enterRule(localContext, 100, PplParser.RULE_settlesClause);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 709;
            this.match(PplParser.T__114);
            this.state = 710;
            this.settledCause();
            this.state = 715;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 6) {
                {
                {
                this.state = 711;
                this.match(PplParser.T__5);
                this.state = 712;
                this.settledCause();
                }
                }
                this.state = 717;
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
        this.enterRule(localContext, 102, PplParser.RULE_settledCause);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 718;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 106)) & ~0x1F) === 0 && ((1 << (_la - 106)) & 7173) !== 0))) {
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
        this.enterRule(localContext, 104, PplParser.RULE_applicabilityDeclaration);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 720;
            this.match(PplParser.T__118);
            this.state = 721;
            this.identifier();
            this.state = 722;
            this.match(PplParser.T__14);
            this.state = 723;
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
        this.enterRule(localContext, 106, PplParser.RULE_undecidedDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 725;
            this.match(PplParser.T__119);
            this.state = 726;
            this.identifier();
            this.state = 727;
            this.match(PplParser.T__14);
            this.state = 728;
            this.undecidedType();
            this.state = 732;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                this.state = 732;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__120:
                    {
                    this.state = 729;
                    this.match(PplParser.T__120);
                    this.state = 730;
                    this.match(PplParser.STRING);
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 731;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 734;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            } while (_la === 52 || _la === 53 || _la === 121);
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
        this.enterRule(localContext, 108, PplParser.RULE_undecidedType);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 736;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 122)) & ~0x1F) === 0 && ((1 << (_la - 122)) & 31) !== 0))) {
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
        this.enterRule(localContext, 110, PplParser.RULE_undecidedReference);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 738;
            this.match(PplParser.T__119);
            this.state = 739;
            this.reference();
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
        this.enterRule(localContext, 112, PplParser.RULE_findingDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 741;
            this.match(PplParser.T__126);
            this.state = 742;
            this.identifier();
            this.state = 743;
            this.match(PplParser.T__14);
            this.state = 744;
            this.expression(0);
            this.state = 747;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                this.state = 747;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__127:
                case PplParser.T__128:
                case PplParser.T__129:
                    {
                    this.state = 745;
                    this.findingClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 746;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 749;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            } while (_la === 52 || _la === 53 || ((((_la - 128)) & ~0x1F) === 0 && ((1 << (_la - 128)) & 7) !== 0));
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
        this.enterRule(localContext, 114, PplParser.RULE_findingClause);
        try {
            this.state = 757;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__127:
                localContext = new FindingLabelContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 751;
                this.match(PplParser.T__127);
                this.state = 752;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__128:
                localContext = new FindingHeadingContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 753;
                this.match(PplParser.T__128);
                this.state = 754;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__129:
                localContext = new FindingUrgencyContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 755;
                this.match(PplParser.T__129);
                this.state = 756;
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
        this.enterRule(localContext, 116, PplParser.RULE_recommendationDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 759;
            this.match(PplParser.T__130);
            this.state = 760;
            this.identifier();
            this.state = 763;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                this.state = 763;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__131:
                case PplParser.T__134:
                case PplParser.T__136:
                case PplParser.T__137:
                case PplParser.T__140:
                case PplParser.T__141:
                case PplParser.T__142:
                case PplParser.T__143:
                case PplParser.T__144:
                    {
                    this.state = 761;
                    this.recommendationClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 762;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 765;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            } while (_la === 52 || _la === 53 || ((((_la - 132)) & ~0x1F) === 0 && ((1 << (_la - 132)) & 15977) !== 0));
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
        this.enterRule(localContext, 118, PplParser.RULE_recommendationClause);
        let _la: number;
        try {
            this.state = 818;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 77, this.context) ) {
            case 1:
                localContext = new RecommendationActionContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 767;
                this.match(PplParser.T__131);
                this.state = 778;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__132:
                    {
                    this.state = 768;
                    this.match(PplParser.T__132);
                    this.state = 769;
                    this.match(PplParser.STRING);
                    }
                    break;
                case PplParser.T__133:
                    {
                    this.state = 770;
                    this.match(PplParser.T__133);
                    this.state = 771;
                    this.match(PplParser.STRING);
                    this.state = 775;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                    while (((((_la - 148)) & ~0x1F) === 0 && ((1 << (_la - 148)) & 207) !== 0)) {
                        {
                        {
                        this.state = 772;
                        this.medicationClause();
                        }
                        }
                        this.state = 777;
                        this.errorHandler.sync(this);
                        _la = this.tokenStream.LA(1);
                    }
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                break;
            case 2:
                localContext = new RecommendationDirectionContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 780;
                this.match(PplParser.T__134);
                this.state = 781;
                _la = this.tokenStream.LA(1);
                if(!(_la === 70 || _la === 136)) {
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
                this.state = 782;
                this.match(PplParser.T__136);
                this.state = 783;
                _la = this.tokenStream.LA(1);
                if(!(_la === 57 || _la === 262)) {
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
                this.state = 784;
                this.match(PplParser.T__137);
                this.state = 785;
                this.match(PplParser.T__83);
                this.state = 786;
                this.expression(0);
                }
                break;
            case 5:
                localContext = new RecommendationByRoutesContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 787;
                this.match(PplParser.T__137);
                this.state = 788;
                this.match(PplParser.T__138);
                this.state = 789;
                this.match(PplParser.T__139);
                }
                break;
            case 6:
                localContext = new RecommendationRequiresContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 790;
                this.match(PplParser.T__140);
                this.state = 791;
                this.conditionList();
                }
                break;
            case 7:
                localContext = new RecommendationExcludedContext(localContext);
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 792;
                this.match(PplParser.T__141);
                this.state = 793;
                this.match(PplParser.T__83);
                this.state = 794;
                this.conditionList();
                }
                break;
            case 8:
                localContext = new RecommendationOverridesContext(localContext);
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 795;
                this.match(PplParser.T__142);
                this.state = 796;
                this.reference();
                this.state = 801;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 797;
                    this.match(PplParser.T__5);
                    this.state = 798;
                    this.reference();
                    }
                    }
                    this.state = 803;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case 9:
                localContext = new RecommendationSafetyContext(localContext);
                this.enterOuterAlt(localContext, 9);
                {
                this.state = 804;
                this.match(PplParser.T__143);
                this.state = 810;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.STRING:
                    {
                    this.state = 805;
                    this.match(PplParser.STRING);
                    this.state = 806;
                    this.match(PplParser.T__10);
                    this.state = 807;
                    this.versionSpecifier();
                    }
                    break;
                case PplParser.T__119:
                    {
                    this.state = 808;
                    this.undecidedReference();
                    }
                    break;
                case PplParser.T__56:
                    {
                    this.state = 809;
                    this.match(PplParser.T__56);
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
                this.state = 812;
                this.match(PplParser.T__144);
                this.state = 813;
                this.match(PplParser.T__100);
                this.state = 816;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 146) {
                    {
                    this.state = 814;
                    this.match(PplParser.T__145);
                    this.state = 815;
                    this.match(PplParser.T__146);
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
    public medicationClause(): MedicationClauseContext {
        let localContext = new MedicationClauseContext(this.context, this.state);
        this.enterRule(localContext, 120, PplParser.RULE_medicationClause);
        let _la: number;
        try {
            this.state = 853;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__147:
                localContext = new MedicationDrugContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 820;
                this.match(PplParser.T__147);
                this.state = 821;
                this.match(PplParser.T__22);
                this.state = 822;
                this.reference();
                }
                break;
            case PplParser.T__148:
                localContext = new MedicationDoseContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 823;
                this.match(PplParser.T__148);
                this.state = 824;
                this.doseAmount();
                this.state = 834;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 4) {
                    {
                    this.state = 825;
                    this.match(PplParser.T__3);
                    this.state = 826;
                    this.reference();
                    this.state = 831;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                    while (_la === 6) {
                        {
                        {
                        this.state = 827;
                        this.match(PplParser.T__5);
                        this.state = 828;
                        this.dosePart();
                        }
                        }
                        this.state = 833;
                        this.errorHandler.sync(this);
                        _la = this.tokenStream.LA(1);
                    }
                    }
                }

                }
                break;
            case PplParser.T__149:
                localContext = new MedicationRouteContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 836;
                this.match(PplParser.T__149);
                this.state = 837;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__150:
                localContext = new MedicationFrequencyContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 838;
                this.match(PplParser.T__150);
                this.state = 844;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__151:
                    {
                    this.state = 839;
                    this.match(PplParser.T__151);
                    }
                    break;
                case PplParser.T__28:
                case PplParser.NUMBER:
                    {
                    this.state = 840;
                    this.frequencyTimes();
                    this.state = 841;
                    this.match(PplParser.T__152);
                    this.state = 842;
                    this.quantity();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                break;
            case PplParser.T__153:
                localContext = new MedicationDurationContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 846;
                this.match(PplParser.T__153);
                this.state = 849;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__56:
                    {
                    this.state = 847;
                    this.match(PplParser.T__56);
                    }
                    break;
                case PplParser.T__28:
                case PplParser.NUMBER:
                    {
                    this.state = 848;
                    this.doseAmount();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                break;
            case PplParser.T__154:
                localContext = new MedicationNoteContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 851;
                this.match(PplParser.T__154);
                this.state = 852;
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
    public doseAmount(): DoseAmountContext {
        let localContext = new DoseAmountContext(this.context, this.state);
        this.enterRule(localContext, 122, PplParser.RULE_doseAmount);
        try {
            this.state = 863;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.NUMBER:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 855;
                this.quantity();
                }
                break;
            case PplParser.T__28:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 856;
                this.match(PplParser.T__28);
                this.state = 857;
                this.match(PplParser.T__29);
                this.state = 858;
                this.quantity();
                this.state = 859;
                this.match(PplParser.T__5);
                this.state = 860;
                this.quantity();
                this.state = 861;
                this.match(PplParser.T__30);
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
    public dosePart(): DosePartContext {
        let localContext = new DosePartContext(this.context, this.state);
        this.enterRule(localContext, 124, PplParser.RULE_dosePart);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 865;
            this.doseAmount();
            this.state = 866;
            this.match(PplParser.T__3);
            this.state = 867;
            this.reference();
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
    public frequencyTimes(): FrequencyTimesContext {
        let localContext = new FrequencyTimesContext(this.context, this.state);
        this.enterRule(localContext, 126, PplParser.RULE_frequencyTimes);
        try {
            this.state = 876;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.NUMBER:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 869;
                this.match(PplParser.NUMBER);
                }
                break;
            case PplParser.T__28:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 870;
                this.match(PplParser.T__28);
                this.state = 871;
                this.match(PplParser.T__29);
                this.state = 872;
                this.match(PplParser.NUMBER);
                this.state = 873;
                this.match(PplParser.T__5);
                this.state = 874;
                this.match(PplParser.NUMBER);
                this.state = 875;
                this.match(PplParser.T__30);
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
    public conditionList(): ConditionListContext {
        let localContext = new ConditionListContext(this.context, this.state);
        this.enterRule(localContext, 128, PplParser.RULE_conditionList);
        let _la: number;
        try {
            this.state = 890;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 86, this.context) ) {
            case 1:
                localContext = new NoConditionsContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 878;
                this.match(PplParser.T__56);
                }
                break;
            case 2:
                localContext = new UndecidedConditionsContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 879;
                this.match(PplParser.T__119);
                this.state = 880;
                this.match(PplParser.T__155);
                this.state = 881;
                this.reference();
                }
                break;
            case 3:
                localContext = new SomeConditionsContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 882;
                this.expression(0);
                this.state = 887;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 883;
                    this.match(PplParser.T__5);
                    this.state = 884;
                    this.expression(0);
                    }
                    }
                    this.state = 889;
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
        this.enterRule(localContext, 130, PplParser.RULE_rootDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 892;
            this.match(PplParser.T__156);
            this.state = 893;
            this.identifier();
            this.state = 894;
            this.match(PplParser.T__83);
            this.state = 895;
            this.expression(0);
            this.state = 899;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 52 || _la === 53) {
                {
                {
                this.state = 896;
                this.annotation();
                }
                }
                this.state = 901;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 902;
            this.match(PplParser.T__7);
            this.state = 906;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 158)) & ~0x1F) === 0 && ((1 << (_la - 158)) & 31) !== 0)) {
                {
                {
                this.state = 903;
                this.nodeItem();
                }
                }
                this.state = 908;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 909;
            this.match(PplParser.T__8);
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
        this.enterRule(localContext, 132, PplParser.RULE_rootGroup);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 911;
            this.match(PplParser.T__157);
            this.state = 912;
            this.identifier();
            this.state = 916;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 52 || _la === 53) {
                {
                {
                this.state = 913;
                this.annotation();
                }
                }
                this.state = 918;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 919;
            this.match(PplParser.T__7);
            this.state = 924;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 157 || _la === 158) {
                {
                this.state = 922;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__156:
                    {
                    this.state = 920;
                    this.rootDeclaration();
                    }
                    break;
                case PplParser.T__157:
                    {
                    this.state = 921;
                    this.rootGroup();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 926;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 927;
            this.match(PplParser.T__8);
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
        this.enterRule(localContext, 134, PplParser.RULE_nodeItem);
        let _la: number;
        try {
            this.state = 995;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__158:
                localContext = new StepItemContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 929;
                this.match(PplParser.T__158);
                this.state = 930;
                this.identifier();
                this.state = 931;
                this.match(PplParser.T__83);
                this.state = 932;
                this.expression(0);
                this.state = 936;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 933;
                    this.annotation();
                    }
                    }
                    this.state = 938;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 939;
                this.match(PplParser.T__7);
                this.state = 943;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (((((_la - 158)) & ~0x1F) === 0 && ((1 << (_la - 158)) & 31) !== 0)) {
                    {
                    {
                    this.state = 940;
                    this.nodeItem();
                    }
                    }
                    this.state = 945;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 946;
                this.match(PplParser.T__8);
                }
                break;
            case PplParser.T__159:
                localContext = new ChoiceItemContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 948;
                this.match(PplParser.T__159);
                this.state = 949;
                this.identifier();
                this.state = 950;
                this.match(PplParser.T__68);
                this.state = 951;
                this.match(PplParser.T__3);
                this.state = 955;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 952;
                    this.annotation();
                    }
                    }
                    this.state = 957;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 958;
                this.match(PplParser.T__7);
                this.state = 962;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 163) {
                    {
                    {
                    this.state = 959;
                    this.optionDeclaration();
                    }
                    }
                    this.state = 964;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 965;
                this.match(PplParser.T__8);
                }
                break;
            case PplParser.T__157:
                localContext = new GroupItemContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 967;
                this.match(PplParser.T__157);
                this.state = 968;
                this.identifier();
                this.state = 972;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 969;
                    this.annotation();
                    }
                    }
                    this.state = 974;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 975;
                this.match(PplParser.T__7);
                this.state = 979;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (((((_la - 158)) & ~0x1F) === 0 && ((1 << (_la - 158)) & 31) !== 0)) {
                    {
                    {
                    this.state = 976;
                    this.nodeItem();
                    }
                    }
                    this.state = 981;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 982;
                this.match(PplParser.T__8);
                }
                break;
            case PplParser.T__160:
                localContext = new StopItemContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 984;
                this.match(PplParser.T__160);
                this.state = 985;
                this.match(PplParser.T__83);
                this.state = 986;
                this.expression(0);
                this.state = 990;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 987;
                    this.annotation();
                    }
                    }
                    this.state = 992;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__161:
                localContext = new RecommendItemContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 993;
                this.match(PplParser.T__161);
                this.state = 994;
                this.reference();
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
        this.enterRule(localContext, 136, PplParser.RULE_optionDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 997;
            this.match(PplParser.T__162);
            this.state = 998;
            this.identifier();
            this.state = 999;
            this.match(PplParser.T__83);
            this.state = 1000;
            this.expression(0);
            this.state = 1004;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 52 || _la === 53) {
                {
                {
                this.state = 1001;
                this.annotation();
                }
                }
                this.state = 1006;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 1007;
            this.match(PplParser.T__7);
            this.state = 1011;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 158)) & ~0x1F) === 0 && ((1 << (_la - 158)) & 31) !== 0)) {
                {
                {
                this.state = 1008;
                this.nodeItem();
                }
                }
                this.state = 1013;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 1014;
            this.match(PplParser.T__8);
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
        this.enterRule(localContext, 138, PplParser.RULE_sequenceDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1016;
            this.match(PplParser.T__163);
            this.state = 1017;
            this.identifier();
            this.state = 1018;
            this.match(PplParser.T__14);
            this.state = 1019;
            this.reference();
            this.state = 1020;
            _la = this.tokenStream.LA(1);
            if(!(_la === 74 || _la === 75)) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            this.state = 1021;
            this.reference();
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
        this.enterRule(localContext, 140, PplParser.RULE_readingDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1023;
            this.match(PplParser.T__164);
            this.state = 1024;
            this.identifier();
            this.state = 1030;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 15) {
                {
                this.state = 1025;
                this.match(PplParser.T__14);
                this.state = 1026;
                this.reference();
                this.state = 1027;
                this.match(PplParser.T__77);
                this.state = 1028;
                this.reference();
                }
            }

            this.state = 1036;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 18 || ((((_la - 48)) & ~0x1F) === 0 && ((1 << (_la - 48)) & 49) !== 0) || ((((_la - 83)) & ~0x1F) === 0 && ((1 << (_la - 83)) & 1186813) !== 0) || ((((_la - 166)) & ~0x1F) === 0 && ((1 << (_la - 166)) & 19) !== 0)) {
                {
                this.state = 1034;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__17:
                case PplParser.T__47:
                case PplParser.T__82:
                case PplParser.T__84:
                case PplParser.T__85:
                case PplParser.T__86:
                case PplParser.T__87:
                case PplParser.T__88:
                case PplParser.T__89:
                case PplParser.T__90:
                case PplParser.T__91:
                case PplParser.T__93:
                case PplParser.T__94:
                case PplParser.T__99:
                case PplParser.T__102:
                case PplParser.T__165:
                case PplParser.T__166:
                case PplParser.T__169:
                    {
                    this.state = 1032;
                    this.readingClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 1033;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 1038;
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
        this.enterRule(localContext, 142, PplParser.RULE_readingClause);
        let _la: number;
        try {
            this.state = 1064;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__17:
            case PplParser.T__85:
            case PplParser.T__86:
            case PplParser.T__87:
            case PplParser.T__88:
            case PplParser.T__89:
            case PplParser.T__90:
            case PplParser.T__91:
            case PplParser.T__93:
            case PplParser.T__94:
            case PplParser.T__99:
            case PplParser.T__102:
                localContext = new ReadingSelectionContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 1039;
                this.selectionClause();
                }
                break;
            case PplParser.T__165:
                localContext = new ReadingUnitContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 1040;
                this.match(PplParser.T__165);
                this.state = 1041;
                this.unit();
                this.state = 1042;
                this.match(PplParser.T__158);
                this.state = 1043;
                this.quantity();
                }
                break;
            case PplParser.T__47:
                localContext = new ReadingValueContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 1045;
                this.match(PplParser.T__47);
                this.state = 1046;
                this.identifier();
                }
                break;
            case PplParser.T__166:
                localContext = new ReadingAdvancesContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 1047;
                this.match(PplParser.T__166);
                this.state = 1048;
                this.match(PplParser.T__167);
                this.state = 1051;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 169) {
                    {
                    this.state = 1049;
                    this.match(PplParser.T__168);
                    this.state = 1050;
                    this.reference();
                    }
                }

                }
                break;
            case PplParser.T__169:
                localContext = new ReadingReachesContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 1053;
                this.match(PplParser.T__169);
                this.state = 1054;
                this.quantity();
                this.state = 1055;
                this.match(PplParser.T__72);
                this.state = 1056;
                this.identifier();
                this.state = 1059;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 169) {
                    {
                    this.state = 1057;
                    this.match(PplParser.T__168);
                    this.state = 1058;
                    this.reference();
                    }
                }

                }
                break;
            case PplParser.T__82:
            case PplParser.T__84:
                localContext = new ReadingCriterionContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 1061;
                _la = this.tokenStream.LA(1);
                if(!(_la === 83 || _la === 85)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 1062;
                this.match(PplParser.T__83);
                this.state = 1063;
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
        this.enterRule(localContext, 144, PplParser.RULE_eventDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1066;
            this.match(PplParser.T__170);
            this.state = 1067;
            this.identifier();
            this.state = 1072;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 18 || ((((_la - 49)) & ~0x1F) === 0 && ((1 << (_la - 49)) & 25) !== 0) || ((((_la - 83)) & ~0x1F) === 0 && ((1 << (_la - 83)) & 1186813) !== 0) || _la === 172) {
                {
                this.state = 1070;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__17:
                case PplParser.T__48:
                case PplParser.T__82:
                case PplParser.T__84:
                case PplParser.T__85:
                case PplParser.T__86:
                case PplParser.T__87:
                case PplParser.T__88:
                case PplParser.T__89:
                case PplParser.T__90:
                case PplParser.T__91:
                case PplParser.T__93:
                case PplParser.T__94:
                case PplParser.T__99:
                case PplParser.T__102:
                case PplParser.T__171:
                    {
                    this.state = 1068;
                    this.eventClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 1069;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 1074;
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
        this.enterRule(localContext, 146, PplParser.RULE_eventClause);
        let _la: number;
        try {
            this.state = 1084;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__17:
            case PplParser.T__85:
            case PplParser.T__86:
            case PplParser.T__87:
            case PplParser.T__88:
            case PplParser.T__89:
            case PplParser.T__90:
            case PplParser.T__91:
            case PplParser.T__93:
            case PplParser.T__94:
            case PplParser.T__99:
            case PplParser.T__102:
                localContext = new EventSelectionContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 1075;
                this.selectionClause();
                }
                break;
            case PplParser.T__171:
                localContext = new EventDatedByContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 1076;
                this.match(PplParser.T__171);
                this.state = 1077;
                this.match(PplParser.T__138);
                this.state = 1078;
                this.identifier();
                }
                break;
            case PplParser.T__48:
                localContext = new EventElapsedContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 1079;
                this.match(PplParser.T__48);
                this.state = 1080;
                _la = this.tokenStream.LA(1);
                if(!(_la === 43 || _la === 44)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                break;
            case PplParser.T__82:
            case PplParser.T__84:
                localContext = new EventCriterionContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 1081;
                _la = this.tokenStream.LA(1);
                if(!(_la === 83 || _la === 85)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 1082;
                this.match(PplParser.T__83);
                this.state = 1083;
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
        this.enterRule(localContext, 148, PplParser.RULE_knownDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1086;
            this.match(PplParser.T__172);
            this.state = 1087;
            this.identifier();
            this.state = 1088;
            this.match(PplParser.T__14);
            this.state = 1089;
            this.reference();
            this.state = 1090;
            this.match(PplParser.T__50);
            this.state = 1091;
            this.match(PplParser.T__83);
            this.state = 1092;
            this.settledCause();
            this.state = 1097;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 6) {
                {
                {
                this.state = 1093;
                this.match(PplParser.T__5);
                this.state = 1094;
                this.settledCause();
                }
                }
                this.state = 1099;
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
        this.enterRule(localContext, 150, PplParser.RULE_onlyOneDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1100;
            this.match(PplParser.T__98);
            this.state = 1101;
            this.match(PplParser.T__68);
            this.state = 1102;
            this.identifier();
            this.state = 1103;
            this.match(PplParser.T__14);
            this.state = 1104;
            this.reference();
            this.state = 1109;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 6) {
                {
                {
                this.state = 1105;
                this.match(PplParser.T__5);
                this.state = 1106;
                this.reference();
                }
                }
                this.state = 1111;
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
        this.enterRule(localContext, 152, PplParser.RULE_caseFile);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1115;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 174) {
                {
                {
                this.state = 1112;
                this.caseDefinition();
                }
                }
                this.state = 1117;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 1118;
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
        this.enterRule(localContext, 154, PplParser.RULE_caseDefinition);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1120;
            this.match(PplParser.T__173);
            this.state = 1121;
            this.identifier();
            this.state = 1125;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 109 || _la === 112 || _la === 259) {
                {
                {
                this.state = 1122;
                this.caseStatement();
                }
                }
                this.state = 1127;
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
        this.enterRule(localContext, 156, PplParser.RULE_caseStatement);
        let _la: number;
        try {
            this.state = 1143;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 115, this.context) ) {
            case 1:
                localContext = new CaseProgramContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 1128;
                this.match(PplParser.IDENTIFIER);
                this.state = 1129;
                this.qualifiedIdentifier();
                this.state = 1130;
                this.match(PplParser.T__10);
                this.state = 1131;
                this.versionSpecifier();
                }
                break;
            case 2:
                localContext = new CaseTextContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 1133;
                this.match(PplParser.IDENTIFIER);
                this.state = 1134;
                this.match(PplParser.STRING);
                }
                break;
            case 3:
                localContext = new CaseDateContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 1135;
                this.match(PplParser.IDENTIFIER);
                this.state = 1136;
                _la = this.tokenStream.LA(1);
                if(!(_la === 264 || _la === 265)) {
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
                this.state = 1137;
                _la = this.tokenStream.LA(1);
                if(!(_la === 109 || _la === 112)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 1138;
                this.caseBinding();
                }
                break;
            case 5:
                localContext = new CaseRecordContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 1139;
                this.match(PplParser.IDENTIFIER);
                this.state = 1140;
                this.caseTuple();
                }
                break;
            case 6:
                localContext = new CaseNoneContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 1141;
                this.match(PplParser.IDENTIFIER);
                this.state = 1142;
                this.match(PplParser.T__56);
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
        this.enterRule(localContext, 158, PplParser.RULE_caseBinding);
        let _la: number;
        try {
            this.state = 1156;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.STRING:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 1145;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.IDENTIFIER:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 1146;
                this.match(PplParser.IDENTIFIER);
                this.state = 1147;
                this.match(PplParser.IDENTIFIER);
                this.state = 1148;
                this.match(PplParser.IDENTIFIER);
                this.state = 1153;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 1149;
                    this.match(PplParser.T__5);
                    this.state = 1150;
                    this.match(PplParser.IDENTIFIER);
                    }
                    }
                    this.state = 1155;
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
        this.enterRule(localContext, 160, PplParser.RULE_caseTuple);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1158;
            this.match(PplParser.T__174);
            this.state = 1159;
            this.match(PplParser.T__7);
            this.state = 1168;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 4294933694) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 4294967295) !== 0) || ((((_la - 64)) & ~0x1F) === 0 && ((1 << (_la - 64)) & 4294967295) !== 0) || ((((_la - 96)) & ~0x1F) === 0 && ((1 << (_la - 96)) & 4294967295) !== 0) || ((((_la - 128)) & ~0x1F) === 0 && ((1 << (_la - 128)) & 4294967295) !== 0) || ((((_la - 160)) & ~0x1F) === 0 && ((1 << (_la - 160)) & 4294967295) !== 0) || ((((_la - 192)) & ~0x1F) === 0 && ((1 << (_la - 192)) & 4294967295) !== 0) || ((((_la - 224)) & ~0x1F) === 0 && ((1 << (_la - 224)) & 4294967295) !== 0) || ((((_la - 256)) & ~0x1F) === 0 && ((1 << (_la - 256)) & 16383) !== 0)) {
                {
                this.state = 1160;
                this.caseField();
                this.state = 1165;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 1161;
                    this.match(PplParser.T__5);
                    this.state = 1162;
                    this.caseField();
                    }
                    }
                    this.state = 1167;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
            }

            this.state = 1170;
            this.match(PplParser.T__8);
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
        this.enterRule(localContext, 162, PplParser.RULE_caseField);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1172;
            _la = this.tokenStream.LA(1);
            if(_la<=0 || (((_la) & ~0x1F) === 0 && ((1 << _la) & 33600) !== 0)) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            this.state = 1173;
            this.match(PplParser.T__14);
            this.state = 1174;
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
        this.enterRule(localContext, 164, PplParser.RULE_caseValue);
        let _la: number;
        try {
            this.state = 1203;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
                localContext = new CaseMarkedValueContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 1176;
                this.match(PplParser.IDENTIFIER);
                this.state = 1178;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 176 || _la === 259) {
                    {
                    this.state = 1177;
                    _la = this.tokenStream.LA(1);
                    if(!(_la === 176 || _la === 259)) {
                    this.errorHandler.recoverInline(this);
                    }
                    else {
                        this.errorHandler.reportMatch(this);
                        this.consume();
                    }
                    }
                }

                this.state = 1181;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 262) {
                    {
                    this.state = 1180;
                    this.match(PplParser.STRING);
                    }
                }

                }
                break;
            case PplParser.STRING:
                localContext = new CaseTextValueContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 1183;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.DATE:
            case PplParser.DATETIME:
                localContext = new CaseDateValueContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 1184;
                _la = this.tokenStream.LA(1);
                if(!(_la === 264 || _la === 265)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                break;
            case PplParser.T__176:
            case PplParser.NUMBER:
                localContext = new CaseQuantityValueContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 1186;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 177) {
                    {
                    this.state = 1185;
                    this.match(PplParser.T__176);
                    }
                }

                this.state = 1188;
                this.quantity();
                }
                break;
            case PplParser.T__174:
                localContext = new CaseTupleValueContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 1189;
                this.caseTuple();
                }
                break;
            case PplParser.T__7:
                localContext = new CaseListValueContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 1190;
                this.match(PplParser.T__7);
                this.state = 1199;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 8 || _la === 50 || _la === 51 || ((((_la - 175)) & ~0x1F) === 0 && ((1 << (_la - 175)) & 7) !== 0) || ((((_la - 259)) & ~0x1F) === 0 && ((1 << (_la - 259)) & 121) !== 0)) {
                    {
                    this.state = 1191;
                    this.caseValue();
                    this.state = 1196;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                    while (_la === 6) {
                        {
                        {
                        this.state = 1192;
                        this.match(PplParser.T__5);
                        this.state = 1193;
                        this.caseValue();
                        }
                        }
                        this.state = 1198;
                        this.errorHandler.sync(this);
                        _la = this.tokenStream.LA(1);
                    }
                    }
                }

                this.state = 1201;
                this.match(PplParser.T__8);
                }
                break;
            case PplParser.T__49:
            case PplParser.T__50:
            case PplParser.T__175:
                localContext = new CaseBareValueContext(localContext);
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 1202;
                _la = this.tokenStream.LA(1);
                if(!(_la === 50 || _la === 51 || _la === 176)) {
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
        this.enterRule(localContext, 166, PplParser.RULE_reservedWord);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1205;
            _la = this.tokenStream.LA(1);
            if(!((((_la) & ~0x1F) === 0 && ((1 << _la) & 595853328) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 336396287) !== 0) || ((((_la - 74)) & ~0x1F) === 0 && ((1 << (_la - 74)) & 537396227) !== 0) || _la === 110 || ((((_la - 146)) & ~0x1F) === 0 && ((1 << (_la - 146)) & 1879048577) !== 0) || ((((_la - 178)) & ~0x1F) === 0 && ((1 << (_la - 178)) & 4294967295) !== 0) || _la === 210)) {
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
        this.enterRule(localContext, 168, PplParser.RULE_keywordIdentifier);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1207;
            _la = this.tokenStream.LA(1);
            if(!((((_la) & ~0x1F) === 0 && ((1 << _la) & 228352) !== 0) || ((((_la - 72)) & ~0x1F) === 0 && ((1 << (_la - 72)) & 131089) !== 0) || _la === 139 || ((((_la - 211)) & ~0x1F) === 0 && ((1 << (_la - 211)) & 4294967295) !== 0) || ((((_la - 243)) & ~0x1F) === 0 && ((1 << (_la - 243)) & 511) !== 0))) {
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
        this.enterRule(localContext, 170, PplParser.RULE_rejectedSymbol);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1209;
            _la = this.tokenStream.LA(1);
            if(!(_la === 177 || ((((_la - 252)) & ~0x1F) === 0 && ((1 << (_la - 252)) & 127) !== 0))) {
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
        case 15:
            return this.expression_sempred(localContext as ExpressionContext, predIndex);
        case 16:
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
        4,1,269,1212,2,0,7,0,2,1,7,1,2,2,7,2,2,3,7,3,2,4,7,4,2,5,7,5,2,6,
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
        72,7,72,2,73,7,73,2,74,7,74,2,75,7,75,2,76,7,76,2,77,7,77,2,78,7,
        78,2,79,7,79,2,80,7,80,2,81,7,81,2,82,7,82,2,83,7,83,2,84,7,84,2,
        85,7,85,1,0,1,0,1,0,1,0,3,0,177,8,0,1,0,3,0,180,8,0,1,0,3,0,183,
        8,0,1,0,1,0,1,0,1,0,5,0,189,8,0,10,0,12,0,192,9,0,1,0,1,0,1,1,1,
        1,1,1,1,1,1,1,1,2,1,2,1,2,1,2,5,2,205,8,2,10,2,12,2,208,9,2,1,3,
        1,3,1,3,5,3,213,8,3,10,3,12,3,216,9,3,1,3,1,3,1,4,1,4,5,4,222,8,
        4,10,4,12,4,225,9,4,1,4,1,4,5,4,229,8,4,10,4,12,4,232,9,4,1,4,1,
        4,5,4,236,8,4,10,4,12,4,239,9,4,1,4,1,4,1,4,1,4,1,4,5,4,246,8,4,
        10,4,12,4,249,9,4,1,4,1,4,5,4,253,8,4,10,4,12,4,256,9,4,1,4,1,4,
        1,4,1,4,1,4,1,4,1,4,1,4,5,4,266,8,4,10,4,12,4,269,9,4,1,4,1,4,1,
        4,1,4,5,4,275,8,4,10,4,12,4,278,9,4,1,4,1,4,5,4,282,8,4,10,4,12,
        4,285,9,4,3,4,287,8,4,1,5,1,5,1,5,1,5,3,5,293,8,5,1,6,1,6,1,6,1,
        6,3,6,299,8,6,1,6,1,6,3,6,303,8,6,1,7,1,7,1,8,1,8,1,8,1,8,1,8,1,
        8,3,8,313,8,8,1,9,1,9,1,9,1,9,1,9,1,9,3,9,321,8,9,1,10,1,10,1,11,
        1,11,1,12,1,12,1,13,1,13,1,14,1,14,1,14,1,14,1,14,1,15,1,15,1,15,
        1,15,1,15,3,15,341,8,15,1,15,1,15,1,15,1,15,1,15,1,15,1,15,1,15,
        1,15,1,15,1,15,1,15,5,15,355,8,15,10,15,12,15,358,9,15,1,16,1,16,
        1,16,1,16,1,16,1,16,5,16,366,8,16,10,16,12,16,369,9,16,1,17,1,17,
        1,17,1,17,1,17,1,17,1,17,3,17,378,8,17,1,18,1,18,1,18,1,18,1,18,
        1,18,1,18,1,19,1,19,3,19,389,8,19,1,20,1,20,1,20,3,20,394,8,20,1,
        21,1,21,1,22,1,22,1,23,1,23,1,23,3,23,403,8,23,1,24,1,24,1,25,1,
        25,3,25,409,8,25,1,26,1,26,1,26,5,26,414,8,26,10,26,12,26,417,9,
        26,1,26,1,26,1,27,1,27,1,28,1,28,1,29,1,29,1,30,1,30,1,30,3,30,430,
        8,30,1,30,1,30,1,31,1,31,3,31,436,8,31,1,32,1,32,1,32,1,32,5,32,
        442,8,32,10,32,12,32,445,9,32,1,33,1,33,1,33,1,34,1,34,1,34,1,34,
        1,34,1,34,5,34,456,8,34,10,34,12,34,459,9,34,1,34,1,34,1,34,1,34,
        1,34,1,34,5,34,467,8,34,10,34,12,34,470,9,34,3,34,472,8,34,1,34,
        3,34,475,8,34,1,35,1,35,1,35,1,35,1,36,1,36,1,36,1,36,1,36,1,36,
        1,36,5,36,488,8,36,10,36,12,36,491,9,36,1,37,1,37,1,37,1,37,1,37,
        1,37,1,37,1,37,1,37,1,38,1,38,1,38,1,38,1,38,5,38,507,8,38,10,38,
        12,38,510,9,38,1,39,1,39,1,39,1,39,1,39,1,39,1,39,1,39,1,39,1,39,
        1,39,1,39,3,39,524,8,39,1,40,1,40,1,40,1,40,5,40,530,8,40,10,40,
        12,40,533,9,40,1,41,1,41,1,41,1,41,1,41,1,41,1,41,1,41,1,41,1,41,
        1,41,1,41,3,41,547,8,41,1,41,1,41,1,41,1,41,1,41,1,41,1,41,1,41,
        1,41,1,41,3,41,559,8,41,1,42,1,42,1,42,1,42,3,42,565,8,42,1,42,1,
        42,5,42,569,8,42,10,42,12,42,572,9,42,1,43,1,43,1,43,1,43,1,43,1,
        43,1,43,3,43,581,8,43,1,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,1,
        44,1,44,1,44,1,44,5,44,595,8,44,10,44,12,44,598,9,44,1,44,1,44,1,
        44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,5,44,611,8,44,10,44,12,
        44,614,9,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,3,44,625,
        8,44,1,44,1,44,1,44,1,44,1,44,1,44,3,44,633,8,44,1,44,1,44,1,44,
        1,44,1,44,1,44,1,44,5,44,642,8,44,10,44,12,44,645,9,44,3,44,647,
        8,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,5,44,656,8,44,10,44,12,44,
        659,9,44,1,44,3,44,662,8,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,3,
        44,671,8,44,3,44,673,8,44,1,45,1,45,1,45,1,45,1,46,1,46,1,46,1,46,
        1,47,1,47,1,48,1,48,1,48,1,48,1,48,1,48,1,48,1,48,1,48,5,48,694,
        8,48,10,48,12,48,697,9,48,3,48,699,8,48,3,48,701,8,48,1,49,1,49,
        1,49,1,49,1,49,3,49,708,8,49,1,50,1,50,1,50,1,50,5,50,714,8,50,10,
        50,12,50,717,9,50,1,51,1,51,1,52,1,52,1,52,1,52,1,52,1,53,1,53,1,
        53,1,53,1,53,1,53,1,53,4,53,733,8,53,11,53,12,53,734,1,54,1,54,1,
        55,1,55,1,55,1,56,1,56,1,56,1,56,1,56,1,56,4,56,748,8,56,11,56,12,
        56,749,1,57,1,57,1,57,1,57,1,57,1,57,3,57,758,8,57,1,58,1,58,1,58,
        1,58,4,58,764,8,58,11,58,12,58,765,1,59,1,59,1,59,1,59,1,59,1,59,
        5,59,774,8,59,10,59,12,59,777,9,59,3,59,779,8,59,1,59,1,59,1,59,
        1,59,1,59,1,59,1,59,1,59,1,59,1,59,1,59,1,59,1,59,1,59,1,59,1,59,
        1,59,1,59,1,59,5,59,800,8,59,10,59,12,59,803,9,59,1,59,1,59,1,59,
        1,59,1,59,1,59,3,59,811,8,59,1,59,1,59,1,59,1,59,3,59,817,8,59,3,
        59,819,8,59,1,60,1,60,1,60,1,60,1,60,1,60,1,60,1,60,1,60,5,60,830,
        8,60,10,60,12,60,833,9,60,3,60,835,8,60,1,60,1,60,1,60,1,60,1,60,
        1,60,1,60,1,60,3,60,845,8,60,1,60,1,60,1,60,3,60,850,8,60,1,60,1,
        60,3,60,854,8,60,1,61,1,61,1,61,1,61,1,61,1,61,1,61,1,61,3,61,864,
        8,61,1,62,1,62,1,62,1,62,1,63,1,63,1,63,1,63,1,63,1,63,1,63,3,63,
        877,8,63,1,64,1,64,1,64,1,64,1,64,1,64,1,64,5,64,886,8,64,10,64,
        12,64,889,9,64,3,64,891,8,64,1,65,1,65,1,65,1,65,1,65,5,65,898,8,
        65,10,65,12,65,901,9,65,1,65,1,65,5,65,905,8,65,10,65,12,65,908,
        9,65,1,65,1,65,1,66,1,66,1,66,5,66,915,8,66,10,66,12,66,918,9,66,
        1,66,1,66,1,66,5,66,923,8,66,10,66,12,66,926,9,66,1,66,1,66,1,67,
        1,67,1,67,1,67,1,67,5,67,935,8,67,10,67,12,67,938,9,67,1,67,1,67,
        5,67,942,8,67,10,67,12,67,945,9,67,1,67,1,67,1,67,1,67,1,67,1,67,
        1,67,5,67,954,8,67,10,67,12,67,957,9,67,1,67,1,67,5,67,961,8,67,
        10,67,12,67,964,9,67,1,67,1,67,1,67,1,67,1,67,5,67,971,8,67,10,67,
        12,67,974,9,67,1,67,1,67,5,67,978,8,67,10,67,12,67,981,9,67,1,67,
        1,67,1,67,1,67,1,67,1,67,5,67,989,8,67,10,67,12,67,992,9,67,1,67,
        1,67,3,67,996,8,67,1,68,1,68,1,68,1,68,1,68,5,68,1003,8,68,10,68,
        12,68,1006,9,68,1,68,1,68,5,68,1010,8,68,10,68,12,68,1013,9,68,1,
        68,1,68,1,69,1,69,1,69,1,69,1,69,1,69,1,69,1,70,1,70,1,70,1,70,1,
        70,1,70,1,70,3,70,1031,8,70,1,70,1,70,5,70,1035,8,70,10,70,12,70,
        1038,9,70,1,71,1,71,1,71,1,71,1,71,1,71,1,71,1,71,1,71,1,71,1,71,
        1,71,3,71,1052,8,71,1,71,1,71,1,71,1,71,1,71,1,71,3,71,1060,8,71,
        1,71,1,71,1,71,3,71,1065,8,71,1,72,1,72,1,72,1,72,5,72,1071,8,72,
        10,72,12,72,1074,9,72,1,73,1,73,1,73,1,73,1,73,1,73,1,73,1,73,1,
        73,3,73,1085,8,73,1,74,1,74,1,74,1,74,1,74,1,74,1,74,1,74,1,74,5,
        74,1096,8,74,10,74,12,74,1099,9,74,1,75,1,75,1,75,1,75,1,75,1,75,
        1,75,5,75,1108,8,75,10,75,12,75,1111,9,75,1,76,5,76,1114,8,76,10,
        76,12,76,1117,9,76,1,76,1,76,1,77,1,77,1,77,5,77,1124,8,77,10,77,
        12,77,1127,9,77,1,78,1,78,1,78,1,78,1,78,1,78,1,78,1,78,1,78,1,78,
        1,78,1,78,1,78,1,78,1,78,3,78,1144,8,78,1,79,1,79,1,79,1,79,1,79,
        1,79,5,79,1152,8,79,10,79,12,79,1155,9,79,3,79,1157,8,79,1,80,1,
        80,1,80,1,80,1,80,5,80,1164,8,80,10,80,12,80,1167,9,80,3,80,1169,
        8,80,1,80,1,80,1,81,1,81,1,81,1,81,1,82,1,82,3,82,1179,8,82,1,82,
        3,82,1182,8,82,1,82,1,82,1,82,3,82,1187,8,82,1,82,1,82,1,82,1,82,
        1,82,1,82,5,82,1195,8,82,10,82,12,82,1198,9,82,3,82,1200,8,82,1,
        82,1,82,3,82,1204,8,82,1,83,1,83,1,84,1,84,1,85,1,85,1,85,0,2,30,
        32,86,0,2,4,6,8,10,12,14,16,18,20,22,24,26,28,30,32,34,36,38,40,
        42,44,46,48,50,52,54,56,58,60,62,64,66,68,70,72,74,76,78,80,82,84,
        86,88,90,92,94,96,98,100,102,104,106,108,110,112,114,116,118,120,
        122,124,126,128,130,132,134,136,138,140,142,144,146,148,150,152,
        154,156,158,160,162,164,166,168,170,0,27,1,0,19,22,2,0,27,27,30,
        30,2,0,28,28,31,31,1,0,32,39,1,0,40,47,1,0,50,51,1,0,259,261,1,0,
        74,75,1,0,96,98,2,0,92,92,104,104,3,0,83,83,85,85,108,108,2,0,104,
        104,110,111,1,0,110,111,3,0,106,106,108,108,116,118,1,0,122,126,
        2,0,70,70,136,136,2,0,57,57,262,262,2,0,83,83,85,85,1,0,43,44,1,
        0,264,265,2,0,109,109,112,112,3,0,6,6,8,9,15,15,2,0,176,176,259,
        259,2,0,50,51,176,176,17,0,4,4,18,18,23,25,29,29,32,47,50,51,58,
        58,60,60,74,75,84,84,93,93,103,103,110,110,146,146,153,154,174,176,
        178,210,7,0,10,14,16,17,72,72,76,76,89,89,139,139,211,251,2,0,177,
        177,252,258,1328,0,172,1,0,0,0,2,195,1,0,0,0,4,200,1,0,0,0,6,209,
        1,0,0,0,8,286,1,0,0,0,10,288,1,0,0,0,12,294,1,0,0,0,14,304,1,0,0,
        0,16,306,1,0,0,0,18,314,1,0,0,0,20,322,1,0,0,0,22,324,1,0,0,0,24,
        326,1,0,0,0,26,328,1,0,0,0,28,330,1,0,0,0,30,340,1,0,0,0,32,359,
        1,0,0,0,34,377,1,0,0,0,36,379,1,0,0,0,38,386,1,0,0,0,40,393,1,0,
        0,0,42,395,1,0,0,0,44,397,1,0,0,0,46,402,1,0,0,0,48,404,1,0,0,0,
        50,408,1,0,0,0,52,415,1,0,0,0,54,420,1,0,0,0,56,422,1,0,0,0,58,424,
        1,0,0,0,60,429,1,0,0,0,62,435,1,0,0,0,64,437,1,0,0,0,66,446,1,0,
        0,0,68,449,1,0,0,0,70,476,1,0,0,0,72,480,1,0,0,0,74,492,1,0,0,0,
        76,501,1,0,0,0,78,523,1,0,0,0,80,525,1,0,0,0,82,558,1,0,0,0,84,560,
        1,0,0,0,86,580,1,0,0,0,88,672,1,0,0,0,90,674,1,0,0,0,92,678,1,0,
        0,0,94,682,1,0,0,0,96,700,1,0,0,0,98,707,1,0,0,0,100,709,1,0,0,0,
        102,718,1,0,0,0,104,720,1,0,0,0,106,725,1,0,0,0,108,736,1,0,0,0,
        110,738,1,0,0,0,112,741,1,0,0,0,114,757,1,0,0,0,116,759,1,0,0,0,
        118,818,1,0,0,0,120,853,1,0,0,0,122,863,1,0,0,0,124,865,1,0,0,0,
        126,876,1,0,0,0,128,890,1,0,0,0,130,892,1,0,0,0,132,911,1,0,0,0,
        134,995,1,0,0,0,136,997,1,0,0,0,138,1016,1,0,0,0,140,1023,1,0,0,
        0,142,1064,1,0,0,0,144,1066,1,0,0,0,146,1084,1,0,0,0,148,1086,1,
        0,0,0,150,1100,1,0,0,0,152,1115,1,0,0,0,154,1120,1,0,0,0,156,1143,
        1,0,0,0,158,1156,1,0,0,0,160,1158,1,0,0,0,162,1172,1,0,0,0,164,1203,
        1,0,0,0,166,1205,1,0,0,0,168,1207,1,0,0,0,170,1209,1,0,0,0,172,173,
        5,1,0,0,173,176,5,263,0,0,174,177,3,10,5,0,175,177,3,2,1,0,176,174,
        1,0,0,0,176,175,1,0,0,0,177,179,1,0,0,0,178,180,5,2,0,0,179,178,
        1,0,0,0,179,180,1,0,0,0,180,182,1,0,0,0,181,183,3,66,33,0,182,181,
        1,0,0,0,182,183,1,0,0,0,183,190,1,0,0,0,184,189,3,4,2,0,185,189,
        3,12,6,0,186,189,3,8,4,0,187,189,3,6,3,0,188,184,1,0,0,0,188,185,
        1,0,0,0,188,186,1,0,0,0,188,187,1,0,0,0,189,192,1,0,0,0,190,188,
        1,0,0,0,190,191,1,0,0,0,191,193,1,0,0,0,192,190,1,0,0,0,193,194,
        5,0,0,1,194,1,1,0,0,0,195,196,5,3,0,0,196,197,3,58,29,0,197,198,
        5,4,0,0,198,199,3,52,26,0,199,3,1,0,0,0,200,201,5,5,0,0,201,206,
        3,58,29,0,202,203,5,6,0,0,203,205,3,58,29,0,204,202,1,0,0,0,205,
        208,1,0,0,0,206,204,1,0,0,0,206,207,1,0,0,0,207,5,1,0,0,0,208,206,
        1,0,0,0,209,210,5,7,0,0,210,214,5,8,0,0,211,213,3,8,4,0,212,211,
        1,0,0,0,213,216,1,0,0,0,214,212,1,0,0,0,214,215,1,0,0,0,215,217,
        1,0,0,0,216,214,1,0,0,0,217,218,5,9,0,0,218,7,1,0,0,0,219,223,3,
        16,8,0,220,222,3,62,31,0,221,220,1,0,0,0,222,225,1,0,0,0,223,221,
        1,0,0,0,223,224,1,0,0,0,224,287,1,0,0,0,225,223,1,0,0,0,226,230,
        3,18,9,0,227,229,3,62,31,0,228,227,1,0,0,0,229,232,1,0,0,0,230,228,
        1,0,0,0,230,231,1,0,0,0,231,287,1,0,0,0,232,230,1,0,0,0,233,237,
        3,68,34,0,234,236,3,62,31,0,235,234,1,0,0,0,236,239,1,0,0,0,237,
        235,1,0,0,0,237,238,1,0,0,0,238,287,1,0,0,0,239,237,1,0,0,0,240,
        287,3,76,38,0,241,287,3,80,40,0,242,287,3,84,42,0,243,247,3,104,
        52,0,244,246,3,62,31,0,245,244,1,0,0,0,246,249,1,0,0,0,247,245,1,
        0,0,0,247,248,1,0,0,0,248,287,1,0,0,0,249,247,1,0,0,0,250,254,3,
        28,14,0,251,253,3,62,31,0,252,251,1,0,0,0,253,256,1,0,0,0,254,252,
        1,0,0,0,254,255,1,0,0,0,255,287,1,0,0,0,256,254,1,0,0,0,257,287,
        3,106,53,0,258,287,3,112,56,0,259,287,3,116,58,0,260,287,3,72,36,
        0,261,287,3,130,65,0,262,287,3,132,66,0,263,267,3,138,69,0,264,266,
        3,62,31,0,265,264,1,0,0,0,266,269,1,0,0,0,267,265,1,0,0,0,267,268,
        1,0,0,0,268,287,1,0,0,0,269,267,1,0,0,0,270,287,3,140,70,0,271,287,
        3,144,72,0,272,276,3,148,74,0,273,275,3,62,31,0,274,273,1,0,0,0,
        275,278,1,0,0,0,276,274,1,0,0,0,276,277,1,0,0,0,277,287,1,0,0,0,
        278,276,1,0,0,0,279,283,3,150,75,0,280,282,3,62,31,0,281,280,1,0,
        0,0,282,285,1,0,0,0,283,281,1,0,0,0,283,284,1,0,0,0,284,287,1,0,
        0,0,285,283,1,0,0,0,286,219,1,0,0,0,286,226,1,0,0,0,286,233,1,0,
        0,0,286,240,1,0,0,0,286,241,1,0,0,0,286,242,1,0,0,0,286,243,1,0,
        0,0,286,250,1,0,0,0,286,257,1,0,0,0,286,258,1,0,0,0,286,259,1,0,
        0,0,286,260,1,0,0,0,286,261,1,0,0,0,286,262,1,0,0,0,286,263,1,0,
        0,0,286,270,1,0,0,0,286,271,1,0,0,0,286,272,1,0,0,0,286,279,1,0,
        0,0,287,9,1,0,0,0,288,289,5,10,0,0,289,292,3,52,26,0,290,291,5,11,
        0,0,291,293,3,24,12,0,292,290,1,0,0,0,292,293,1,0,0,0,293,11,1,0,
        0,0,294,295,5,12,0,0,295,298,3,52,26,0,296,297,5,11,0,0,297,299,
        3,24,12,0,298,296,1,0,0,0,298,299,1,0,0,0,299,302,1,0,0,0,300,301,
        5,13,0,0,301,303,3,14,7,0,302,300,1,0,0,0,302,303,1,0,0,0,303,13,
        1,0,0,0,304,305,3,58,29,0,305,15,1,0,0,0,306,307,5,14,0,0,307,308,
        3,58,29,0,308,309,5,15,0,0,309,312,3,20,10,0,310,311,5,11,0,0,311,
        313,3,24,12,0,312,310,1,0,0,0,312,313,1,0,0,0,313,17,1,0,0,0,314,
        315,5,16,0,0,315,316,3,58,29,0,316,317,5,15,0,0,317,320,3,22,11,
        0,318,319,5,11,0,0,319,321,3,24,12,0,320,318,1,0,0,0,320,321,1,0,
        0,0,321,19,1,0,0,0,322,323,5,262,0,0,323,21,1,0,0,0,324,325,5,262,
        0,0,325,23,1,0,0,0,326,327,5,262,0,0,327,25,1,0,0,0,328,329,5,262,
        0,0,329,27,1,0,0,0,330,331,5,17,0,0,331,332,3,58,29,0,332,333,5,
        15,0,0,333,334,3,30,15,0,334,29,1,0,0,0,335,336,6,15,-1,0,336,341,
        3,32,16,0,337,338,5,18,0,0,338,341,3,30,15,6,339,341,3,110,55,0,
        340,335,1,0,0,0,340,337,1,0,0,0,340,339,1,0,0,0,341,356,1,0,0,0,
        342,343,10,5,0,0,343,344,7,0,0,0,344,355,3,30,15,6,345,346,10,4,
        0,0,346,347,5,23,0,0,347,355,3,30,15,5,348,349,10,3,0,0,349,350,
        5,24,0,0,350,355,3,30,15,4,351,352,10,2,0,0,352,353,5,25,0,0,353,
        355,3,30,15,3,354,342,1,0,0,0,354,345,1,0,0,0,354,348,1,0,0,0,354,
        351,1,0,0,0,355,358,1,0,0,0,356,354,1,0,0,0,356,357,1,0,0,0,357,
        31,1,0,0,0,358,356,1,0,0,0,359,360,6,16,-1,0,360,361,3,34,17,0,361,
        367,1,0,0,0,362,363,10,1,0,0,363,364,5,26,0,0,364,366,3,46,23,0,
        365,362,1,0,0,0,366,369,1,0,0,0,367,365,1,0,0,0,367,368,1,0,0,0,
        368,33,1,0,0,0,369,367,1,0,0,0,370,378,3,48,24,0,371,378,3,50,25,
        0,372,378,3,36,18,0,373,374,5,27,0,0,374,375,3,30,15,0,375,376,5,
        28,0,0,376,378,1,0,0,0,377,370,1,0,0,0,377,371,1,0,0,0,377,372,1,
        0,0,0,377,373,1,0,0,0,378,35,1,0,0,0,379,380,5,29,0,0,380,381,7,
        1,0,0,381,382,3,30,15,0,382,383,5,6,0,0,383,384,3,30,15,0,384,385,
        7,2,0,0,385,37,1,0,0,0,386,388,5,263,0,0,387,389,3,40,20,0,388,387,
        1,0,0,0,388,389,1,0,0,0,389,39,1,0,0,0,390,394,3,42,21,0,391,394,
        3,44,22,0,392,394,5,262,0,0,393,390,1,0,0,0,393,391,1,0,0,0,393,
        392,1,0,0,0,394,41,1,0,0,0,395,396,7,3,0,0,396,43,1,0,0,0,397,398,
        7,4,0,0,398,45,1,0,0,0,399,403,3,56,28,0,400,403,5,48,0,0,401,403,
        5,49,0,0,402,399,1,0,0,0,402,400,1,0,0,0,402,401,1,0,0,0,403,47,
        1,0,0,0,404,405,3,56,28,0,405,49,1,0,0,0,406,409,7,5,0,0,407,409,
        3,38,19,0,408,406,1,0,0,0,408,407,1,0,0,0,409,51,1,0,0,0,410,411,
        3,54,27,0,411,412,5,26,0,0,412,414,1,0,0,0,413,410,1,0,0,0,414,417,
        1,0,0,0,415,413,1,0,0,0,415,416,1,0,0,0,416,418,1,0,0,0,417,415,
        1,0,0,0,418,419,3,58,29,0,419,53,1,0,0,0,420,421,3,58,29,0,421,55,
        1,0,0,0,422,423,3,58,29,0,423,57,1,0,0,0,424,425,7,6,0,0,425,59,
        1,0,0,0,426,427,3,58,29,0,427,428,5,26,0,0,428,430,1,0,0,0,429,426,
        1,0,0,0,429,430,1,0,0,0,430,431,1,0,0,0,431,432,3,58,29,0,432,61,
        1,0,0,0,433,436,3,64,32,0,434,436,3,66,33,0,435,433,1,0,0,0,435,
        434,1,0,0,0,436,63,1,0,0,0,437,438,5,52,0,0,438,443,3,60,30,0,439,
        440,5,6,0,0,440,442,3,60,30,0,441,439,1,0,0,0,442,445,1,0,0,0,443,
        441,1,0,0,0,443,444,1,0,0,0,444,65,1,0,0,0,445,443,1,0,0,0,446,447,
        5,53,0,0,447,448,5,262,0,0,448,67,1,0,0,0,449,450,5,54,0,0,450,451,
        3,60,30,0,451,452,5,55,0,0,452,457,3,60,30,0,453,454,5,6,0,0,454,
        456,3,60,30,0,455,453,1,0,0,0,456,459,1,0,0,0,457,455,1,0,0,0,457,
        458,1,0,0,0,458,460,1,0,0,0,459,457,1,0,0,0,460,474,5,56,0,0,461,
        475,5,57,0,0,462,471,5,8,0,0,463,468,3,70,35,0,464,465,5,6,0,0,465,
        467,3,70,35,0,466,464,1,0,0,0,467,470,1,0,0,0,468,466,1,0,0,0,468,
        469,1,0,0,0,469,472,1,0,0,0,470,468,1,0,0,0,471,463,1,0,0,0,471,
        472,1,0,0,0,472,473,1,0,0,0,473,475,5,9,0,0,474,461,1,0,0,0,474,
        462,1,0,0,0,475,69,1,0,0,0,476,477,3,26,13,0,477,478,5,58,0,0,478,
        479,3,60,30,0,479,71,1,0,0,0,480,481,5,55,0,0,481,482,5,262,0,0,
        482,483,5,59,0,0,483,484,5,263,0,0,484,485,5,60,0,0,485,489,5,263,
        0,0,486,488,3,74,37,0,487,486,1,0,0,0,488,491,1,0,0,0,489,487,1,
        0,0,0,489,490,1,0,0,0,490,73,1,0,0,0,491,489,1,0,0,0,492,493,5,18,
        0,0,493,494,5,61,0,0,494,495,5,62,0,0,495,496,5,59,0,0,496,497,5,
        263,0,0,497,498,5,60,0,0,498,499,5,263,0,0,499,500,5,262,0,0,500,
        75,1,0,0,0,501,502,5,63,0,0,502,503,3,58,29,0,503,508,3,78,39,0,
        504,507,3,78,39,0,505,507,3,62,31,0,506,504,1,0,0,0,506,505,1,0,
        0,0,507,510,1,0,0,0,508,506,1,0,0,0,508,509,1,0,0,0,509,77,1,0,0,
        0,510,508,1,0,0,0,511,512,5,64,0,0,512,524,5,262,0,0,513,514,5,65,
        0,0,514,524,5,262,0,0,515,516,5,59,0,0,516,517,5,263,0,0,517,518,
        5,60,0,0,518,524,5,263,0,0,519,520,5,66,0,0,520,521,5,67,0,0,521,
        522,5,263,0,0,522,524,5,262,0,0,523,511,1,0,0,0,523,513,1,0,0,0,
        523,515,1,0,0,0,523,519,1,0,0,0,524,79,1,0,0,0,525,526,5,68,0,0,
        526,531,3,58,29,0,527,530,3,82,41,0,528,530,3,62,31,0,529,527,1,
        0,0,0,529,528,1,0,0,0,530,533,1,0,0,0,531,529,1,0,0,0,531,532,1,
        0,0,0,532,81,1,0,0,0,533,531,1,0,0,0,534,535,5,69,0,0,535,536,5,
        70,0,0,536,537,5,71,0,0,537,559,3,58,29,0,538,546,5,72,0,0,539,547,
        5,73,0,0,540,541,3,38,19,0,541,542,7,7,0,0,542,547,1,0,0,0,543,544,
        3,58,29,0,544,545,5,74,0,0,545,547,1,0,0,0,546,539,1,0,0,0,546,540,
        1,0,0,0,546,543,1,0,0,0,547,548,1,0,0,0,548,559,3,60,30,0,549,550,
        5,76,0,0,550,551,5,73,0,0,551,559,3,60,30,0,552,553,5,77,0,0,553,
        554,5,78,0,0,554,555,5,79,0,0,555,559,3,38,19,0,556,557,5,80,0,0,
        557,559,5,81,0,0,558,534,1,0,0,0,558,538,1,0,0,0,558,549,1,0,0,0,
        558,552,1,0,0,0,558,556,1,0,0,0,559,83,1,0,0,0,560,561,5,82,0,0,
        561,564,3,58,29,0,562,563,5,15,0,0,563,565,3,110,55,0,564,562,1,
        0,0,0,564,565,1,0,0,0,565,570,1,0,0,0,566,569,3,86,43,0,567,569,
        3,62,31,0,568,566,1,0,0,0,568,567,1,0,0,0,569,572,1,0,0,0,570,568,
        1,0,0,0,570,571,1,0,0,0,571,85,1,0,0,0,572,570,1,0,0,0,573,581,3,
        88,44,0,574,575,5,83,0,0,575,576,5,84,0,0,576,581,3,98,49,0,577,
        578,5,85,0,0,578,579,5,84,0,0,579,581,3,98,49,0,580,573,1,0,0,0,
        580,574,1,0,0,0,580,577,1,0,0,0,581,87,1,0,0,0,582,583,5,86,0,0,
        583,584,5,262,0,0,584,585,5,11,0,0,585,673,3,24,12,0,586,587,5,87,
        0,0,587,588,5,262,0,0,588,589,5,11,0,0,589,673,3,24,12,0,590,591,
        5,88,0,0,591,596,5,262,0,0,592,593,5,6,0,0,593,595,5,262,0,0,594,
        592,1,0,0,0,595,598,1,0,0,0,596,594,1,0,0,0,596,597,1,0,0,0,597,
        673,1,0,0,0,598,596,1,0,0,0,599,600,5,89,0,0,600,601,5,23,0,0,601,
        673,3,60,30,0,602,603,5,90,0,0,603,604,5,262,0,0,604,605,5,11,0,
        0,605,673,3,24,12,0,606,607,5,91,0,0,607,612,3,96,48,0,608,609,5,
        6,0,0,609,611,3,96,48,0,610,608,1,0,0,0,611,614,1,0,0,0,612,610,
        1,0,0,0,612,613,1,0,0,0,613,673,1,0,0,0,614,612,1,0,0,0,615,616,
        5,92,0,0,616,617,5,93,0,0,617,673,3,38,19,0,618,619,5,94,0,0,619,
        620,5,58,0,0,620,621,3,38,19,0,621,622,5,75,0,0,622,624,3,60,30,
        0,623,625,3,90,45,0,624,623,1,0,0,0,624,625,1,0,0,0,625,673,1,0,
        0,0,626,627,5,18,0,0,627,628,5,93,0,0,628,629,3,38,19,0,629,630,
        5,75,0,0,630,632,3,60,30,0,631,633,3,90,45,0,632,631,1,0,0,0,632,
        633,1,0,0,0,633,673,1,0,0,0,634,635,5,95,0,0,635,646,7,8,0,0,636,
        637,5,99,0,0,637,638,5,84,0,0,638,643,3,92,46,0,639,640,5,6,0,0,
        640,642,3,92,46,0,641,639,1,0,0,0,642,645,1,0,0,0,643,641,1,0,0,
        0,643,644,1,0,0,0,644,647,1,0,0,0,645,643,1,0,0,0,646,636,1,0,0,
        0,646,647,1,0,0,0,647,673,1,0,0,0,648,649,5,100,0,0,649,650,5,101,
        0,0,650,651,5,262,0,0,651,652,5,102,0,0,652,657,5,262,0,0,653,654,
        5,6,0,0,654,656,5,262,0,0,655,653,1,0,0,0,656,659,1,0,0,0,657,655,
        1,0,0,0,657,658,1,0,0,0,658,661,1,0,0,0,659,657,1,0,0,0,660,662,
        3,100,50,0,661,660,1,0,0,0,661,662,1,0,0,0,662,673,1,0,0,0,663,664,
        5,103,0,0,664,665,7,9,0,0,665,670,3,60,30,0,666,667,5,105,0,0,667,
        668,3,38,19,0,668,669,5,75,0,0,669,671,1,0,0,0,670,666,1,0,0,0,670,
        671,1,0,0,0,671,673,1,0,0,0,672,582,1,0,0,0,672,586,1,0,0,0,672,
        590,1,0,0,0,672,599,1,0,0,0,672,602,1,0,0,0,672,606,1,0,0,0,672,
        615,1,0,0,0,672,618,1,0,0,0,672,626,1,0,0,0,672,634,1,0,0,0,672,
        648,1,0,0,0,672,663,1,0,0,0,673,89,1,0,0,0,674,675,5,94,0,0,675,
        676,5,84,0,0,676,677,5,106,0,0,677,91,1,0,0,0,678,679,3,94,47,0,
        679,680,5,107,0,0,680,681,3,94,47,0,681,93,1,0,0,0,682,683,7,10,
        0,0,683,95,1,0,0,0,684,685,5,109,0,0,685,701,7,11,0,0,686,687,5,
        112,0,0,687,701,7,12,0,0,688,698,5,113,0,0,689,699,5,57,0,0,690,
        695,5,262,0,0,691,692,5,6,0,0,692,694,5,262,0,0,693,691,1,0,0,0,
        694,697,1,0,0,0,695,693,1,0,0,0,695,696,1,0,0,0,696,699,1,0,0,0,
        697,695,1,0,0,0,698,689,1,0,0,0,698,690,1,0,0,0,699,701,1,0,0,0,
        700,684,1,0,0,0,700,686,1,0,0,0,700,688,1,0,0,0,701,97,1,0,0,0,702,
        703,3,58,29,0,703,704,5,114,0,0,704,705,5,262,0,0,705,708,1,0,0,
        0,706,708,3,110,55,0,707,702,1,0,0,0,707,706,1,0,0,0,708,99,1,0,
        0,0,709,710,5,115,0,0,710,715,3,102,51,0,711,712,5,6,0,0,712,714,
        3,102,51,0,713,711,1,0,0,0,714,717,1,0,0,0,715,713,1,0,0,0,715,716,
        1,0,0,0,716,101,1,0,0,0,717,715,1,0,0,0,718,719,7,13,0,0,719,103,
        1,0,0,0,720,721,5,119,0,0,721,722,3,58,29,0,722,723,5,15,0,0,723,
        724,3,30,15,0,724,105,1,0,0,0,725,726,5,120,0,0,726,727,3,58,29,
        0,727,728,5,15,0,0,728,732,3,108,54,0,729,730,5,121,0,0,730,733,
        5,262,0,0,731,733,3,62,31,0,732,729,1,0,0,0,732,731,1,0,0,0,733,
        734,1,0,0,0,734,732,1,0,0,0,734,735,1,0,0,0,735,107,1,0,0,0,736,
        737,7,14,0,0,737,109,1,0,0,0,738,739,5,120,0,0,739,740,3,60,30,0,
        740,111,1,0,0,0,741,742,5,127,0,0,742,743,3,58,29,0,743,744,5,15,
        0,0,744,747,3,30,15,0,745,748,3,114,57,0,746,748,3,62,31,0,747,745,
        1,0,0,0,747,746,1,0,0,0,748,749,1,0,0,0,749,747,1,0,0,0,749,750,
        1,0,0,0,750,113,1,0,0,0,751,752,5,128,0,0,752,758,5,262,0,0,753,
        754,5,129,0,0,754,758,5,262,0,0,755,756,5,130,0,0,756,758,3,110,
        55,0,757,751,1,0,0,0,757,753,1,0,0,0,757,755,1,0,0,0,758,115,1,0,
        0,0,759,760,5,131,0,0,760,763,3,58,29,0,761,764,3,118,59,0,762,764,
        3,62,31,0,763,761,1,0,0,0,763,762,1,0,0,0,764,765,1,0,0,0,765,763,
        1,0,0,0,765,766,1,0,0,0,766,117,1,0,0,0,767,778,5,132,0,0,768,769,
        5,133,0,0,769,779,5,262,0,0,770,771,5,134,0,0,771,775,5,262,0,0,
        772,774,3,120,60,0,773,772,1,0,0,0,774,777,1,0,0,0,775,773,1,0,0,
        0,775,776,1,0,0,0,776,779,1,0,0,0,777,775,1,0,0,0,778,768,1,0,0,
        0,778,770,1,0,0,0,779,819,1,0,0,0,780,781,5,135,0,0,781,819,7,15,
        0,0,782,783,5,137,0,0,783,819,7,16,0,0,784,785,5,138,0,0,785,786,
        5,84,0,0,786,819,3,30,15,0,787,788,5,138,0,0,788,789,5,139,0,0,789,
        819,5,140,0,0,790,791,5,141,0,0,791,819,3,128,64,0,792,793,5,142,
        0,0,793,794,5,84,0,0,794,819,3,128,64,0,795,796,5,143,0,0,796,801,
        3,60,30,0,797,798,5,6,0,0,798,800,3,60,30,0,799,797,1,0,0,0,800,
        803,1,0,0,0,801,799,1,0,0,0,801,802,1,0,0,0,802,819,1,0,0,0,803,
        801,1,0,0,0,804,810,5,144,0,0,805,806,5,262,0,0,806,807,5,11,0,0,
        807,811,3,24,12,0,808,811,3,110,55,0,809,811,5,57,0,0,810,805,1,
        0,0,0,810,808,1,0,0,0,810,809,1,0,0,0,811,819,1,0,0,0,812,813,5,
        145,0,0,813,816,5,101,0,0,814,815,5,146,0,0,815,817,5,147,0,0,816,
        814,1,0,0,0,816,817,1,0,0,0,817,819,1,0,0,0,818,767,1,0,0,0,818,
        780,1,0,0,0,818,782,1,0,0,0,818,784,1,0,0,0,818,787,1,0,0,0,818,
        790,1,0,0,0,818,792,1,0,0,0,818,795,1,0,0,0,818,804,1,0,0,0,818,
        812,1,0,0,0,819,119,1,0,0,0,820,821,5,148,0,0,821,822,5,23,0,0,822,
        854,3,60,30,0,823,824,5,149,0,0,824,834,3,122,61,0,825,826,5,4,0,
        0,826,831,3,60,30,0,827,828,5,6,0,0,828,830,3,124,62,0,829,827,1,
        0,0,0,830,833,1,0,0,0,831,829,1,0,0,0,831,832,1,0,0,0,832,835,1,
        0,0,0,833,831,1,0,0,0,834,825,1,0,0,0,834,835,1,0,0,0,835,854,1,
        0,0,0,836,837,5,150,0,0,837,854,5,262,0,0,838,844,5,151,0,0,839,
        845,5,152,0,0,840,841,3,126,63,0,841,842,5,153,0,0,842,843,3,38,
        19,0,843,845,1,0,0,0,844,839,1,0,0,0,844,840,1,0,0,0,845,854,1,0,
        0,0,846,849,5,154,0,0,847,850,5,57,0,0,848,850,3,122,61,0,849,847,
        1,0,0,0,849,848,1,0,0,0,850,854,1,0,0,0,851,852,5,155,0,0,852,854,
        5,262,0,0,853,820,1,0,0,0,853,823,1,0,0,0,853,836,1,0,0,0,853,838,
        1,0,0,0,853,846,1,0,0,0,853,851,1,0,0,0,854,121,1,0,0,0,855,864,
        3,38,19,0,856,857,5,29,0,0,857,858,5,30,0,0,858,859,3,38,19,0,859,
        860,5,6,0,0,860,861,3,38,19,0,861,862,5,31,0,0,862,864,1,0,0,0,863,
        855,1,0,0,0,863,856,1,0,0,0,864,123,1,0,0,0,865,866,3,122,61,0,866,
        867,5,4,0,0,867,868,3,60,30,0,868,125,1,0,0,0,869,877,5,263,0,0,
        870,871,5,29,0,0,871,872,5,30,0,0,872,873,5,263,0,0,873,874,5,6,
        0,0,874,875,5,263,0,0,875,877,5,31,0,0,876,869,1,0,0,0,876,870,1,
        0,0,0,877,127,1,0,0,0,878,891,5,57,0,0,879,880,5,120,0,0,880,881,
        5,156,0,0,881,891,3,60,30,0,882,887,3,30,15,0,883,884,5,6,0,0,884,
        886,3,30,15,0,885,883,1,0,0,0,886,889,1,0,0,0,887,885,1,0,0,0,887,
        888,1,0,0,0,888,891,1,0,0,0,889,887,1,0,0,0,890,878,1,0,0,0,890,
        879,1,0,0,0,890,882,1,0,0,0,891,129,1,0,0,0,892,893,5,157,0,0,893,
        894,3,58,29,0,894,895,5,84,0,0,895,899,3,30,15,0,896,898,3,62,31,
        0,897,896,1,0,0,0,898,901,1,0,0,0,899,897,1,0,0,0,899,900,1,0,0,
        0,900,902,1,0,0,0,901,899,1,0,0,0,902,906,5,8,0,0,903,905,3,134,
        67,0,904,903,1,0,0,0,905,908,1,0,0,0,906,904,1,0,0,0,906,907,1,0,
        0,0,907,909,1,0,0,0,908,906,1,0,0,0,909,910,5,9,0,0,910,131,1,0,
        0,0,911,912,5,158,0,0,912,916,3,58,29,0,913,915,3,62,31,0,914,913,
        1,0,0,0,915,918,1,0,0,0,916,914,1,0,0,0,916,917,1,0,0,0,917,919,
        1,0,0,0,918,916,1,0,0,0,919,924,5,8,0,0,920,923,3,130,65,0,921,923,
        3,132,66,0,922,920,1,0,0,0,922,921,1,0,0,0,923,926,1,0,0,0,924,922,
        1,0,0,0,924,925,1,0,0,0,925,927,1,0,0,0,926,924,1,0,0,0,927,928,
        5,9,0,0,928,133,1,0,0,0,929,930,5,159,0,0,930,931,3,58,29,0,931,
        932,5,84,0,0,932,936,3,30,15,0,933,935,3,62,31,0,934,933,1,0,0,0,
        935,938,1,0,0,0,936,934,1,0,0,0,936,937,1,0,0,0,937,939,1,0,0,0,
        938,936,1,0,0,0,939,943,5,8,0,0,940,942,3,134,67,0,941,940,1,0,0,
        0,942,945,1,0,0,0,943,941,1,0,0,0,943,944,1,0,0,0,944,946,1,0,0,
        0,945,943,1,0,0,0,946,947,5,9,0,0,947,996,1,0,0,0,948,949,5,160,
        0,0,949,950,3,58,29,0,950,951,5,69,0,0,951,955,5,4,0,0,952,954,3,
        62,31,0,953,952,1,0,0,0,954,957,1,0,0,0,955,953,1,0,0,0,955,956,
        1,0,0,0,956,958,1,0,0,0,957,955,1,0,0,0,958,962,5,8,0,0,959,961,
        3,136,68,0,960,959,1,0,0,0,961,964,1,0,0,0,962,960,1,0,0,0,962,963,
        1,0,0,0,963,965,1,0,0,0,964,962,1,0,0,0,965,966,5,9,0,0,966,996,
        1,0,0,0,967,968,5,158,0,0,968,972,3,58,29,0,969,971,3,62,31,0,970,
        969,1,0,0,0,971,974,1,0,0,0,972,970,1,0,0,0,972,973,1,0,0,0,973,
        975,1,0,0,0,974,972,1,0,0,0,975,979,5,8,0,0,976,978,3,134,67,0,977,
        976,1,0,0,0,978,981,1,0,0,0,979,977,1,0,0,0,979,980,1,0,0,0,980,
        982,1,0,0,0,981,979,1,0,0,0,982,983,5,9,0,0,983,996,1,0,0,0,984,
        985,5,161,0,0,985,986,5,84,0,0,986,990,3,30,15,0,987,989,3,62,31,
        0,988,987,1,0,0,0,989,992,1,0,0,0,990,988,1,0,0,0,990,991,1,0,0,
        0,991,996,1,0,0,0,992,990,1,0,0,0,993,994,5,162,0,0,994,996,3,60,
        30,0,995,929,1,0,0,0,995,948,1,0,0,0,995,967,1,0,0,0,995,984,1,0,
        0,0,995,993,1,0,0,0,996,135,1,0,0,0,997,998,5,163,0,0,998,999,3,
        58,29,0,999,1000,5,84,0,0,1000,1004,3,30,15,0,1001,1003,3,62,31,
        0,1002,1001,1,0,0,0,1003,1006,1,0,0,0,1004,1002,1,0,0,0,1004,1005,
        1,0,0,0,1005,1007,1,0,0,0,1006,1004,1,0,0,0,1007,1011,5,8,0,0,1008,
        1010,3,134,67,0,1009,1008,1,0,0,0,1010,1013,1,0,0,0,1011,1009,1,
        0,0,0,1011,1012,1,0,0,0,1012,1014,1,0,0,0,1013,1011,1,0,0,0,1014,
        1015,5,9,0,0,1015,137,1,0,0,0,1016,1017,5,164,0,0,1017,1018,3,58,
        29,0,1018,1019,5,15,0,0,1019,1020,3,60,30,0,1020,1021,7,7,0,0,1021,
        1022,3,60,30,0,1022,139,1,0,0,0,1023,1024,5,165,0,0,1024,1030,3,
        58,29,0,1025,1026,5,15,0,0,1026,1027,3,60,30,0,1027,1028,5,78,0,
        0,1028,1029,3,60,30,0,1029,1031,1,0,0,0,1030,1025,1,0,0,0,1030,1031,
        1,0,0,0,1031,1036,1,0,0,0,1032,1035,3,142,71,0,1033,1035,3,62,31,
        0,1034,1032,1,0,0,0,1034,1033,1,0,0,0,1035,1038,1,0,0,0,1036,1034,
        1,0,0,0,1036,1037,1,0,0,0,1037,141,1,0,0,0,1038,1036,1,0,0,0,1039,
        1065,3,88,44,0,1040,1041,5,166,0,0,1041,1042,3,40,20,0,1042,1043,
        5,159,0,0,1043,1044,3,38,19,0,1044,1065,1,0,0,0,1045,1046,5,48,0,
        0,1046,1065,3,58,29,0,1047,1048,5,167,0,0,1048,1051,5,168,0,0,1049,
        1050,5,169,0,0,1050,1052,3,60,30,0,1051,1049,1,0,0,0,1051,1052,1,
        0,0,0,1052,1065,1,0,0,0,1053,1054,5,170,0,0,1054,1055,3,38,19,0,
        1055,1056,5,73,0,0,1056,1059,3,58,29,0,1057,1058,5,169,0,0,1058,
        1060,3,60,30,0,1059,1057,1,0,0,0,1059,1060,1,0,0,0,1060,1065,1,0,
        0,0,1061,1062,7,17,0,0,1062,1063,5,84,0,0,1063,1065,3,98,49,0,1064,
        1039,1,0,0,0,1064,1040,1,0,0,0,1064,1045,1,0,0,0,1064,1047,1,0,0,
        0,1064,1053,1,0,0,0,1064,1061,1,0,0,0,1065,143,1,0,0,0,1066,1067,
        5,171,0,0,1067,1072,3,58,29,0,1068,1071,3,146,73,0,1069,1071,3,62,
        31,0,1070,1068,1,0,0,0,1070,1069,1,0,0,0,1071,1074,1,0,0,0,1072,
        1070,1,0,0,0,1072,1073,1,0,0,0,1073,145,1,0,0,0,1074,1072,1,0,0,
        0,1075,1085,3,88,44,0,1076,1077,5,172,0,0,1077,1078,5,139,0,0,1078,
        1085,3,58,29,0,1079,1080,5,49,0,0,1080,1085,7,18,0,0,1081,1082,7,
        17,0,0,1082,1083,5,84,0,0,1083,1085,3,98,49,0,1084,1075,1,0,0,0,
        1084,1076,1,0,0,0,1084,1079,1,0,0,0,1084,1081,1,0,0,0,1085,147,1,
        0,0,0,1086,1087,5,173,0,0,1087,1088,3,58,29,0,1088,1089,5,15,0,0,
        1089,1090,3,60,30,0,1090,1091,5,51,0,0,1091,1092,5,84,0,0,1092,1097,
        3,102,51,0,1093,1094,5,6,0,0,1094,1096,3,102,51,0,1095,1093,1,0,
        0,0,1096,1099,1,0,0,0,1097,1095,1,0,0,0,1097,1098,1,0,0,0,1098,149,
        1,0,0,0,1099,1097,1,0,0,0,1100,1101,5,99,0,0,1101,1102,5,69,0,0,
        1102,1103,3,58,29,0,1103,1104,5,15,0,0,1104,1109,3,60,30,0,1105,
        1106,5,6,0,0,1106,1108,3,60,30,0,1107,1105,1,0,0,0,1108,1111,1,0,
        0,0,1109,1107,1,0,0,0,1109,1110,1,0,0,0,1110,151,1,0,0,0,1111,1109,
        1,0,0,0,1112,1114,3,154,77,0,1113,1112,1,0,0,0,1114,1117,1,0,0,0,
        1115,1113,1,0,0,0,1115,1116,1,0,0,0,1116,1118,1,0,0,0,1117,1115,
        1,0,0,0,1118,1119,5,0,0,1,1119,153,1,0,0,0,1120,1121,5,174,0,0,1121,
        1125,3,58,29,0,1122,1124,3,156,78,0,1123,1122,1,0,0,0,1124,1127,
        1,0,0,0,1125,1123,1,0,0,0,1125,1126,1,0,0,0,1126,155,1,0,0,0,1127,
        1125,1,0,0,0,1128,1129,5,259,0,0,1129,1130,3,52,26,0,1130,1131,5,
        11,0,0,1131,1132,3,24,12,0,1132,1144,1,0,0,0,1133,1134,5,259,0,0,
        1134,1144,5,262,0,0,1135,1136,5,259,0,0,1136,1144,7,19,0,0,1137,
        1138,7,20,0,0,1138,1144,3,158,79,0,1139,1140,5,259,0,0,1140,1144,
        3,160,80,0,1141,1142,5,259,0,0,1142,1144,5,57,0,0,1143,1128,1,0,
        0,0,1143,1133,1,0,0,0,1143,1135,1,0,0,0,1143,1137,1,0,0,0,1143,1139,
        1,0,0,0,1143,1141,1,0,0,0,1144,157,1,0,0,0,1145,1157,5,262,0,0,1146,
        1147,5,259,0,0,1147,1148,5,259,0,0,1148,1153,5,259,0,0,1149,1150,
        5,6,0,0,1150,1152,5,259,0,0,1151,1149,1,0,0,0,1152,1155,1,0,0,0,
        1153,1151,1,0,0,0,1153,1154,1,0,0,0,1154,1157,1,0,0,0,1155,1153,
        1,0,0,0,1156,1145,1,0,0,0,1156,1146,1,0,0,0,1157,159,1,0,0,0,1158,
        1159,5,175,0,0,1159,1168,5,8,0,0,1160,1165,3,162,81,0,1161,1162,
        5,6,0,0,1162,1164,3,162,81,0,1163,1161,1,0,0,0,1164,1167,1,0,0,0,
        1165,1163,1,0,0,0,1165,1166,1,0,0,0,1166,1169,1,0,0,0,1167,1165,
        1,0,0,0,1168,1160,1,0,0,0,1168,1169,1,0,0,0,1169,1170,1,0,0,0,1170,
        1171,5,9,0,0,1171,161,1,0,0,0,1172,1173,8,21,0,0,1173,1174,5,15,
        0,0,1174,1175,3,164,82,0,1175,163,1,0,0,0,1176,1178,5,259,0,0,1177,
        1179,7,22,0,0,1178,1177,1,0,0,0,1178,1179,1,0,0,0,1179,1181,1,0,
        0,0,1180,1182,5,262,0,0,1181,1180,1,0,0,0,1181,1182,1,0,0,0,1182,
        1204,1,0,0,0,1183,1204,5,262,0,0,1184,1204,7,19,0,0,1185,1187,5,
        177,0,0,1186,1185,1,0,0,0,1186,1187,1,0,0,0,1187,1188,1,0,0,0,1188,
        1204,3,38,19,0,1189,1204,3,160,80,0,1190,1199,5,8,0,0,1191,1196,
        3,164,82,0,1192,1193,5,6,0,0,1193,1195,3,164,82,0,1194,1192,1,0,
        0,0,1195,1198,1,0,0,0,1196,1194,1,0,0,0,1196,1197,1,0,0,0,1197,1200,
        1,0,0,0,1198,1196,1,0,0,0,1199,1191,1,0,0,0,1199,1200,1,0,0,0,1200,
        1201,1,0,0,0,1201,1204,5,9,0,0,1202,1204,7,23,0,0,1203,1176,1,0,
        0,0,1203,1183,1,0,0,0,1203,1184,1,0,0,0,1203,1186,1,0,0,0,1203,1189,
        1,0,0,0,1203,1190,1,0,0,0,1203,1202,1,0,0,0,1204,165,1,0,0,0,1205,
        1206,7,24,0,0,1206,167,1,0,0,0,1207,1208,7,25,0,0,1208,169,1,0,0,
        0,1209,1210,7,26,0,0,1210,171,1,0,0,0,126,176,179,182,188,190,206,
        214,223,230,237,247,254,267,276,283,286,292,298,302,312,320,340,
        354,356,367,377,388,393,402,408,415,429,435,443,457,468,471,474,
        489,506,508,523,529,531,546,558,564,568,570,580,596,612,624,632,
        643,646,657,661,670,672,695,698,700,707,715,732,734,747,749,757,
        763,765,775,778,801,810,816,818,831,834,844,849,853,863,876,887,
        890,899,906,916,922,924,936,943,955,962,972,979,990,995,1004,1011,
        1030,1034,1036,1051,1059,1064,1070,1072,1084,1097,1109,1115,1125,
        1143,1153,1156,1165,1168,1178,1181,1186,1196,1199,1203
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
    public EOF(): antlr.TerminalNode {
        return this.getToken(PplParser.EOF, 0)!;
    }
    public libraryDefinition(): LibraryDefinitionContext | null {
        return this.getRuleContext(0, LibraryDefinitionContext);
    }
    public partDefinition(): PartDefinitionContext | null {
        return this.getRuleContext(0, PartDefinitionContext);
    }
    public rationaleClause(): RationaleClauseContext | null {
        return this.getRuleContext(0, RationaleClauseContext);
    }
    public partsDeclaration(): PartsDeclarationContext[];
    public partsDeclaration(i: number): PartsDeclarationContext | null;
    public partsDeclaration(i?: number): PartsDeclarationContext[] | PartsDeclarationContext | null {
        if (i === undefined) {
            return this.getRuleContexts(PartsDeclarationContext);
        }

        return this.getRuleContext(i, PartsDeclarationContext);
    }
    public includeDefinition(): IncludeDefinitionContext[];
    public includeDefinition(i: number): IncludeDefinitionContext | null;
    public includeDefinition(i?: number): IncludeDefinitionContext[] | IncludeDefinitionContext | null {
        if (i === undefined) {
            return this.getRuleContexts(IncludeDefinitionContext);
        }

        return this.getRuleContext(i, IncludeDefinitionContext);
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


export class PartDefinitionContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public qualifiedIdentifier(): QualifiedIdentifierContext {
        return this.getRuleContext(0, QualifiedIdentifierContext)!;
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_partDefinition;
    }
}


export class PartsDeclarationContext extends antlr.ParserRuleContext {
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
        return PplParser.RULE_partsDeclaration;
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


export class IncludeDefinitionContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public qualifiedIdentifier(): QualifiedIdentifierContext {
        return this.getRuleContext(0, QualifiedIdentifierContext)!;
    }
    public versionSpecifier(): VersionSpecifierContext | null {
        return this.getRuleContext(0, VersionSpecifierContext);
    }
    public localIdentifier(): LocalIdentifierContext | null {
        return this.getRuleContext(0, LocalIdentifierContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_includeDefinition;
    }
}


export class LocalIdentifierContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_localIdentifier;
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


export class ReferenceContext extends antlr.ParserRuleContext {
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
        return PplParser.RULE_reference;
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
    public reference(): ReferenceContext[];
    public reference(i: number): ReferenceContext | null;
    public reference(i?: number): ReferenceContext[] | ReferenceContext | null {
        if (i === undefined) {
            return this.getRuleContexts(ReferenceContext);
        }

        return this.getRuleContext(i, ReferenceContext);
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
    public reference(): ReferenceContext[];
    public reference(i: number): ReferenceContext | null;
    public reference(i?: number): ReferenceContext[] | ReferenceContext | null {
        if (i === undefined) {
            return this.getRuleContexts(ReferenceContext);
        }

        return this.getRuleContext(i, ReferenceContext);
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
    public reference(): ReferenceContext {
        return this.getRuleContext(0, ReferenceContext)!;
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
    public reference(): ReferenceContext {
        return this.getRuleContext(0, ReferenceContext)!;
    }
    public quantity(): QuantityContext | null {
        return this.getRuleContext(0, QuantityContext);
    }
    public identifier(): IdentifierContext | null {
        return this.getRuleContext(0, IdentifierContext);
    }
}
export class PeriodEndsContext extends PeriodClauseContext {
    public constructor(ctx: PeriodClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public reference(): ReferenceContext {
        return this.getRuleContext(0, ReferenceContext)!;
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
    public reference(): ReferenceContext {
        return this.getRuleContext(0, ReferenceContext)!;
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
    public reference(): ReferenceContext {
        return this.getRuleContext(0, ReferenceContext)!;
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
    public reference(): ReferenceContext {
        return this.getRuleContext(0, ReferenceContext)!;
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
    public reference(): ReferenceContext {
        return this.getRuleContext(0, ReferenceContext)!;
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
    public reference(): ReferenceContext {
        return this.getRuleContext(0, ReferenceContext)!;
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
    public STRING(): antlr.TerminalNode | null {
        return this.getToken(PplParser.STRING, 0);
    }
    public medicationClause(): MedicationClauseContext[];
    public medicationClause(i: number): MedicationClauseContext | null;
    public medicationClause(i?: number): MedicationClauseContext[] | MedicationClauseContext | null {
        if (i === undefined) {
            return this.getRuleContexts(MedicationClauseContext);
        }

        return this.getRuleContext(i, MedicationClauseContext);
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
    public reference(): ReferenceContext[];
    public reference(i: number): ReferenceContext | null;
    public reference(i?: number): ReferenceContext[] | ReferenceContext | null {
        if (i === undefined) {
            return this.getRuleContexts(ReferenceContext);
        }

        return this.getRuleContext(i, ReferenceContext);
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


export class MedicationClauseContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_medicationClause;
    }
    public override copyFrom(ctx: MedicationClauseContext): void {
        super.copyFrom(ctx);
    }
}
export class MedicationDrugContext extends MedicationClauseContext {
    public constructor(ctx: MedicationClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public reference(): ReferenceContext {
        return this.getRuleContext(0, ReferenceContext)!;
    }
}
export class MedicationDoseContext extends MedicationClauseContext {
    public constructor(ctx: MedicationClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public doseAmount(): DoseAmountContext {
        return this.getRuleContext(0, DoseAmountContext)!;
    }
    public reference(): ReferenceContext | null {
        return this.getRuleContext(0, ReferenceContext);
    }
    public dosePart(): DosePartContext[];
    public dosePart(i: number): DosePartContext | null;
    public dosePart(i?: number): DosePartContext[] | DosePartContext | null {
        if (i === undefined) {
            return this.getRuleContexts(DosePartContext);
        }

        return this.getRuleContext(i, DosePartContext);
    }
}
export class MedicationRouteContext extends MedicationClauseContext {
    public constructor(ctx: MedicationClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public STRING(): antlr.TerminalNode {
        return this.getToken(PplParser.STRING, 0)!;
    }
}
export class MedicationFrequencyContext extends MedicationClauseContext {
    public constructor(ctx: MedicationClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public frequencyTimes(): FrequencyTimesContext | null {
        return this.getRuleContext(0, FrequencyTimesContext);
    }
    public quantity(): QuantityContext | null {
        return this.getRuleContext(0, QuantityContext);
    }
}
export class MedicationDurationContext extends MedicationClauseContext {
    public constructor(ctx: MedicationClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public doseAmount(): DoseAmountContext | null {
        return this.getRuleContext(0, DoseAmountContext);
    }
}
export class MedicationNoteContext extends MedicationClauseContext {
    public constructor(ctx: MedicationClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public STRING(): antlr.TerminalNode {
        return this.getToken(PplParser.STRING, 0)!;
    }
}


export class DoseAmountContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public quantity(): QuantityContext[];
    public quantity(i: number): QuantityContext | null;
    public quantity(i?: number): QuantityContext[] | QuantityContext | null {
        if (i === undefined) {
            return this.getRuleContexts(QuantityContext);
        }

        return this.getRuleContext(i, QuantityContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_doseAmount;
    }
}


export class DosePartContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public doseAmount(): DoseAmountContext {
        return this.getRuleContext(0, DoseAmountContext)!;
    }
    public reference(): ReferenceContext {
        return this.getRuleContext(0, ReferenceContext)!;
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_dosePart;
    }
}


export class FrequencyTimesContext extends antlr.ParserRuleContext {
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
    public override get ruleIndex(): number {
        return PplParser.RULE_frequencyTimes;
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
    public reference(): ReferenceContext {
        return this.getRuleContext(0, ReferenceContext)!;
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
    public reference(): ReferenceContext {
        return this.getRuleContext(0, ReferenceContext)!;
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
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public reference(): ReferenceContext[];
    public reference(i: number): ReferenceContext | null;
    public reference(i?: number): ReferenceContext[] | ReferenceContext | null {
        if (i === undefined) {
            return this.getRuleContexts(ReferenceContext);
        }

        return this.getRuleContext(i, ReferenceContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_sequenceDeclaration;
    }
}


export class ReadingDeclarationContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public reference(): ReferenceContext[];
    public reference(i: number): ReferenceContext | null;
    public reference(i?: number): ReferenceContext[] | ReferenceContext | null {
        if (i === undefined) {
            return this.getRuleContexts(ReferenceContext);
        }

        return this.getRuleContext(i, ReferenceContext);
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
    public reference(): ReferenceContext | null {
        return this.getRuleContext(0, ReferenceContext);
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
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public reference(): ReferenceContext | null {
        return this.getRuleContext(0, ReferenceContext);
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
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public reference(): ReferenceContext {
        return this.getRuleContext(0, ReferenceContext)!;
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
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
    public reference(): ReferenceContext[];
    public reference(i: number): ReferenceContext | null;
    public reference(i?: number): ReferenceContext[] | ReferenceContext | null {
        if (i === undefined) {
            return this.getRuleContexts(ReferenceContext);
        }

        return this.getRuleContext(i, ReferenceContext);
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
