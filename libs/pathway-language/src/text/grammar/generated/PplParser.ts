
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
    public static readonly RULE_frequencyTimes = 62;
    public static readonly RULE_conditionList = 63;
    public static readonly RULE_rootDeclaration = 64;
    public static readonly RULE_rootGroup = 65;
    public static readonly RULE_nodeItem = 66;
    public static readonly RULE_optionDeclaration = 67;
    public static readonly RULE_sequenceDeclaration = 68;
    public static readonly RULE_readingDeclaration = 69;
    public static readonly RULE_readingClause = 70;
    public static readonly RULE_eventDeclaration = 71;
    public static readonly RULE_eventClause = 72;
    public static readonly RULE_knownDeclaration = 73;
    public static readonly RULE_onlyOneDeclaration = 74;
    public static readonly RULE_caseFile = 75;
    public static readonly RULE_caseDefinition = 76;
    public static readonly RULE_caseStatement = 77;
    public static readonly RULE_caseBinding = 78;
    public static readonly RULE_caseTuple = 79;
    public static readonly RULE_caseField = 80;
    public static readonly RULE_caseValue = 81;
    public static readonly RULE_reservedWord = 82;
    public static readonly RULE_keywordIdentifier = 83;
    public static readonly RULE_rejectedSymbol = 84;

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
        "doseAmount", "frequencyTimes", "conditionList", "rootDeclaration", 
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
            this.state = 170;
            this.match(PplParser.T__0);
            this.state = 171;
            this.match(PplParser.NUMBER);
            this.state = 174;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__9:
                {
                this.state = 172;
                this.libraryDefinition();
                }
                break;
            case PplParser.T__2:
                {
                this.state = 173;
                this.partDefinition();
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
            this.state = 177;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 2) {
                {
                this.state = 176;
                this.match(PplParser.T__1);
                }
            }

            this.state = 180;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 53) {
                {
                this.state = 179;
                this.rationaleClause();
                }
            }

            this.state = 188;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 217248) !== 0) || ((((_la - 54)) & ~0x1F) === 0 && ((1 << (_la - 54)) & 268452355) !== 0) || ((((_la - 99)) & ~0x1F) === 0 && ((1 << (_la - 99)) & 271581185) !== 0) || ((((_la - 131)) & ~0x1F) === 0 && ((1 << (_la - 131)) & 201326593) !== 0) || ((((_la - 164)) & ~0x1F) === 0 && ((1 << (_la - 164)) & 643) !== 0)) {
                {
                this.state = 186;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__4:
                    {
                    this.state = 182;
                    this.partsDeclaration();
                    }
                    break;
                case PplParser.T__11:
                    {
                    this.state = 183;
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
                    this.state = 184;
                    this.statement();
                    }
                    break;
                case PplParser.T__6:
                    {
                    this.state = 185;
                    this.definitionsSection();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 190;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 191;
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
            this.state = 193;
            this.match(PplParser.T__2);
            this.state = 194;
            this.identifier();
            this.state = 195;
            this.match(PplParser.T__3);
            this.state = 196;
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
            this.state = 198;
            this.match(PplParser.T__4);
            this.state = 199;
            this.identifier();
            this.state = 204;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 6) {
                {
                {
                this.state = 200;
                this.match(PplParser.T__5);
                this.state = 201;
                this.identifier();
                }
                }
                this.state = 206;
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
            this.state = 207;
            this.match(PplParser.T__6);
            this.state = 208;
            this.match(PplParser.T__7);
            this.state = 212;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 212992) !== 0) || ((((_la - 54)) & ~0x1F) === 0 && ((1 << (_la - 54)) & 268452355) !== 0) || ((((_la - 99)) & ~0x1F) === 0 && ((1 << (_la - 99)) & 271581185) !== 0) || ((((_la - 131)) & ~0x1F) === 0 && ((1 << (_la - 131)) & 201326593) !== 0) || ((((_la - 164)) & ~0x1F) === 0 && ((1 << (_la - 164)) & 643) !== 0)) {
                {
                {
                this.state = 209;
                this.statement();
                }
                }
                this.state = 214;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 215;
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
            this.state = 284;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__13:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 217;
                this.codesystemDefinition();
                this.state = 221;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 218;
                    this.annotation();
                    }
                    }
                    this.state = 223;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__15:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 224;
                this.valuesetDefinition();
                this.state = 228;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 225;
                    this.annotation();
                    }
                    }
                    this.state = 230;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__53:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 231;
                this.expansionDeclaration();
                this.state = 235;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 232;
                    this.annotation();
                    }
                    }
                    this.state = 237;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__62:
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 238;
                this.citationDeclaration();
                }
                break;
            case PplParser.T__67:
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 239;
                this.periodDeclaration();
                }
                break;
            case PplParser.T__81:
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 240;
                this.evidenceDeclaration();
                }
                break;
            case PplParser.T__118:
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 241;
                this.applicabilityDeclaration();
                this.state = 245;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 242;
                    this.annotation();
                    }
                    }
                    this.state = 247;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__16:
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 248;
                this.expressionDefinition();
                this.state = 252;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 249;
                    this.annotation();
                    }
                    }
                    this.state = 254;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__119:
                this.enterOuterAlt(localContext, 9);
                {
                this.state = 255;
                this.undecidedDeclaration();
                }
                break;
            case PplParser.T__126:
                this.enterOuterAlt(localContext, 10);
                {
                this.state = 256;
                this.findingDeclaration();
                }
                break;
            case PplParser.T__130:
                this.enterOuterAlt(localContext, 11);
                {
                this.state = 257;
                this.recommendationDeclaration();
                }
                break;
            case PplParser.T__54:
                this.enterOuterAlt(localContext, 12);
                {
                this.state = 258;
                this.coversDeclaration();
                }
                break;
            case PplParser.T__156:
                this.enterOuterAlt(localContext, 13);
                {
                this.state = 259;
                this.rootDeclaration();
                }
                break;
            case PplParser.T__157:
                this.enterOuterAlt(localContext, 14);
                {
                this.state = 260;
                this.rootGroup();
                }
                break;
            case PplParser.T__163:
                this.enterOuterAlt(localContext, 15);
                {
                this.state = 261;
                this.sequenceDeclaration();
                this.state = 265;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 262;
                    this.annotation();
                    }
                    }
                    this.state = 267;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__164:
                this.enterOuterAlt(localContext, 16);
                {
                this.state = 268;
                this.readingDeclaration();
                }
                break;
            case PplParser.T__170:
                this.enterOuterAlt(localContext, 17);
                {
                this.state = 269;
                this.eventDeclaration();
                }
                break;
            case PplParser.T__172:
                this.enterOuterAlt(localContext, 18);
                {
                this.state = 270;
                this.knownDeclaration();
                this.state = 274;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 271;
                    this.annotation();
                    }
                    }
                    this.state = 276;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__98:
                this.enterOuterAlt(localContext, 19);
                {
                this.state = 277;
                this.onlyOneDeclaration();
                this.state = 281;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 278;
                    this.annotation();
                    }
                    }
                    this.state = 283;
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
            this.state = 286;
            this.match(PplParser.T__9);
            this.state = 287;
            this.qualifiedIdentifier();
            this.state = 290;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 11) {
                {
                this.state = 288;
                this.match(PplParser.T__10);
                this.state = 289;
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
            this.state = 292;
            this.match(PplParser.T__11);
            this.state = 293;
            this.qualifiedIdentifier();
            this.state = 296;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 11) {
                {
                this.state = 294;
                this.match(PplParser.T__10);
                this.state = 295;
                this.versionSpecifier();
                }
            }

            this.state = 300;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 13) {
                {
                this.state = 298;
                this.match(PplParser.T__12);
                this.state = 299;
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
            this.state = 302;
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
            this.state = 304;
            this.match(PplParser.T__13);
            this.state = 305;
            this.identifier();
            this.state = 306;
            this.match(PplParser.T__14);
            this.state = 307;
            this.codesystemId();
            this.state = 310;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 11) {
                {
                this.state = 308;
                this.match(PplParser.T__10);
                this.state = 309;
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
            this.state = 312;
            this.match(PplParser.T__15);
            this.state = 313;
            this.identifier();
            this.state = 314;
            this.match(PplParser.T__14);
            this.state = 315;
            this.valuesetId();
            this.state = 318;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 11) {
                {
                this.state = 316;
                this.match(PplParser.T__10);
                this.state = 317;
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
            this.state = 320;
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
    public versionSpecifier(): VersionSpecifierContext {
        let localContext = new VersionSpecifierContext(this.context, this.state);
        this.enterRule(localContext, 24, PplParser.RULE_versionSpecifier);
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
    public codeId(): CodeIdContext {
        let localContext = new CodeIdContext(this.context, this.state);
        this.enterRule(localContext, 26, PplParser.RULE_codeId);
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
    public expressionDefinition(): ExpressionDefinitionContext {
        let localContext = new ExpressionDefinitionContext(this.context, this.state);
        this.enterRule(localContext, 28, PplParser.RULE_expressionDefinition);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 328;
            this.match(PplParser.T__16);
            this.state = 329;
            this.identifier();
            this.state = 330;
            this.match(PplParser.T__14);
            this.state = 331;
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
            this.state = 338;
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

                this.state = 334;
                this.expressionTerm(0);
                }
                break;
            case PplParser.T__17:
                {
                localContext = new NotExpressionContext(localContext);
                this.context = localContext;
                previousContext = localContext;
                this.state = 335;
                this.match(PplParser.T__17);
                this.state = 336;
                this.expression(6);
                }
                break;
            case PplParser.T__119:
                {
                localContext = new UndecidedExpressionContext(localContext);
                this.context = localContext;
                previousContext = localContext;
                this.state = 337;
                this.undecidedReference();
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
            this.context!.stop = this.tokenStream.LT(-1);
            this.state = 354;
            this.errorHandler.sync(this);
            alternative = this.interpreter.adaptivePredict(this.tokenStream, 23, this.context);
            while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                if (alternative === 1) {
                    if (this.parseListeners != null) {
                        this.triggerExitRuleEvent();
                    }
                    previousContext = localContext;
                    {
                    this.state = 352;
                    this.errorHandler.sync(this);
                    switch (this.interpreter.adaptivePredict(this.tokenStream, 22, this.context) ) {
                    case 1:
                        {
                        localContext = new InequalityExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 340;
                        if (!(this.precpred(this.context, 5))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 5)");
                        }
                        this.state = 341;
                        _la = this.tokenStream.LA(1);
                        if(!((((_la) & ~0x1F) === 0 && ((1 << _la) & 7864320) !== 0))) {
                        this.errorHandler.recoverInline(this);
                        }
                        else {
                            this.errorHandler.reportMatch(this);
                            this.consume();
                        }
                        this.state = 342;
                        this.expression(6);
                        }
                        break;
                    case 2:
                        {
                        localContext = new MembershipExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 343;
                        if (!(this.precpred(this.context, 4))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 4)");
                        }
                        this.state = 344;
                        this.match(PplParser.T__22);
                        this.state = 345;
                        this.expression(5);
                        }
                        break;
                    case 3:
                        {
                        localContext = new AndExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 346;
                        if (!(this.precpred(this.context, 3))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 3)");
                        }
                        this.state = 347;
                        this.match(PplParser.T__23);
                        this.state = 348;
                        this.expression(4);
                        }
                        break;
                    case 4:
                        {
                        localContext = new OrExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 349;
                        if (!(this.precpred(this.context, 2))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 2)");
                        }
                        this.state = 350;
                        this.match(PplParser.T__24);
                        this.state = 351;
                        this.expression(3);
                        }
                        break;
                    }
                    }
                }
                this.state = 356;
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

            this.state = 358;
            this.term();
            }
            this.context!.stop = this.tokenStream.LT(-1);
            this.state = 365;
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
                    this.state = 360;
                    if (!(this.precpred(this.context, 1))) {
                        throw this.createFailedPredicateException("this.precpred(this.context, 1)");
                    }
                    this.state = 361;
                    this.match(PplParser.T__25);
                    this.state = 362;
                    this.qualifiedInvocation();
                    }
                    }
                }
                this.state = 367;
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
            this.state = 375;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
                localContext = new InvocationTermContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 368;
                this.invocation();
                }
                break;
            case PplParser.T__49:
            case PplParser.T__50:
            case PplParser.NUMBER:
                localContext = new LiteralTermContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 369;
                this.literal();
                }
                break;
            case PplParser.T__28:
                localContext = new IntervalSelectorTermContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 370;
                this.intervalSelector();
                }
                break;
            case PplParser.T__26:
                localContext = new ParenthesizedTermContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 371;
                this.match(PplParser.T__26);
                this.state = 372;
                this.expression(0);
                this.state = 373;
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
            this.state = 377;
            this.match(PplParser.T__28);
            this.state = 378;
            _la = this.tokenStream.LA(1);
            if(!(_la === 27 || _la === 30)) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            this.state = 379;
            this.expression(0);
            this.state = 380;
            this.match(PplParser.T__5);
            this.state = 381;
            this.expression(0);
            this.state = 382;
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
            this.state = 384;
            this.match(PplParser.NUMBER);
            this.state = 386;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 26, this.context) ) {
            case 1:
                {
                this.state = 385;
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
            this.state = 391;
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
                this.state = 388;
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
                this.state = 389;
                this.pluralDateTimePrecision();
                }
                break;
            case PplParser.STRING:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 390;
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
            this.state = 393;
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
            this.state = 395;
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
            this.state = 400;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
                {
                this.state = 397;
                this.referentialIdentifier();
                }
                break;
            case PplParser.T__47:
                {
                this.state = 398;
                this.match(PplParser.T__47);
                }
                break;
            case PplParser.T__48:
                {
                this.state = 399;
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
            this.state = 402;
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
            this.state = 406;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__49:
            case PplParser.T__50:
                localContext = new BooleanLiteralContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 404;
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
                this.state = 405;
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
            this.state = 413;
            this.errorHandler.sync(this);
            alternative = this.interpreter.adaptivePredict(this.tokenStream, 30, this.context);
            while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                if (alternative === 1) {
                    {
                    {
                    this.state = 408;
                    this.qualifier();
                    this.state = 409;
                    this.match(PplParser.T__25);
                    }
                    }
                }
                this.state = 415;
                this.errorHandler.sync(this);
                alternative = this.interpreter.adaptivePredict(this.tokenStream, 30, this.context);
            }
            this.state = 416;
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
    public referentialIdentifier(): ReferentialIdentifierContext {
        let localContext = new ReferentialIdentifierContext(this.context, this.state);
        this.enterRule(localContext, 56, PplParser.RULE_referentialIdentifier);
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
    public identifier(): IdentifierContext {
        let localContext = new IdentifierContext(this.context, this.state);
        this.enterRule(localContext, 58, PplParser.RULE_identifier);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 422;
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
            this.state = 427;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 31, this.context) ) {
            case 1:
                {
                this.state = 424;
                this.identifier();
                this.state = 425;
                this.match(PplParser.T__25);
                }
                break;
            }
            this.state = 429;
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
            this.state = 433;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__51:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 431;
                this.citesClause();
                }
                break;
            case PplParser.T__52:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 432;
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
            this.state = 435;
            this.match(PplParser.T__51);
            this.state = 436;
            this.reference();
            this.state = 441;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 6) {
                {
                {
                this.state = 437;
                this.match(PplParser.T__5);
                this.state = 438;
                this.reference();
                }
                }
                this.state = 443;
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
            this.state = 444;
            this.match(PplParser.T__52);
            this.state = 445;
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
            this.state = 447;
            this.match(PplParser.T__53);
            this.state = 448;
            this.reference();
            this.state = 449;
            this.match(PplParser.T__54);
            this.state = 450;
            this.reference();
            this.state = 455;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 6) {
                {
                {
                this.state = 451;
                this.match(PplParser.T__5);
                this.state = 452;
                this.reference();
                }
                }
                this.state = 457;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 458;
            this.match(PplParser.T__55);
            this.state = 472;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__56:
                {
                this.state = 459;
                this.match(PplParser.T__56);
                }
                break;
            case PplParser.T__7:
                {
                this.state = 460;
                this.match(PplParser.T__7);
                this.state = 469;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 262) {
                    {
                    this.state = 461;
                    this.expansionCode();
                    this.state = 466;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                    while (_la === 6) {
                        {
                        {
                        this.state = 462;
                        this.match(PplParser.T__5);
                        this.state = 463;
                        this.expansionCode();
                        }
                        }
                        this.state = 468;
                        this.errorHandler.sync(this);
                        _la = this.tokenStream.LA(1);
                    }
                    }
                }

                this.state = 471;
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
            this.state = 474;
            this.codeId();
            this.state = 475;
            this.match(PplParser.T__57);
            this.state = 476;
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
            this.state = 478;
            this.match(PplParser.T__54);
            this.state = 479;
            this.match(PplParser.STRING);
            this.state = 480;
            this.match(PplParser.T__58);
            this.state = 481;
            this.match(PplParser.NUMBER);
            this.state = 482;
            this.match(PplParser.T__59);
            this.state = 483;
            this.match(PplParser.NUMBER);
            this.state = 487;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 18) {
                {
                {
                this.state = 484;
                this.notARule();
                }
                }
                this.state = 489;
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
            this.state = 490;
            this.match(PplParser.T__17);
            this.state = 491;
            this.match(PplParser.T__60);
            this.state = 492;
            this.match(PplParser.T__61);
            this.state = 493;
            this.match(PplParser.T__58);
            this.state = 494;
            this.match(PplParser.NUMBER);
            this.state = 495;
            this.match(PplParser.T__59);
            this.state = 496;
            this.match(PplParser.NUMBER);
            this.state = 497;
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
            this.state = 499;
            this.match(PplParser.T__62);
            this.state = 500;
            this.identifier();
            this.state = 501;
            this.citationClause();
            this.state = 506;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 52)) & ~0x1F) === 0 && ((1 << (_la - 52)) & 28803) !== 0)) {
                {
                this.state = 504;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__58:
                case PplParser.T__63:
                case PplParser.T__64:
                case PplParser.T__65:
                    {
                    this.state = 502;
                    this.citationClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 503;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 508;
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
            this.state = 521;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__63:
                localContext = new CitationFileContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 509;
                this.match(PplParser.T__63);
                this.state = 510;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__64:
                localContext = new CitationSha256Context(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 511;
                this.match(PplParser.T__64);
                this.state = 512;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__58:
                localContext = new CitationLinesContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 513;
                this.match(PplParser.T__58);
                this.state = 514;
                this.match(PplParser.NUMBER);
                this.state = 515;
                this.match(PplParser.T__59);
                this.state = 516;
                this.match(PplParser.NUMBER);
                }
                break;
            case PplParser.T__65:
                localContext = new CitationQuoteContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 517;
                this.match(PplParser.T__65);
                this.state = 518;
                this.match(PplParser.T__66);
                this.state = 519;
                this.match(PplParser.NUMBER);
                this.state = 520;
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
            this.state = 523;
            this.match(PplParser.T__67);
            this.state = 524;
            this.identifier();
            this.state = 529;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 52)) & ~0x1F) === 0 && ((1 << (_la - 52)) & 319946755) !== 0)) {
                {
                this.state = 527;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__68:
                case PplParser.T__71:
                case PplParser.T__75:
                case PplParser.T__76:
                case PplParser.T__79:
                    {
                    this.state = 525;
                    this.periodClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 526;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 531;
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
            this.state = 556;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__68:
                localContext = new PeriodOneForEachContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 532;
                this.match(PplParser.T__68);
                this.state = 533;
                this.match(PplParser.T__69);
                this.state = 534;
                this.match(PplParser.T__70);
                this.state = 535;
                this.identifier();
                }
                break;
            case PplParser.T__71:
                localContext = new PeriodStartsContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 536;
                this.match(PplParser.T__71);
                this.state = 544;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__72:
                    {
                    this.state = 537;
                    this.match(PplParser.T__72);
                    }
                    break;
                case PplParser.NUMBER:
                    {
                    this.state = 538;
                    this.quantity();
                    this.state = 539;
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
                    this.state = 541;
                    this.identifier();
                    this.state = 542;
                    this.match(PplParser.T__73);
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                this.state = 546;
                this.reference();
                }
                break;
            case PplParser.T__75:
                localContext = new PeriodEndsContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 547;
                this.match(PplParser.T__75);
                this.state = 548;
                this.match(PplParser.T__72);
                this.state = 549;
                this.reference();
                }
                break;
            case PplParser.T__76:
                localContext = new PeriodLastsContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 550;
                this.match(PplParser.T__76);
                this.state = 551;
                this.match(PplParser.T__77);
                this.state = 552;
                this.match(PplParser.T__78);
                this.state = 553;
                this.quantity();
                }
                break;
            case PplParser.T__79:
                localContext = new PeriodCheckVisitsContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 554;
                this.match(PplParser.T__79);
                this.state = 555;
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
            this.state = 558;
            this.match(PplParser.T__81);
            this.state = 559;
            this.identifier();
            this.state = 562;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 15) {
                {
                this.state = 560;
                this.match(PplParser.T__14);
                this.state = 561;
                this.undecidedReference();
                }
            }

            this.state = 568;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 18 || ((((_la - 52)) & ~0x1F) === 0 && ((1 << (_la - 52)) & 2147483651) !== 0) || ((((_la - 85)) & ~0x1F) === 0 && ((1 << (_la - 85)) & 296703) !== 0)) {
                {
                this.state = 566;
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
                    this.state = 564;
                    this.evidenceClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 565;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 570;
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
            this.state = 578;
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
                this.state = 571;
                this.selectionClause();
                }
                break;
            case PplParser.T__82:
                localContext = new EvidenceEstablishedContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 572;
                this.match(PplParser.T__82);
                this.state = 573;
                this.match(PplParser.T__83);
                this.state = 574;
                this.criterion();
                }
                break;
            case PplParser.T__84:
                localContext = new EvidenceRefutedContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 575;
                this.match(PplParser.T__84);
                this.state = 576;
                this.match(PplParser.T__83);
                this.state = 577;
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
            this.state = 670;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__85:
                localContext = new SelectPolicyContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 580;
                this.match(PplParser.T__85);
                this.state = 581;
                this.match(PplParser.STRING);
                this.state = 582;
                this.match(PplParser.T__10);
                this.state = 583;
                this.versionSpecifier();
                }
                break;
            case PplParser.T__86:
                localContext = new SelectRecordsContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 584;
                this.match(PplParser.T__86);
                this.state = 585;
                this.match(PplParser.STRING);
                this.state = 586;
                this.match(PplParser.T__10);
                this.state = 587;
                this.versionSpecifier();
                }
                break;
            case PplParser.T__87:
                localContext = new SelectSourcesContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 588;
                this.match(PplParser.T__87);
                this.state = 589;
                this.match(PplParser.STRING);
                this.state = 594;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 590;
                    this.match(PplParser.T__5);
                    this.state = 591;
                    this.match(PplParser.STRING);
                    }
                    }
                    this.state = 596;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__88:
                localContext = new SelectConceptContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 597;
                this.match(PplParser.T__88);
                this.state = 598;
                this.match(PplParser.T__22);
                this.state = 599;
                this.reference();
                }
                break;
            case PplParser.T__89:
                localContext = new SelectCorrectionsContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 600;
                this.match(PplParser.T__89);
                this.state = 601;
                this.match(PplParser.STRING);
                this.state = 602;
                this.match(PplParser.T__10);
                this.state = 603;
                this.versionSpecifier();
                }
                break;
            case PplParser.T__90:
                localContext = new SelectAdmitContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 604;
                this.match(PplParser.T__90);
                this.state = 605;
                this.admitRule();
                this.state = 610;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 606;
                    this.match(PplParser.T__5);
                    this.state = 607;
                    this.admitRule();
                    }
                    }
                    this.state = 612;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__91:
                localContext = new SelectCurrentContext(localContext);
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 613;
                this.match(PplParser.T__91);
                this.state = 614;
                this.match(PplParser.T__92);
                this.state = 615;
                this.quantity();
                }
                break;
            case PplParser.T__93:
                localContext = new SelectCountsFromContext(localContext);
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 616;
                this.match(PplParser.T__93);
                this.state = 617;
                this.match(PplParser.T__57);
                this.state = 618;
                this.quantity();
                this.state = 619;
                this.match(PplParser.T__74);
                this.state = 620;
                this.reference();
                this.state = 622;
                this.errorHandler.sync(this);
                switch (this.interpreter.adaptivePredict(this.tokenStream, 52, this.context) ) {
                case 1:
                    {
                    this.state = 621;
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
                this.state = 624;
                this.match(PplParser.T__17);
                this.state = 625;
                this.match(PplParser.T__92);
                this.state = 626;
                this.quantity();
                this.state = 627;
                this.match(PplParser.T__74);
                this.state = 628;
                this.reference();
                this.state = 630;
                this.errorHandler.sync(this);
                switch (this.interpreter.adaptivePredict(this.tokenStream, 53, this.context) ) {
                case 1:
                    {
                    this.state = 629;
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
                this.state = 632;
                this.match(PplParser.T__94);
                this.state = 633;
                _la = this.tokenStream.LA(1);
                if(!(((((_la - 96)) & ~0x1F) === 0 && ((1 << (_la - 96)) & 7) !== 0))) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 644;
                this.errorHandler.sync(this);
                switch (this.interpreter.adaptivePredict(this.tokenStream, 55, this.context) ) {
                case 1:
                    {
                    this.state = 634;
                    this.match(PplParser.T__98);
                    this.state = 635;
                    this.match(PplParser.T__83);
                    this.state = 636;
                    this.usePair();
                    this.state = 641;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                    while (_la === 6) {
                        {
                        {
                        this.state = 637;
                        this.match(PplParser.T__5);
                        this.state = 638;
                        this.usePair();
                        }
                        }
                        this.state = 643;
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
                this.state = 646;
                this.match(PplParser.T__99);
                this.state = 647;
                this.match(PplParser.T__100);
                this.state = 648;
                this.match(PplParser.STRING);
                this.state = 649;
                this.match(PplParser.T__101);
                this.state = 650;
                this.match(PplParser.STRING);
                this.state = 655;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 651;
                    this.match(PplParser.T__5);
                    this.state = 652;
                    this.match(PplParser.STRING);
                    }
                    }
                    this.state = 657;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 659;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 115) {
                    {
                    this.state = 658;
                    this.settlesClause();
                    }
                }

                }
                break;
            case PplParser.T__102:
                localContext = new SelectDuringContext(localContext);
                this.enterOuterAlt(localContext, 12);
                {
                this.state = 661;
                this.match(PplParser.T__102);
                this.state = 662;
                _la = this.tokenStream.LA(1);
                if(!(_la === 92 || _la === 104)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 663;
                this.reference();
                this.state = 668;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 105) {
                    {
                    this.state = 664;
                    this.match(PplParser.T__104);
                    this.state = 665;
                    this.quantity();
                    this.state = 666;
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
            this.state = 672;
            this.match(PplParser.T__93);
            this.state = 673;
            this.match(PplParser.T__83);
            this.state = 674;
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
            this.state = 676;
            this.useClass();
            this.state = 677;
            this.match(PplParser.T__106);
            this.state = 678;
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
            this.state = 680;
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
            this.state = 698;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__108:
                localContext = new AdmitEpisodeContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 682;
                this.match(PplParser.T__108);
                this.state = 683;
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
                this.state = 684;
                this.match(PplParser.T__111);
                this.state = 685;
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
                this.state = 686;
                this.match(PplParser.T__112);
                this.state = 696;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__56:
                    {
                    this.state = 687;
                    this.match(PplParser.T__56);
                    }
                    break;
                case PplParser.STRING:
                    {
                    this.state = 688;
                    this.match(PplParser.STRING);
                    this.state = 693;
                    this.errorHandler.sync(this);
                    alternative = this.interpreter.adaptivePredict(this.tokenStream, 60, this.context);
                    while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                        if (alternative === 1) {
                            {
                            {
                            this.state = 689;
                            this.match(PplParser.T__5);
                            this.state = 690;
                            this.match(PplParser.STRING);
                            }
                            }
                        }
                        this.state = 695;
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
            this.state = 705;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 700;
                this.identifier();
                this.state = 701;
                this.match(PplParser.T__113);
                this.state = 702;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__119:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 704;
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
            this.state = 707;
            this.match(PplParser.T__114);
            this.state = 708;
            this.settledCause();
            this.state = 713;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 6) {
                {
                {
                this.state = 709;
                this.match(PplParser.T__5);
                this.state = 710;
                this.settledCause();
                }
                }
                this.state = 715;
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
            this.state = 716;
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
            this.state = 718;
            this.match(PplParser.T__118);
            this.state = 719;
            this.identifier();
            this.state = 720;
            this.match(PplParser.T__14);
            this.state = 721;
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
            this.state = 723;
            this.match(PplParser.T__119);
            this.state = 724;
            this.identifier();
            this.state = 725;
            this.match(PplParser.T__14);
            this.state = 726;
            this.undecidedType();
            this.state = 730;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                this.state = 730;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__120:
                    {
                    this.state = 727;
                    this.match(PplParser.T__120);
                    this.state = 728;
                    this.match(PplParser.STRING);
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 729;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 732;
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
            this.state = 734;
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
            this.state = 736;
            this.match(PplParser.T__119);
            this.state = 737;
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
            this.state = 739;
            this.match(PplParser.T__126);
            this.state = 740;
            this.identifier();
            this.state = 741;
            this.match(PplParser.T__14);
            this.state = 742;
            this.expression(0);
            this.state = 745;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                this.state = 745;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__127:
                case PplParser.T__128:
                case PplParser.T__129:
                    {
                    this.state = 743;
                    this.findingClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 744;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 747;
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
            this.state = 755;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__127:
                localContext = new FindingLabelContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 749;
                this.match(PplParser.T__127);
                this.state = 750;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__128:
                localContext = new FindingHeadingContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 751;
                this.match(PplParser.T__128);
                this.state = 752;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__129:
                localContext = new FindingUrgencyContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 753;
                this.match(PplParser.T__129);
                this.state = 754;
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
            this.state = 757;
            this.match(PplParser.T__130);
            this.state = 758;
            this.identifier();
            this.state = 761;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                this.state = 761;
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
                    this.state = 759;
                    this.recommendationClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 760;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 763;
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
            this.state = 816;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 77, this.context) ) {
            case 1:
                localContext = new RecommendationActionContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 765;
                this.match(PplParser.T__131);
                this.state = 776;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__132:
                    {
                    this.state = 766;
                    this.match(PplParser.T__132);
                    this.state = 767;
                    this.match(PplParser.STRING);
                    }
                    break;
                case PplParser.T__133:
                    {
                    this.state = 768;
                    this.match(PplParser.T__133);
                    this.state = 769;
                    this.match(PplParser.STRING);
                    this.state = 773;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                    while (((((_la - 148)) & ~0x1F) === 0 && ((1 << (_la - 148)) & 207) !== 0)) {
                        {
                        {
                        this.state = 770;
                        this.medicationClause();
                        }
                        }
                        this.state = 775;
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
                this.state = 778;
                this.match(PplParser.T__134);
                this.state = 779;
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
                this.state = 780;
                this.match(PplParser.T__136);
                this.state = 781;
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
                this.state = 782;
                this.match(PplParser.T__137);
                this.state = 783;
                this.match(PplParser.T__83);
                this.state = 784;
                this.expression(0);
                }
                break;
            case 5:
                localContext = new RecommendationByRoutesContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 785;
                this.match(PplParser.T__137);
                this.state = 786;
                this.match(PplParser.T__138);
                this.state = 787;
                this.match(PplParser.T__139);
                }
                break;
            case 6:
                localContext = new RecommendationRequiresContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 788;
                this.match(PplParser.T__140);
                this.state = 789;
                this.conditionList();
                }
                break;
            case 7:
                localContext = new RecommendationExcludedContext(localContext);
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 790;
                this.match(PplParser.T__141);
                this.state = 791;
                this.match(PplParser.T__83);
                this.state = 792;
                this.conditionList();
                }
                break;
            case 8:
                localContext = new RecommendationOverridesContext(localContext);
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 793;
                this.match(PplParser.T__142);
                this.state = 794;
                this.reference();
                this.state = 799;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 795;
                    this.match(PplParser.T__5);
                    this.state = 796;
                    this.reference();
                    }
                    }
                    this.state = 801;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case 9:
                localContext = new RecommendationSafetyContext(localContext);
                this.enterOuterAlt(localContext, 9);
                {
                this.state = 802;
                this.match(PplParser.T__143);
                this.state = 808;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.STRING:
                    {
                    this.state = 803;
                    this.match(PplParser.STRING);
                    this.state = 804;
                    this.match(PplParser.T__10);
                    this.state = 805;
                    this.versionSpecifier();
                    }
                    break;
                case PplParser.T__119:
                    {
                    this.state = 806;
                    this.undecidedReference();
                    }
                    break;
                case PplParser.T__56:
                    {
                    this.state = 807;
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
                this.state = 810;
                this.match(PplParser.T__144);
                this.state = 811;
                this.match(PplParser.T__100);
                this.state = 814;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 146) {
                    {
                    this.state = 812;
                    this.match(PplParser.T__145);
                    this.state = 813;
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
        try {
            this.state = 840;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__147:
                localContext = new MedicationDrugContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 818;
                this.match(PplParser.T__147);
                this.state = 819;
                this.match(PplParser.T__22);
                this.state = 820;
                this.reference();
                }
                break;
            case PplParser.T__148:
                localContext = new MedicationDoseContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 821;
                this.match(PplParser.T__148);
                this.state = 822;
                this.doseAmount();
                }
                break;
            case PplParser.T__149:
                localContext = new MedicationRouteContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 823;
                this.match(PplParser.T__149);
                this.state = 824;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__150:
                localContext = new MedicationFrequencyContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 825;
                this.match(PplParser.T__150);
                this.state = 831;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__151:
                    {
                    this.state = 826;
                    this.match(PplParser.T__151);
                    }
                    break;
                case PplParser.T__28:
                case PplParser.NUMBER:
                    {
                    this.state = 827;
                    this.frequencyTimes();
                    this.state = 828;
                    this.match(PplParser.T__152);
                    this.state = 829;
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
                this.state = 833;
                this.match(PplParser.T__153);
                this.state = 836;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__56:
                    {
                    this.state = 834;
                    this.match(PplParser.T__56);
                    }
                    break;
                case PplParser.T__28:
                case PplParser.NUMBER:
                    {
                    this.state = 835;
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
                this.state = 838;
                this.match(PplParser.T__154);
                this.state = 839;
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
            this.state = 850;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.NUMBER:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 842;
                this.quantity();
                }
                break;
            case PplParser.T__28:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 843;
                this.match(PplParser.T__28);
                this.state = 844;
                this.match(PplParser.T__29);
                this.state = 845;
                this.quantity();
                this.state = 846;
                this.match(PplParser.T__5);
                this.state = 847;
                this.quantity();
                this.state = 848;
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
    public frequencyTimes(): FrequencyTimesContext {
        let localContext = new FrequencyTimesContext(this.context, this.state);
        this.enterRule(localContext, 124, PplParser.RULE_frequencyTimes);
        try {
            this.state = 859;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.NUMBER:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 852;
                this.match(PplParser.NUMBER);
                }
                break;
            case PplParser.T__28:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 853;
                this.match(PplParser.T__28);
                this.state = 854;
                this.match(PplParser.T__29);
                this.state = 855;
                this.match(PplParser.NUMBER);
                this.state = 856;
                this.match(PplParser.T__5);
                this.state = 857;
                this.match(PplParser.NUMBER);
                this.state = 858;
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
        this.enterRule(localContext, 126, PplParser.RULE_conditionList);
        let _la: number;
        try {
            this.state = 873;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 84, this.context) ) {
            case 1:
                localContext = new NoConditionsContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 861;
                this.match(PplParser.T__56);
                }
                break;
            case 2:
                localContext = new UndecidedConditionsContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 862;
                this.match(PplParser.T__119);
                this.state = 863;
                this.match(PplParser.T__155);
                this.state = 864;
                this.reference();
                }
                break;
            case 3:
                localContext = new SomeConditionsContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 865;
                this.expression(0);
                this.state = 870;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 866;
                    this.match(PplParser.T__5);
                    this.state = 867;
                    this.expression(0);
                    }
                    }
                    this.state = 872;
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
        this.enterRule(localContext, 128, PplParser.RULE_rootDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 875;
            this.match(PplParser.T__156);
            this.state = 876;
            this.identifier();
            this.state = 877;
            this.match(PplParser.T__83);
            this.state = 878;
            this.expression(0);
            this.state = 882;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 52 || _la === 53) {
                {
                {
                this.state = 879;
                this.annotation();
                }
                }
                this.state = 884;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 885;
            this.match(PplParser.T__7);
            this.state = 889;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 158)) & ~0x1F) === 0 && ((1 << (_la - 158)) & 31) !== 0)) {
                {
                {
                this.state = 886;
                this.nodeItem();
                }
                }
                this.state = 891;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 892;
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
        this.enterRule(localContext, 130, PplParser.RULE_rootGroup);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 894;
            this.match(PplParser.T__157);
            this.state = 895;
            this.identifier();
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
            this.state = 907;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 157 || _la === 158) {
                {
                this.state = 905;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__156:
                    {
                    this.state = 903;
                    this.rootDeclaration();
                    }
                    break;
                case PplParser.T__157:
                    {
                    this.state = 904;
                    this.rootGroup();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 909;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 910;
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
        this.enterRule(localContext, 132, PplParser.RULE_nodeItem);
        let _la: number;
        try {
            this.state = 978;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__158:
                localContext = new StepItemContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 912;
                this.match(PplParser.T__158);
                this.state = 913;
                this.identifier();
                this.state = 914;
                this.match(PplParser.T__83);
                this.state = 915;
                this.expression(0);
                this.state = 919;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 916;
                    this.annotation();
                    }
                    }
                    this.state = 921;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 922;
                this.match(PplParser.T__7);
                this.state = 926;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (((((_la - 158)) & ~0x1F) === 0 && ((1 << (_la - 158)) & 31) !== 0)) {
                    {
                    {
                    this.state = 923;
                    this.nodeItem();
                    }
                    }
                    this.state = 928;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 929;
                this.match(PplParser.T__8);
                }
                break;
            case PplParser.T__159:
                localContext = new ChoiceItemContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 931;
                this.match(PplParser.T__159);
                this.state = 932;
                this.identifier();
                this.state = 933;
                this.match(PplParser.T__68);
                this.state = 934;
                this.match(PplParser.T__3);
                this.state = 938;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 935;
                    this.annotation();
                    }
                    }
                    this.state = 940;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 941;
                this.match(PplParser.T__7);
                this.state = 945;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 163) {
                    {
                    {
                    this.state = 942;
                    this.optionDeclaration();
                    }
                    }
                    this.state = 947;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 948;
                this.match(PplParser.T__8);
                }
                break;
            case PplParser.T__157:
                localContext = new GroupItemContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 950;
                this.match(PplParser.T__157);
                this.state = 951;
                this.identifier();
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
                while (((((_la - 158)) & ~0x1F) === 0 && ((1 << (_la - 158)) & 31) !== 0)) {
                    {
                    {
                    this.state = 959;
                    this.nodeItem();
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
            case PplParser.T__160:
                localContext = new StopItemContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 967;
                this.match(PplParser.T__160);
                this.state = 968;
                this.match(PplParser.T__83);
                this.state = 969;
                this.expression(0);
                this.state = 973;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 970;
                    this.annotation();
                    }
                    }
                    this.state = 975;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__161:
                localContext = new RecommendItemContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 976;
                this.match(PplParser.T__161);
                this.state = 977;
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
        this.enterRule(localContext, 134, PplParser.RULE_optionDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 980;
            this.match(PplParser.T__162);
            this.state = 981;
            this.identifier();
            this.state = 982;
            this.match(PplParser.T__83);
            this.state = 983;
            this.expression(0);
            this.state = 987;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 52 || _la === 53) {
                {
                {
                this.state = 984;
                this.annotation();
                }
                }
                this.state = 989;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 990;
            this.match(PplParser.T__7);
            this.state = 994;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 158)) & ~0x1F) === 0 && ((1 << (_la - 158)) & 31) !== 0)) {
                {
                {
                this.state = 991;
                this.nodeItem();
                }
                }
                this.state = 996;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 997;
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
        this.enterRule(localContext, 136, PplParser.RULE_sequenceDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 999;
            this.match(PplParser.T__163);
            this.state = 1000;
            this.identifier();
            this.state = 1001;
            this.match(PplParser.T__14);
            this.state = 1002;
            this.reference();
            this.state = 1003;
            _la = this.tokenStream.LA(1);
            if(!(_la === 74 || _la === 75)) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            this.state = 1004;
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
        this.enterRule(localContext, 138, PplParser.RULE_readingDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1006;
            this.match(PplParser.T__164);
            this.state = 1007;
            this.identifier();
            this.state = 1013;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 15) {
                {
                this.state = 1008;
                this.match(PplParser.T__14);
                this.state = 1009;
                this.reference();
                this.state = 1010;
                this.match(PplParser.T__77);
                this.state = 1011;
                this.reference();
                }
            }

            this.state = 1019;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 18 || ((((_la - 48)) & ~0x1F) === 0 && ((1 << (_la - 48)) & 49) !== 0) || ((((_la - 83)) & ~0x1F) === 0 && ((1 << (_la - 83)) & 1186813) !== 0) || ((((_la - 166)) & ~0x1F) === 0 && ((1 << (_la - 166)) & 19) !== 0)) {
                {
                this.state = 1017;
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
                    this.state = 1015;
                    this.readingClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 1016;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 1021;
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
        this.enterRule(localContext, 140, PplParser.RULE_readingClause);
        let _la: number;
        try {
            this.state = 1047;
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
                this.state = 1022;
                this.selectionClause();
                }
                break;
            case PplParser.T__165:
                localContext = new ReadingUnitContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 1023;
                this.match(PplParser.T__165);
                this.state = 1024;
                this.unit();
                this.state = 1025;
                this.match(PplParser.T__158);
                this.state = 1026;
                this.quantity();
                }
                break;
            case PplParser.T__47:
                localContext = new ReadingValueContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 1028;
                this.match(PplParser.T__47);
                this.state = 1029;
                this.identifier();
                }
                break;
            case PplParser.T__166:
                localContext = new ReadingAdvancesContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 1030;
                this.match(PplParser.T__166);
                this.state = 1031;
                this.match(PplParser.T__167);
                this.state = 1034;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 169) {
                    {
                    this.state = 1032;
                    this.match(PplParser.T__168);
                    this.state = 1033;
                    this.reference();
                    }
                }

                }
                break;
            case PplParser.T__169:
                localContext = new ReadingReachesContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 1036;
                this.match(PplParser.T__169);
                this.state = 1037;
                this.quantity();
                this.state = 1038;
                this.match(PplParser.T__72);
                this.state = 1039;
                this.identifier();
                this.state = 1042;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 169) {
                    {
                    this.state = 1040;
                    this.match(PplParser.T__168);
                    this.state = 1041;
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
                this.state = 1044;
                _la = this.tokenStream.LA(1);
                if(!(_la === 83 || _la === 85)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 1045;
                this.match(PplParser.T__83);
                this.state = 1046;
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
        this.enterRule(localContext, 142, PplParser.RULE_eventDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1049;
            this.match(PplParser.T__170);
            this.state = 1050;
            this.identifier();
            this.state = 1055;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 18 || ((((_la - 49)) & ~0x1F) === 0 && ((1 << (_la - 49)) & 25) !== 0) || ((((_la - 83)) & ~0x1F) === 0 && ((1 << (_la - 83)) & 1186813) !== 0) || _la === 172) {
                {
                this.state = 1053;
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
                    this.state = 1051;
                    this.eventClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 1052;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 1057;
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
        this.enterRule(localContext, 144, PplParser.RULE_eventClause);
        let _la: number;
        try {
            this.state = 1067;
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
                this.state = 1058;
                this.selectionClause();
                }
                break;
            case PplParser.T__171:
                localContext = new EventDatedByContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 1059;
                this.match(PplParser.T__171);
                this.state = 1060;
                this.match(PplParser.T__138);
                this.state = 1061;
                this.identifier();
                }
                break;
            case PplParser.T__48:
                localContext = new EventElapsedContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 1062;
                this.match(PplParser.T__48);
                this.state = 1063;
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
                this.state = 1064;
                _la = this.tokenStream.LA(1);
                if(!(_la === 83 || _la === 85)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 1065;
                this.match(PplParser.T__83);
                this.state = 1066;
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
        this.enterRule(localContext, 146, PplParser.RULE_knownDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1069;
            this.match(PplParser.T__172);
            this.state = 1070;
            this.identifier();
            this.state = 1071;
            this.match(PplParser.T__14);
            this.state = 1072;
            this.reference();
            this.state = 1073;
            this.match(PplParser.T__50);
            this.state = 1074;
            this.match(PplParser.T__83);
            this.state = 1075;
            this.settledCause();
            this.state = 1080;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 6) {
                {
                {
                this.state = 1076;
                this.match(PplParser.T__5);
                this.state = 1077;
                this.settledCause();
                }
                }
                this.state = 1082;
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
        this.enterRule(localContext, 148, PplParser.RULE_onlyOneDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1083;
            this.match(PplParser.T__98);
            this.state = 1084;
            this.match(PplParser.T__68);
            this.state = 1085;
            this.identifier();
            this.state = 1086;
            this.match(PplParser.T__14);
            this.state = 1087;
            this.reference();
            this.state = 1092;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 6) {
                {
                {
                this.state = 1088;
                this.match(PplParser.T__5);
                this.state = 1089;
                this.reference();
                }
                }
                this.state = 1094;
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
        this.enterRule(localContext, 150, PplParser.RULE_caseFile);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1098;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 174) {
                {
                {
                this.state = 1095;
                this.caseDefinition();
                }
                }
                this.state = 1100;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 1101;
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
        this.enterRule(localContext, 152, PplParser.RULE_caseDefinition);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1103;
            this.match(PplParser.T__173);
            this.state = 1104;
            this.identifier();
            this.state = 1108;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 109 || _la === 112 || _la === 259) {
                {
                {
                this.state = 1105;
                this.caseStatement();
                }
                }
                this.state = 1110;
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
        this.enterRule(localContext, 154, PplParser.RULE_caseStatement);
        let _la: number;
        try {
            this.state = 1126;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 113, this.context) ) {
            case 1:
                localContext = new CaseProgramContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 1111;
                this.match(PplParser.IDENTIFIER);
                this.state = 1112;
                this.qualifiedIdentifier();
                this.state = 1113;
                this.match(PplParser.T__10);
                this.state = 1114;
                this.versionSpecifier();
                }
                break;
            case 2:
                localContext = new CaseTextContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 1116;
                this.match(PplParser.IDENTIFIER);
                this.state = 1117;
                this.match(PplParser.STRING);
                }
                break;
            case 3:
                localContext = new CaseDateContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 1118;
                this.match(PplParser.IDENTIFIER);
                this.state = 1119;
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
                this.state = 1120;
                _la = this.tokenStream.LA(1);
                if(!(_la === 109 || _la === 112)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 1121;
                this.caseBinding();
                }
                break;
            case 5:
                localContext = new CaseRecordContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 1122;
                this.match(PplParser.IDENTIFIER);
                this.state = 1123;
                this.caseTuple();
                }
                break;
            case 6:
                localContext = new CaseNoneContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 1124;
                this.match(PplParser.IDENTIFIER);
                this.state = 1125;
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
        this.enterRule(localContext, 156, PplParser.RULE_caseBinding);
        let _la: number;
        try {
            this.state = 1139;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.STRING:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 1128;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.IDENTIFIER:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 1129;
                this.match(PplParser.IDENTIFIER);
                this.state = 1130;
                this.match(PplParser.IDENTIFIER);
                this.state = 1131;
                this.match(PplParser.IDENTIFIER);
                this.state = 1136;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 1132;
                    this.match(PplParser.T__5);
                    this.state = 1133;
                    this.match(PplParser.IDENTIFIER);
                    }
                    }
                    this.state = 1138;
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
        this.enterRule(localContext, 158, PplParser.RULE_caseTuple);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1141;
            this.match(PplParser.T__174);
            this.state = 1142;
            this.match(PplParser.T__7);
            this.state = 1151;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 4294933694) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 4294967295) !== 0) || ((((_la - 64)) & ~0x1F) === 0 && ((1 << (_la - 64)) & 4294967295) !== 0) || ((((_la - 96)) & ~0x1F) === 0 && ((1 << (_la - 96)) & 4294967295) !== 0) || ((((_la - 128)) & ~0x1F) === 0 && ((1 << (_la - 128)) & 4294967295) !== 0) || ((((_la - 160)) & ~0x1F) === 0 && ((1 << (_la - 160)) & 4294967295) !== 0) || ((((_la - 192)) & ~0x1F) === 0 && ((1 << (_la - 192)) & 4294967295) !== 0) || ((((_la - 224)) & ~0x1F) === 0 && ((1 << (_la - 224)) & 4294967295) !== 0) || ((((_la - 256)) & ~0x1F) === 0 && ((1 << (_la - 256)) & 16383) !== 0)) {
                {
                this.state = 1143;
                this.caseField();
                this.state = 1148;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 1144;
                    this.match(PplParser.T__5);
                    this.state = 1145;
                    this.caseField();
                    }
                    }
                    this.state = 1150;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
            }

            this.state = 1153;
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
        this.enterRule(localContext, 160, PplParser.RULE_caseField);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1155;
            _la = this.tokenStream.LA(1);
            if(_la<=0 || (((_la) & ~0x1F) === 0 && ((1 << _la) & 33600) !== 0)) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            this.state = 1156;
            this.match(PplParser.T__14);
            this.state = 1157;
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
        this.enterRule(localContext, 162, PplParser.RULE_caseValue);
        let _la: number;
        try {
            this.state = 1186;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
                localContext = new CaseMarkedValueContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 1159;
                this.match(PplParser.IDENTIFIER);
                this.state = 1161;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 176 || _la === 259) {
                    {
                    this.state = 1160;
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

                this.state = 1164;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 262) {
                    {
                    this.state = 1163;
                    this.match(PplParser.STRING);
                    }
                }

                }
                break;
            case PplParser.STRING:
                localContext = new CaseTextValueContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 1166;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.DATE:
            case PplParser.DATETIME:
                localContext = new CaseDateValueContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 1167;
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
                this.state = 1169;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 177) {
                    {
                    this.state = 1168;
                    this.match(PplParser.T__176);
                    }
                }

                this.state = 1171;
                this.quantity();
                }
                break;
            case PplParser.T__174:
                localContext = new CaseTupleValueContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 1172;
                this.caseTuple();
                }
                break;
            case PplParser.T__7:
                localContext = new CaseListValueContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 1173;
                this.match(PplParser.T__7);
                this.state = 1182;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 8 || _la === 50 || _la === 51 || ((((_la - 175)) & ~0x1F) === 0 && ((1 << (_la - 175)) & 7) !== 0) || ((((_la - 259)) & ~0x1F) === 0 && ((1 << (_la - 259)) & 121) !== 0)) {
                    {
                    this.state = 1174;
                    this.caseValue();
                    this.state = 1179;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                    while (_la === 6) {
                        {
                        {
                        this.state = 1175;
                        this.match(PplParser.T__5);
                        this.state = 1176;
                        this.caseValue();
                        }
                        }
                        this.state = 1181;
                        this.errorHandler.sync(this);
                        _la = this.tokenStream.LA(1);
                    }
                    }
                }

                this.state = 1184;
                this.match(PplParser.T__8);
                }
                break;
            case PplParser.T__49:
            case PplParser.T__50:
            case PplParser.T__175:
                localContext = new CaseBareValueContext(localContext);
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 1185;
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
        this.enterRule(localContext, 164, PplParser.RULE_reservedWord);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1188;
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
        this.enterRule(localContext, 166, PplParser.RULE_keywordIdentifier);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1190;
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
        this.enterRule(localContext, 168, PplParser.RULE_rejectedSymbol);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1192;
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
        4,1,269,1195,2,0,7,0,2,1,7,1,2,2,7,2,2,3,7,3,2,4,7,4,2,5,7,5,2,6,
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
        78,2,79,7,79,2,80,7,80,2,81,7,81,2,82,7,82,2,83,7,83,2,84,7,84,1,
        0,1,0,1,0,1,0,3,0,175,8,0,1,0,3,0,178,8,0,1,0,3,0,181,8,0,1,0,1,
        0,1,0,1,0,5,0,187,8,0,10,0,12,0,190,9,0,1,0,1,0,1,1,1,1,1,1,1,1,
        1,1,1,2,1,2,1,2,1,2,5,2,203,8,2,10,2,12,2,206,9,2,1,3,1,3,1,3,5,
        3,211,8,3,10,3,12,3,214,9,3,1,3,1,3,1,4,1,4,5,4,220,8,4,10,4,12,
        4,223,9,4,1,4,1,4,5,4,227,8,4,10,4,12,4,230,9,4,1,4,1,4,5,4,234,
        8,4,10,4,12,4,237,9,4,1,4,1,4,1,4,1,4,1,4,5,4,244,8,4,10,4,12,4,
        247,9,4,1,4,1,4,5,4,251,8,4,10,4,12,4,254,9,4,1,4,1,4,1,4,1,4,1,
        4,1,4,1,4,1,4,5,4,264,8,4,10,4,12,4,267,9,4,1,4,1,4,1,4,1,4,5,4,
        273,8,4,10,4,12,4,276,9,4,1,4,1,4,5,4,280,8,4,10,4,12,4,283,9,4,
        3,4,285,8,4,1,5,1,5,1,5,1,5,3,5,291,8,5,1,6,1,6,1,6,1,6,3,6,297,
        8,6,1,6,1,6,3,6,301,8,6,1,7,1,7,1,8,1,8,1,8,1,8,1,8,1,8,3,8,311,
        8,8,1,9,1,9,1,9,1,9,1,9,1,9,3,9,319,8,9,1,10,1,10,1,11,1,11,1,12,
        1,12,1,13,1,13,1,14,1,14,1,14,1,14,1,14,1,15,1,15,1,15,1,15,1,15,
        3,15,339,8,15,1,15,1,15,1,15,1,15,1,15,1,15,1,15,1,15,1,15,1,15,
        1,15,1,15,5,15,353,8,15,10,15,12,15,356,9,15,1,16,1,16,1,16,1,16,
        1,16,1,16,5,16,364,8,16,10,16,12,16,367,9,16,1,17,1,17,1,17,1,17,
        1,17,1,17,1,17,3,17,376,8,17,1,18,1,18,1,18,1,18,1,18,1,18,1,18,
        1,19,1,19,3,19,387,8,19,1,20,1,20,1,20,3,20,392,8,20,1,21,1,21,1,
        22,1,22,1,23,1,23,1,23,3,23,401,8,23,1,24,1,24,1,25,1,25,3,25,407,
        8,25,1,26,1,26,1,26,5,26,412,8,26,10,26,12,26,415,9,26,1,26,1,26,
        1,27,1,27,1,28,1,28,1,29,1,29,1,30,1,30,1,30,3,30,428,8,30,1,30,
        1,30,1,31,1,31,3,31,434,8,31,1,32,1,32,1,32,1,32,5,32,440,8,32,10,
        32,12,32,443,9,32,1,33,1,33,1,33,1,34,1,34,1,34,1,34,1,34,1,34,5,
        34,454,8,34,10,34,12,34,457,9,34,1,34,1,34,1,34,1,34,1,34,1,34,5,
        34,465,8,34,10,34,12,34,468,9,34,3,34,470,8,34,1,34,3,34,473,8,34,
        1,35,1,35,1,35,1,35,1,36,1,36,1,36,1,36,1,36,1,36,1,36,5,36,486,
        8,36,10,36,12,36,489,9,36,1,37,1,37,1,37,1,37,1,37,1,37,1,37,1,37,
        1,37,1,38,1,38,1,38,1,38,1,38,5,38,505,8,38,10,38,12,38,508,9,38,
        1,39,1,39,1,39,1,39,1,39,1,39,1,39,1,39,1,39,1,39,1,39,1,39,3,39,
        522,8,39,1,40,1,40,1,40,1,40,5,40,528,8,40,10,40,12,40,531,9,40,
        1,41,1,41,1,41,1,41,1,41,1,41,1,41,1,41,1,41,1,41,1,41,1,41,3,41,
        545,8,41,1,41,1,41,1,41,1,41,1,41,1,41,1,41,1,41,1,41,1,41,3,41,
        557,8,41,1,42,1,42,1,42,1,42,3,42,563,8,42,1,42,1,42,5,42,567,8,
        42,10,42,12,42,570,9,42,1,43,1,43,1,43,1,43,1,43,1,43,1,43,3,43,
        579,8,43,1,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,
        1,44,5,44,593,8,44,10,44,12,44,596,9,44,1,44,1,44,1,44,1,44,1,44,
        1,44,1,44,1,44,1,44,1,44,1,44,5,44,609,8,44,10,44,12,44,612,9,44,
        1,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,3,44,623,8,44,1,44,
        1,44,1,44,1,44,1,44,1,44,3,44,631,8,44,1,44,1,44,1,44,1,44,1,44,
        1,44,1,44,5,44,640,8,44,10,44,12,44,643,9,44,3,44,645,8,44,1,44,
        1,44,1,44,1,44,1,44,1,44,1,44,5,44,654,8,44,10,44,12,44,657,9,44,
        1,44,3,44,660,8,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,3,44,669,8,
        44,3,44,671,8,44,1,45,1,45,1,45,1,45,1,46,1,46,1,46,1,46,1,47,1,
        47,1,48,1,48,1,48,1,48,1,48,1,48,1,48,1,48,1,48,5,48,692,8,48,10,
        48,12,48,695,9,48,3,48,697,8,48,3,48,699,8,48,1,49,1,49,1,49,1,49,
        1,49,3,49,706,8,49,1,50,1,50,1,50,1,50,5,50,712,8,50,10,50,12,50,
        715,9,50,1,51,1,51,1,52,1,52,1,52,1,52,1,52,1,53,1,53,1,53,1,53,
        1,53,1,53,1,53,4,53,731,8,53,11,53,12,53,732,1,54,1,54,1,55,1,55,
        1,55,1,56,1,56,1,56,1,56,1,56,1,56,4,56,746,8,56,11,56,12,56,747,
        1,57,1,57,1,57,1,57,1,57,1,57,3,57,756,8,57,1,58,1,58,1,58,1,58,
        4,58,762,8,58,11,58,12,58,763,1,59,1,59,1,59,1,59,1,59,1,59,5,59,
        772,8,59,10,59,12,59,775,9,59,3,59,777,8,59,1,59,1,59,1,59,1,59,
        1,59,1,59,1,59,1,59,1,59,1,59,1,59,1,59,1,59,1,59,1,59,1,59,1,59,
        1,59,1,59,5,59,798,8,59,10,59,12,59,801,9,59,1,59,1,59,1,59,1,59,
        1,59,1,59,3,59,809,8,59,1,59,1,59,1,59,1,59,3,59,815,8,59,3,59,817,
        8,59,1,60,1,60,1,60,1,60,1,60,1,60,1,60,1,60,1,60,1,60,1,60,1,60,
        1,60,3,60,832,8,60,1,60,1,60,1,60,3,60,837,8,60,1,60,1,60,3,60,841,
        8,60,1,61,1,61,1,61,1,61,1,61,1,61,1,61,1,61,3,61,851,8,61,1,62,
        1,62,1,62,1,62,1,62,1,62,1,62,3,62,860,8,62,1,63,1,63,1,63,1,63,
        1,63,1,63,1,63,5,63,869,8,63,10,63,12,63,872,9,63,3,63,874,8,63,
        1,64,1,64,1,64,1,64,1,64,5,64,881,8,64,10,64,12,64,884,9,64,1,64,
        1,64,5,64,888,8,64,10,64,12,64,891,9,64,1,64,1,64,1,65,1,65,1,65,
        5,65,898,8,65,10,65,12,65,901,9,65,1,65,1,65,1,65,5,65,906,8,65,
        10,65,12,65,909,9,65,1,65,1,65,1,66,1,66,1,66,1,66,1,66,5,66,918,
        8,66,10,66,12,66,921,9,66,1,66,1,66,5,66,925,8,66,10,66,12,66,928,
        9,66,1,66,1,66,1,66,1,66,1,66,1,66,1,66,5,66,937,8,66,10,66,12,66,
        940,9,66,1,66,1,66,5,66,944,8,66,10,66,12,66,947,9,66,1,66,1,66,
        1,66,1,66,1,66,5,66,954,8,66,10,66,12,66,957,9,66,1,66,1,66,5,66,
        961,8,66,10,66,12,66,964,9,66,1,66,1,66,1,66,1,66,1,66,1,66,5,66,
        972,8,66,10,66,12,66,975,9,66,1,66,1,66,3,66,979,8,66,1,67,1,67,
        1,67,1,67,1,67,5,67,986,8,67,10,67,12,67,989,9,67,1,67,1,67,5,67,
        993,8,67,10,67,12,67,996,9,67,1,67,1,67,1,68,1,68,1,68,1,68,1,68,
        1,68,1,68,1,69,1,69,1,69,1,69,1,69,1,69,1,69,3,69,1014,8,69,1,69,
        1,69,5,69,1018,8,69,10,69,12,69,1021,9,69,1,70,1,70,1,70,1,70,1,
        70,1,70,1,70,1,70,1,70,1,70,1,70,1,70,3,70,1035,8,70,1,70,1,70,1,
        70,1,70,1,70,1,70,3,70,1043,8,70,1,70,1,70,1,70,3,70,1048,8,70,1,
        71,1,71,1,71,1,71,5,71,1054,8,71,10,71,12,71,1057,9,71,1,72,1,72,
        1,72,1,72,1,72,1,72,1,72,1,72,1,72,3,72,1068,8,72,1,73,1,73,1,73,
        1,73,1,73,1,73,1,73,1,73,1,73,5,73,1079,8,73,10,73,12,73,1082,9,
        73,1,74,1,74,1,74,1,74,1,74,1,74,1,74,5,74,1091,8,74,10,74,12,74,
        1094,9,74,1,75,5,75,1097,8,75,10,75,12,75,1100,9,75,1,75,1,75,1,
        76,1,76,1,76,5,76,1107,8,76,10,76,12,76,1110,9,76,1,77,1,77,1,77,
        1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,3,77,
        1127,8,77,1,78,1,78,1,78,1,78,1,78,1,78,5,78,1135,8,78,10,78,12,
        78,1138,9,78,3,78,1140,8,78,1,79,1,79,1,79,1,79,1,79,5,79,1147,8,
        79,10,79,12,79,1150,9,79,3,79,1152,8,79,1,79,1,79,1,80,1,80,1,80,
        1,80,1,81,1,81,3,81,1162,8,81,1,81,3,81,1165,8,81,1,81,1,81,1,81,
        3,81,1170,8,81,1,81,1,81,1,81,1,81,1,81,1,81,5,81,1178,8,81,10,81,
        12,81,1181,9,81,3,81,1183,8,81,1,81,1,81,3,81,1187,8,81,1,82,1,82,
        1,83,1,83,1,84,1,84,1,84,0,2,30,32,85,0,2,4,6,8,10,12,14,16,18,20,
        22,24,26,28,30,32,34,36,38,40,42,44,46,48,50,52,54,56,58,60,62,64,
        66,68,70,72,74,76,78,80,82,84,86,88,90,92,94,96,98,100,102,104,106,
        108,110,112,114,116,118,120,122,124,126,128,130,132,134,136,138,
        140,142,144,146,148,150,152,154,156,158,160,162,164,166,168,0,27,
        1,0,19,22,2,0,27,27,30,30,2,0,28,28,31,31,1,0,32,39,1,0,40,47,1,
        0,50,51,1,0,259,261,1,0,74,75,1,0,96,98,2,0,92,92,104,104,3,0,83,
        83,85,85,108,108,2,0,104,104,110,111,1,0,110,111,3,0,106,106,108,
        108,116,118,1,0,122,126,2,0,70,70,136,136,2,0,57,57,262,262,2,0,
        83,83,85,85,1,0,43,44,1,0,264,265,2,0,109,109,112,112,3,0,6,6,8,
        9,15,15,2,0,176,176,259,259,2,0,50,51,176,176,17,0,4,4,18,18,23,
        25,29,29,32,47,50,51,58,58,60,60,74,75,84,84,93,93,103,103,110,110,
        146,146,153,154,174,176,178,210,7,0,10,14,16,17,72,72,76,76,89,89,
        139,139,211,251,2,0,177,177,252,258,1310,0,170,1,0,0,0,2,193,1,0,
        0,0,4,198,1,0,0,0,6,207,1,0,0,0,8,284,1,0,0,0,10,286,1,0,0,0,12,
        292,1,0,0,0,14,302,1,0,0,0,16,304,1,0,0,0,18,312,1,0,0,0,20,320,
        1,0,0,0,22,322,1,0,0,0,24,324,1,0,0,0,26,326,1,0,0,0,28,328,1,0,
        0,0,30,338,1,0,0,0,32,357,1,0,0,0,34,375,1,0,0,0,36,377,1,0,0,0,
        38,384,1,0,0,0,40,391,1,0,0,0,42,393,1,0,0,0,44,395,1,0,0,0,46,400,
        1,0,0,0,48,402,1,0,0,0,50,406,1,0,0,0,52,413,1,0,0,0,54,418,1,0,
        0,0,56,420,1,0,0,0,58,422,1,0,0,0,60,427,1,0,0,0,62,433,1,0,0,0,
        64,435,1,0,0,0,66,444,1,0,0,0,68,447,1,0,0,0,70,474,1,0,0,0,72,478,
        1,0,0,0,74,490,1,0,0,0,76,499,1,0,0,0,78,521,1,0,0,0,80,523,1,0,
        0,0,82,556,1,0,0,0,84,558,1,0,0,0,86,578,1,0,0,0,88,670,1,0,0,0,
        90,672,1,0,0,0,92,676,1,0,0,0,94,680,1,0,0,0,96,698,1,0,0,0,98,705,
        1,0,0,0,100,707,1,0,0,0,102,716,1,0,0,0,104,718,1,0,0,0,106,723,
        1,0,0,0,108,734,1,0,0,0,110,736,1,0,0,0,112,739,1,0,0,0,114,755,
        1,0,0,0,116,757,1,0,0,0,118,816,1,0,0,0,120,840,1,0,0,0,122,850,
        1,0,0,0,124,859,1,0,0,0,126,873,1,0,0,0,128,875,1,0,0,0,130,894,
        1,0,0,0,132,978,1,0,0,0,134,980,1,0,0,0,136,999,1,0,0,0,138,1006,
        1,0,0,0,140,1047,1,0,0,0,142,1049,1,0,0,0,144,1067,1,0,0,0,146,1069,
        1,0,0,0,148,1083,1,0,0,0,150,1098,1,0,0,0,152,1103,1,0,0,0,154,1126,
        1,0,0,0,156,1139,1,0,0,0,158,1141,1,0,0,0,160,1155,1,0,0,0,162,1186,
        1,0,0,0,164,1188,1,0,0,0,166,1190,1,0,0,0,168,1192,1,0,0,0,170,171,
        5,1,0,0,171,174,5,263,0,0,172,175,3,10,5,0,173,175,3,2,1,0,174,172,
        1,0,0,0,174,173,1,0,0,0,175,177,1,0,0,0,176,178,5,2,0,0,177,176,
        1,0,0,0,177,178,1,0,0,0,178,180,1,0,0,0,179,181,3,66,33,0,180,179,
        1,0,0,0,180,181,1,0,0,0,181,188,1,0,0,0,182,187,3,4,2,0,183,187,
        3,12,6,0,184,187,3,8,4,0,185,187,3,6,3,0,186,182,1,0,0,0,186,183,
        1,0,0,0,186,184,1,0,0,0,186,185,1,0,0,0,187,190,1,0,0,0,188,186,
        1,0,0,0,188,189,1,0,0,0,189,191,1,0,0,0,190,188,1,0,0,0,191,192,
        5,0,0,1,192,1,1,0,0,0,193,194,5,3,0,0,194,195,3,58,29,0,195,196,
        5,4,0,0,196,197,3,52,26,0,197,3,1,0,0,0,198,199,5,5,0,0,199,204,
        3,58,29,0,200,201,5,6,0,0,201,203,3,58,29,0,202,200,1,0,0,0,203,
        206,1,0,0,0,204,202,1,0,0,0,204,205,1,0,0,0,205,5,1,0,0,0,206,204,
        1,0,0,0,207,208,5,7,0,0,208,212,5,8,0,0,209,211,3,8,4,0,210,209,
        1,0,0,0,211,214,1,0,0,0,212,210,1,0,0,0,212,213,1,0,0,0,213,215,
        1,0,0,0,214,212,1,0,0,0,215,216,5,9,0,0,216,7,1,0,0,0,217,221,3,
        16,8,0,218,220,3,62,31,0,219,218,1,0,0,0,220,223,1,0,0,0,221,219,
        1,0,0,0,221,222,1,0,0,0,222,285,1,0,0,0,223,221,1,0,0,0,224,228,
        3,18,9,0,225,227,3,62,31,0,226,225,1,0,0,0,227,230,1,0,0,0,228,226,
        1,0,0,0,228,229,1,0,0,0,229,285,1,0,0,0,230,228,1,0,0,0,231,235,
        3,68,34,0,232,234,3,62,31,0,233,232,1,0,0,0,234,237,1,0,0,0,235,
        233,1,0,0,0,235,236,1,0,0,0,236,285,1,0,0,0,237,235,1,0,0,0,238,
        285,3,76,38,0,239,285,3,80,40,0,240,285,3,84,42,0,241,245,3,104,
        52,0,242,244,3,62,31,0,243,242,1,0,0,0,244,247,1,0,0,0,245,243,1,
        0,0,0,245,246,1,0,0,0,246,285,1,0,0,0,247,245,1,0,0,0,248,252,3,
        28,14,0,249,251,3,62,31,0,250,249,1,0,0,0,251,254,1,0,0,0,252,250,
        1,0,0,0,252,253,1,0,0,0,253,285,1,0,0,0,254,252,1,0,0,0,255,285,
        3,106,53,0,256,285,3,112,56,0,257,285,3,116,58,0,258,285,3,72,36,
        0,259,285,3,128,64,0,260,285,3,130,65,0,261,265,3,136,68,0,262,264,
        3,62,31,0,263,262,1,0,0,0,264,267,1,0,0,0,265,263,1,0,0,0,265,266,
        1,0,0,0,266,285,1,0,0,0,267,265,1,0,0,0,268,285,3,138,69,0,269,285,
        3,142,71,0,270,274,3,146,73,0,271,273,3,62,31,0,272,271,1,0,0,0,
        273,276,1,0,0,0,274,272,1,0,0,0,274,275,1,0,0,0,275,285,1,0,0,0,
        276,274,1,0,0,0,277,281,3,148,74,0,278,280,3,62,31,0,279,278,1,0,
        0,0,280,283,1,0,0,0,281,279,1,0,0,0,281,282,1,0,0,0,282,285,1,0,
        0,0,283,281,1,0,0,0,284,217,1,0,0,0,284,224,1,0,0,0,284,231,1,0,
        0,0,284,238,1,0,0,0,284,239,1,0,0,0,284,240,1,0,0,0,284,241,1,0,
        0,0,284,248,1,0,0,0,284,255,1,0,0,0,284,256,1,0,0,0,284,257,1,0,
        0,0,284,258,1,0,0,0,284,259,1,0,0,0,284,260,1,0,0,0,284,261,1,0,
        0,0,284,268,1,0,0,0,284,269,1,0,0,0,284,270,1,0,0,0,284,277,1,0,
        0,0,285,9,1,0,0,0,286,287,5,10,0,0,287,290,3,52,26,0,288,289,5,11,
        0,0,289,291,3,24,12,0,290,288,1,0,0,0,290,291,1,0,0,0,291,11,1,0,
        0,0,292,293,5,12,0,0,293,296,3,52,26,0,294,295,5,11,0,0,295,297,
        3,24,12,0,296,294,1,0,0,0,296,297,1,0,0,0,297,300,1,0,0,0,298,299,
        5,13,0,0,299,301,3,14,7,0,300,298,1,0,0,0,300,301,1,0,0,0,301,13,
        1,0,0,0,302,303,3,58,29,0,303,15,1,0,0,0,304,305,5,14,0,0,305,306,
        3,58,29,0,306,307,5,15,0,0,307,310,3,20,10,0,308,309,5,11,0,0,309,
        311,3,24,12,0,310,308,1,0,0,0,310,311,1,0,0,0,311,17,1,0,0,0,312,
        313,5,16,0,0,313,314,3,58,29,0,314,315,5,15,0,0,315,318,3,22,11,
        0,316,317,5,11,0,0,317,319,3,24,12,0,318,316,1,0,0,0,318,319,1,0,
        0,0,319,19,1,0,0,0,320,321,5,262,0,0,321,21,1,0,0,0,322,323,5,262,
        0,0,323,23,1,0,0,0,324,325,5,262,0,0,325,25,1,0,0,0,326,327,5,262,
        0,0,327,27,1,0,0,0,328,329,5,17,0,0,329,330,3,58,29,0,330,331,5,
        15,0,0,331,332,3,30,15,0,332,29,1,0,0,0,333,334,6,15,-1,0,334,339,
        3,32,16,0,335,336,5,18,0,0,336,339,3,30,15,6,337,339,3,110,55,0,
        338,333,1,0,0,0,338,335,1,0,0,0,338,337,1,0,0,0,339,354,1,0,0,0,
        340,341,10,5,0,0,341,342,7,0,0,0,342,353,3,30,15,6,343,344,10,4,
        0,0,344,345,5,23,0,0,345,353,3,30,15,5,346,347,10,3,0,0,347,348,
        5,24,0,0,348,353,3,30,15,4,349,350,10,2,0,0,350,351,5,25,0,0,351,
        353,3,30,15,3,352,340,1,0,0,0,352,343,1,0,0,0,352,346,1,0,0,0,352,
        349,1,0,0,0,353,356,1,0,0,0,354,352,1,0,0,0,354,355,1,0,0,0,355,
        31,1,0,0,0,356,354,1,0,0,0,357,358,6,16,-1,0,358,359,3,34,17,0,359,
        365,1,0,0,0,360,361,10,1,0,0,361,362,5,26,0,0,362,364,3,46,23,0,
        363,360,1,0,0,0,364,367,1,0,0,0,365,363,1,0,0,0,365,366,1,0,0,0,
        366,33,1,0,0,0,367,365,1,0,0,0,368,376,3,48,24,0,369,376,3,50,25,
        0,370,376,3,36,18,0,371,372,5,27,0,0,372,373,3,30,15,0,373,374,5,
        28,0,0,374,376,1,0,0,0,375,368,1,0,0,0,375,369,1,0,0,0,375,370,1,
        0,0,0,375,371,1,0,0,0,376,35,1,0,0,0,377,378,5,29,0,0,378,379,7,
        1,0,0,379,380,3,30,15,0,380,381,5,6,0,0,381,382,3,30,15,0,382,383,
        7,2,0,0,383,37,1,0,0,0,384,386,5,263,0,0,385,387,3,40,20,0,386,385,
        1,0,0,0,386,387,1,0,0,0,387,39,1,0,0,0,388,392,3,42,21,0,389,392,
        3,44,22,0,390,392,5,262,0,0,391,388,1,0,0,0,391,389,1,0,0,0,391,
        390,1,0,0,0,392,41,1,0,0,0,393,394,7,3,0,0,394,43,1,0,0,0,395,396,
        7,4,0,0,396,45,1,0,0,0,397,401,3,56,28,0,398,401,5,48,0,0,399,401,
        5,49,0,0,400,397,1,0,0,0,400,398,1,0,0,0,400,399,1,0,0,0,401,47,
        1,0,0,0,402,403,3,56,28,0,403,49,1,0,0,0,404,407,7,5,0,0,405,407,
        3,38,19,0,406,404,1,0,0,0,406,405,1,0,0,0,407,51,1,0,0,0,408,409,
        3,54,27,0,409,410,5,26,0,0,410,412,1,0,0,0,411,408,1,0,0,0,412,415,
        1,0,0,0,413,411,1,0,0,0,413,414,1,0,0,0,414,416,1,0,0,0,415,413,
        1,0,0,0,416,417,3,58,29,0,417,53,1,0,0,0,418,419,3,58,29,0,419,55,
        1,0,0,0,420,421,3,58,29,0,421,57,1,0,0,0,422,423,7,6,0,0,423,59,
        1,0,0,0,424,425,3,58,29,0,425,426,5,26,0,0,426,428,1,0,0,0,427,424,
        1,0,0,0,427,428,1,0,0,0,428,429,1,0,0,0,429,430,3,58,29,0,430,61,
        1,0,0,0,431,434,3,64,32,0,432,434,3,66,33,0,433,431,1,0,0,0,433,
        432,1,0,0,0,434,63,1,0,0,0,435,436,5,52,0,0,436,441,3,60,30,0,437,
        438,5,6,0,0,438,440,3,60,30,0,439,437,1,0,0,0,440,443,1,0,0,0,441,
        439,1,0,0,0,441,442,1,0,0,0,442,65,1,0,0,0,443,441,1,0,0,0,444,445,
        5,53,0,0,445,446,5,262,0,0,446,67,1,0,0,0,447,448,5,54,0,0,448,449,
        3,60,30,0,449,450,5,55,0,0,450,455,3,60,30,0,451,452,5,6,0,0,452,
        454,3,60,30,0,453,451,1,0,0,0,454,457,1,0,0,0,455,453,1,0,0,0,455,
        456,1,0,0,0,456,458,1,0,0,0,457,455,1,0,0,0,458,472,5,56,0,0,459,
        473,5,57,0,0,460,469,5,8,0,0,461,466,3,70,35,0,462,463,5,6,0,0,463,
        465,3,70,35,0,464,462,1,0,0,0,465,468,1,0,0,0,466,464,1,0,0,0,466,
        467,1,0,0,0,467,470,1,0,0,0,468,466,1,0,0,0,469,461,1,0,0,0,469,
        470,1,0,0,0,470,471,1,0,0,0,471,473,5,9,0,0,472,459,1,0,0,0,472,
        460,1,0,0,0,473,69,1,0,0,0,474,475,3,26,13,0,475,476,5,58,0,0,476,
        477,3,60,30,0,477,71,1,0,0,0,478,479,5,55,0,0,479,480,5,262,0,0,
        480,481,5,59,0,0,481,482,5,263,0,0,482,483,5,60,0,0,483,487,5,263,
        0,0,484,486,3,74,37,0,485,484,1,0,0,0,486,489,1,0,0,0,487,485,1,
        0,0,0,487,488,1,0,0,0,488,73,1,0,0,0,489,487,1,0,0,0,490,491,5,18,
        0,0,491,492,5,61,0,0,492,493,5,62,0,0,493,494,5,59,0,0,494,495,5,
        263,0,0,495,496,5,60,0,0,496,497,5,263,0,0,497,498,5,262,0,0,498,
        75,1,0,0,0,499,500,5,63,0,0,500,501,3,58,29,0,501,506,3,78,39,0,
        502,505,3,78,39,0,503,505,3,62,31,0,504,502,1,0,0,0,504,503,1,0,
        0,0,505,508,1,0,0,0,506,504,1,0,0,0,506,507,1,0,0,0,507,77,1,0,0,
        0,508,506,1,0,0,0,509,510,5,64,0,0,510,522,5,262,0,0,511,512,5,65,
        0,0,512,522,5,262,0,0,513,514,5,59,0,0,514,515,5,263,0,0,515,516,
        5,60,0,0,516,522,5,263,0,0,517,518,5,66,0,0,518,519,5,67,0,0,519,
        520,5,263,0,0,520,522,5,262,0,0,521,509,1,0,0,0,521,511,1,0,0,0,
        521,513,1,0,0,0,521,517,1,0,0,0,522,79,1,0,0,0,523,524,5,68,0,0,
        524,529,3,58,29,0,525,528,3,82,41,0,526,528,3,62,31,0,527,525,1,
        0,0,0,527,526,1,0,0,0,528,531,1,0,0,0,529,527,1,0,0,0,529,530,1,
        0,0,0,530,81,1,0,0,0,531,529,1,0,0,0,532,533,5,69,0,0,533,534,5,
        70,0,0,534,535,5,71,0,0,535,557,3,58,29,0,536,544,5,72,0,0,537,545,
        5,73,0,0,538,539,3,38,19,0,539,540,7,7,0,0,540,545,1,0,0,0,541,542,
        3,58,29,0,542,543,5,74,0,0,543,545,1,0,0,0,544,537,1,0,0,0,544,538,
        1,0,0,0,544,541,1,0,0,0,545,546,1,0,0,0,546,557,3,60,30,0,547,548,
        5,76,0,0,548,549,5,73,0,0,549,557,3,60,30,0,550,551,5,77,0,0,551,
        552,5,78,0,0,552,553,5,79,0,0,553,557,3,38,19,0,554,555,5,80,0,0,
        555,557,5,81,0,0,556,532,1,0,0,0,556,536,1,0,0,0,556,547,1,0,0,0,
        556,550,1,0,0,0,556,554,1,0,0,0,557,83,1,0,0,0,558,559,5,82,0,0,
        559,562,3,58,29,0,560,561,5,15,0,0,561,563,3,110,55,0,562,560,1,
        0,0,0,562,563,1,0,0,0,563,568,1,0,0,0,564,567,3,86,43,0,565,567,
        3,62,31,0,566,564,1,0,0,0,566,565,1,0,0,0,567,570,1,0,0,0,568,566,
        1,0,0,0,568,569,1,0,0,0,569,85,1,0,0,0,570,568,1,0,0,0,571,579,3,
        88,44,0,572,573,5,83,0,0,573,574,5,84,0,0,574,579,3,98,49,0,575,
        576,5,85,0,0,576,577,5,84,0,0,577,579,3,98,49,0,578,571,1,0,0,0,
        578,572,1,0,0,0,578,575,1,0,0,0,579,87,1,0,0,0,580,581,5,86,0,0,
        581,582,5,262,0,0,582,583,5,11,0,0,583,671,3,24,12,0,584,585,5,87,
        0,0,585,586,5,262,0,0,586,587,5,11,0,0,587,671,3,24,12,0,588,589,
        5,88,0,0,589,594,5,262,0,0,590,591,5,6,0,0,591,593,5,262,0,0,592,
        590,1,0,0,0,593,596,1,0,0,0,594,592,1,0,0,0,594,595,1,0,0,0,595,
        671,1,0,0,0,596,594,1,0,0,0,597,598,5,89,0,0,598,599,5,23,0,0,599,
        671,3,60,30,0,600,601,5,90,0,0,601,602,5,262,0,0,602,603,5,11,0,
        0,603,671,3,24,12,0,604,605,5,91,0,0,605,610,3,96,48,0,606,607,5,
        6,0,0,607,609,3,96,48,0,608,606,1,0,0,0,609,612,1,0,0,0,610,608,
        1,0,0,0,610,611,1,0,0,0,611,671,1,0,0,0,612,610,1,0,0,0,613,614,
        5,92,0,0,614,615,5,93,0,0,615,671,3,38,19,0,616,617,5,94,0,0,617,
        618,5,58,0,0,618,619,3,38,19,0,619,620,5,75,0,0,620,622,3,60,30,
        0,621,623,3,90,45,0,622,621,1,0,0,0,622,623,1,0,0,0,623,671,1,0,
        0,0,624,625,5,18,0,0,625,626,5,93,0,0,626,627,3,38,19,0,627,628,
        5,75,0,0,628,630,3,60,30,0,629,631,3,90,45,0,630,629,1,0,0,0,630,
        631,1,0,0,0,631,671,1,0,0,0,632,633,5,95,0,0,633,644,7,8,0,0,634,
        635,5,99,0,0,635,636,5,84,0,0,636,641,3,92,46,0,637,638,5,6,0,0,
        638,640,3,92,46,0,639,637,1,0,0,0,640,643,1,0,0,0,641,639,1,0,0,
        0,641,642,1,0,0,0,642,645,1,0,0,0,643,641,1,0,0,0,644,634,1,0,0,
        0,644,645,1,0,0,0,645,671,1,0,0,0,646,647,5,100,0,0,647,648,5,101,
        0,0,648,649,5,262,0,0,649,650,5,102,0,0,650,655,5,262,0,0,651,652,
        5,6,0,0,652,654,5,262,0,0,653,651,1,0,0,0,654,657,1,0,0,0,655,653,
        1,0,0,0,655,656,1,0,0,0,656,659,1,0,0,0,657,655,1,0,0,0,658,660,
        3,100,50,0,659,658,1,0,0,0,659,660,1,0,0,0,660,671,1,0,0,0,661,662,
        5,103,0,0,662,663,7,9,0,0,663,668,3,60,30,0,664,665,5,105,0,0,665,
        666,3,38,19,0,666,667,5,75,0,0,667,669,1,0,0,0,668,664,1,0,0,0,668,
        669,1,0,0,0,669,671,1,0,0,0,670,580,1,0,0,0,670,584,1,0,0,0,670,
        588,1,0,0,0,670,597,1,0,0,0,670,600,1,0,0,0,670,604,1,0,0,0,670,
        613,1,0,0,0,670,616,1,0,0,0,670,624,1,0,0,0,670,632,1,0,0,0,670,
        646,1,0,0,0,670,661,1,0,0,0,671,89,1,0,0,0,672,673,5,94,0,0,673,
        674,5,84,0,0,674,675,5,106,0,0,675,91,1,0,0,0,676,677,3,94,47,0,
        677,678,5,107,0,0,678,679,3,94,47,0,679,93,1,0,0,0,680,681,7,10,
        0,0,681,95,1,0,0,0,682,683,5,109,0,0,683,699,7,11,0,0,684,685,5,
        112,0,0,685,699,7,12,0,0,686,696,5,113,0,0,687,697,5,57,0,0,688,
        693,5,262,0,0,689,690,5,6,0,0,690,692,5,262,0,0,691,689,1,0,0,0,
        692,695,1,0,0,0,693,691,1,0,0,0,693,694,1,0,0,0,694,697,1,0,0,0,
        695,693,1,0,0,0,696,687,1,0,0,0,696,688,1,0,0,0,697,699,1,0,0,0,
        698,682,1,0,0,0,698,684,1,0,0,0,698,686,1,0,0,0,699,97,1,0,0,0,700,
        701,3,58,29,0,701,702,5,114,0,0,702,703,5,262,0,0,703,706,1,0,0,
        0,704,706,3,110,55,0,705,700,1,0,0,0,705,704,1,0,0,0,706,99,1,0,
        0,0,707,708,5,115,0,0,708,713,3,102,51,0,709,710,5,6,0,0,710,712,
        3,102,51,0,711,709,1,0,0,0,712,715,1,0,0,0,713,711,1,0,0,0,713,714,
        1,0,0,0,714,101,1,0,0,0,715,713,1,0,0,0,716,717,7,13,0,0,717,103,
        1,0,0,0,718,719,5,119,0,0,719,720,3,58,29,0,720,721,5,15,0,0,721,
        722,3,30,15,0,722,105,1,0,0,0,723,724,5,120,0,0,724,725,3,58,29,
        0,725,726,5,15,0,0,726,730,3,108,54,0,727,728,5,121,0,0,728,731,
        5,262,0,0,729,731,3,62,31,0,730,727,1,0,0,0,730,729,1,0,0,0,731,
        732,1,0,0,0,732,730,1,0,0,0,732,733,1,0,0,0,733,107,1,0,0,0,734,
        735,7,14,0,0,735,109,1,0,0,0,736,737,5,120,0,0,737,738,3,60,30,0,
        738,111,1,0,0,0,739,740,5,127,0,0,740,741,3,58,29,0,741,742,5,15,
        0,0,742,745,3,30,15,0,743,746,3,114,57,0,744,746,3,62,31,0,745,743,
        1,0,0,0,745,744,1,0,0,0,746,747,1,0,0,0,747,745,1,0,0,0,747,748,
        1,0,0,0,748,113,1,0,0,0,749,750,5,128,0,0,750,756,5,262,0,0,751,
        752,5,129,0,0,752,756,5,262,0,0,753,754,5,130,0,0,754,756,3,110,
        55,0,755,749,1,0,0,0,755,751,1,0,0,0,755,753,1,0,0,0,756,115,1,0,
        0,0,757,758,5,131,0,0,758,761,3,58,29,0,759,762,3,118,59,0,760,762,
        3,62,31,0,761,759,1,0,0,0,761,760,1,0,0,0,762,763,1,0,0,0,763,761,
        1,0,0,0,763,764,1,0,0,0,764,117,1,0,0,0,765,776,5,132,0,0,766,767,
        5,133,0,0,767,777,5,262,0,0,768,769,5,134,0,0,769,773,5,262,0,0,
        770,772,3,120,60,0,771,770,1,0,0,0,772,775,1,0,0,0,773,771,1,0,0,
        0,773,774,1,0,0,0,774,777,1,0,0,0,775,773,1,0,0,0,776,766,1,0,0,
        0,776,768,1,0,0,0,777,817,1,0,0,0,778,779,5,135,0,0,779,817,7,15,
        0,0,780,781,5,137,0,0,781,817,7,16,0,0,782,783,5,138,0,0,783,784,
        5,84,0,0,784,817,3,30,15,0,785,786,5,138,0,0,786,787,5,139,0,0,787,
        817,5,140,0,0,788,789,5,141,0,0,789,817,3,126,63,0,790,791,5,142,
        0,0,791,792,5,84,0,0,792,817,3,126,63,0,793,794,5,143,0,0,794,799,
        3,60,30,0,795,796,5,6,0,0,796,798,3,60,30,0,797,795,1,0,0,0,798,
        801,1,0,0,0,799,797,1,0,0,0,799,800,1,0,0,0,800,817,1,0,0,0,801,
        799,1,0,0,0,802,808,5,144,0,0,803,804,5,262,0,0,804,805,5,11,0,0,
        805,809,3,24,12,0,806,809,3,110,55,0,807,809,5,57,0,0,808,803,1,
        0,0,0,808,806,1,0,0,0,808,807,1,0,0,0,809,817,1,0,0,0,810,811,5,
        145,0,0,811,814,5,101,0,0,812,813,5,146,0,0,813,815,5,147,0,0,814,
        812,1,0,0,0,814,815,1,0,0,0,815,817,1,0,0,0,816,765,1,0,0,0,816,
        778,1,0,0,0,816,780,1,0,0,0,816,782,1,0,0,0,816,785,1,0,0,0,816,
        788,1,0,0,0,816,790,1,0,0,0,816,793,1,0,0,0,816,802,1,0,0,0,816,
        810,1,0,0,0,817,119,1,0,0,0,818,819,5,148,0,0,819,820,5,23,0,0,820,
        841,3,60,30,0,821,822,5,149,0,0,822,841,3,122,61,0,823,824,5,150,
        0,0,824,841,5,262,0,0,825,831,5,151,0,0,826,832,5,152,0,0,827,828,
        3,124,62,0,828,829,5,153,0,0,829,830,3,38,19,0,830,832,1,0,0,0,831,
        826,1,0,0,0,831,827,1,0,0,0,832,841,1,0,0,0,833,836,5,154,0,0,834,
        837,5,57,0,0,835,837,3,122,61,0,836,834,1,0,0,0,836,835,1,0,0,0,
        837,841,1,0,0,0,838,839,5,155,0,0,839,841,5,262,0,0,840,818,1,0,
        0,0,840,821,1,0,0,0,840,823,1,0,0,0,840,825,1,0,0,0,840,833,1,0,
        0,0,840,838,1,0,0,0,841,121,1,0,0,0,842,851,3,38,19,0,843,844,5,
        29,0,0,844,845,5,30,0,0,845,846,3,38,19,0,846,847,5,6,0,0,847,848,
        3,38,19,0,848,849,5,31,0,0,849,851,1,0,0,0,850,842,1,0,0,0,850,843,
        1,0,0,0,851,123,1,0,0,0,852,860,5,263,0,0,853,854,5,29,0,0,854,855,
        5,30,0,0,855,856,5,263,0,0,856,857,5,6,0,0,857,858,5,263,0,0,858,
        860,5,31,0,0,859,852,1,0,0,0,859,853,1,0,0,0,860,125,1,0,0,0,861,
        874,5,57,0,0,862,863,5,120,0,0,863,864,5,156,0,0,864,874,3,60,30,
        0,865,870,3,30,15,0,866,867,5,6,0,0,867,869,3,30,15,0,868,866,1,
        0,0,0,869,872,1,0,0,0,870,868,1,0,0,0,870,871,1,0,0,0,871,874,1,
        0,0,0,872,870,1,0,0,0,873,861,1,0,0,0,873,862,1,0,0,0,873,865,1,
        0,0,0,874,127,1,0,0,0,875,876,5,157,0,0,876,877,3,58,29,0,877,878,
        5,84,0,0,878,882,3,30,15,0,879,881,3,62,31,0,880,879,1,0,0,0,881,
        884,1,0,0,0,882,880,1,0,0,0,882,883,1,0,0,0,883,885,1,0,0,0,884,
        882,1,0,0,0,885,889,5,8,0,0,886,888,3,132,66,0,887,886,1,0,0,0,888,
        891,1,0,0,0,889,887,1,0,0,0,889,890,1,0,0,0,890,892,1,0,0,0,891,
        889,1,0,0,0,892,893,5,9,0,0,893,129,1,0,0,0,894,895,5,158,0,0,895,
        899,3,58,29,0,896,898,3,62,31,0,897,896,1,0,0,0,898,901,1,0,0,0,
        899,897,1,0,0,0,899,900,1,0,0,0,900,902,1,0,0,0,901,899,1,0,0,0,
        902,907,5,8,0,0,903,906,3,128,64,0,904,906,3,130,65,0,905,903,1,
        0,0,0,905,904,1,0,0,0,906,909,1,0,0,0,907,905,1,0,0,0,907,908,1,
        0,0,0,908,910,1,0,0,0,909,907,1,0,0,0,910,911,5,9,0,0,911,131,1,
        0,0,0,912,913,5,159,0,0,913,914,3,58,29,0,914,915,5,84,0,0,915,919,
        3,30,15,0,916,918,3,62,31,0,917,916,1,0,0,0,918,921,1,0,0,0,919,
        917,1,0,0,0,919,920,1,0,0,0,920,922,1,0,0,0,921,919,1,0,0,0,922,
        926,5,8,0,0,923,925,3,132,66,0,924,923,1,0,0,0,925,928,1,0,0,0,926,
        924,1,0,0,0,926,927,1,0,0,0,927,929,1,0,0,0,928,926,1,0,0,0,929,
        930,5,9,0,0,930,979,1,0,0,0,931,932,5,160,0,0,932,933,3,58,29,0,
        933,934,5,69,0,0,934,938,5,4,0,0,935,937,3,62,31,0,936,935,1,0,0,
        0,937,940,1,0,0,0,938,936,1,0,0,0,938,939,1,0,0,0,939,941,1,0,0,
        0,940,938,1,0,0,0,941,945,5,8,0,0,942,944,3,134,67,0,943,942,1,0,
        0,0,944,947,1,0,0,0,945,943,1,0,0,0,945,946,1,0,0,0,946,948,1,0,
        0,0,947,945,1,0,0,0,948,949,5,9,0,0,949,979,1,0,0,0,950,951,5,158,
        0,0,951,955,3,58,29,0,952,954,3,62,31,0,953,952,1,0,0,0,954,957,
        1,0,0,0,955,953,1,0,0,0,955,956,1,0,0,0,956,958,1,0,0,0,957,955,
        1,0,0,0,958,962,5,8,0,0,959,961,3,132,66,0,960,959,1,0,0,0,961,964,
        1,0,0,0,962,960,1,0,0,0,962,963,1,0,0,0,963,965,1,0,0,0,964,962,
        1,0,0,0,965,966,5,9,0,0,966,979,1,0,0,0,967,968,5,161,0,0,968,969,
        5,84,0,0,969,973,3,30,15,0,970,972,3,62,31,0,971,970,1,0,0,0,972,
        975,1,0,0,0,973,971,1,0,0,0,973,974,1,0,0,0,974,979,1,0,0,0,975,
        973,1,0,0,0,976,977,5,162,0,0,977,979,3,60,30,0,978,912,1,0,0,0,
        978,931,1,0,0,0,978,950,1,0,0,0,978,967,1,0,0,0,978,976,1,0,0,0,
        979,133,1,0,0,0,980,981,5,163,0,0,981,982,3,58,29,0,982,983,5,84,
        0,0,983,987,3,30,15,0,984,986,3,62,31,0,985,984,1,0,0,0,986,989,
        1,0,0,0,987,985,1,0,0,0,987,988,1,0,0,0,988,990,1,0,0,0,989,987,
        1,0,0,0,990,994,5,8,0,0,991,993,3,132,66,0,992,991,1,0,0,0,993,996,
        1,0,0,0,994,992,1,0,0,0,994,995,1,0,0,0,995,997,1,0,0,0,996,994,
        1,0,0,0,997,998,5,9,0,0,998,135,1,0,0,0,999,1000,5,164,0,0,1000,
        1001,3,58,29,0,1001,1002,5,15,0,0,1002,1003,3,60,30,0,1003,1004,
        7,7,0,0,1004,1005,3,60,30,0,1005,137,1,0,0,0,1006,1007,5,165,0,0,
        1007,1013,3,58,29,0,1008,1009,5,15,0,0,1009,1010,3,60,30,0,1010,
        1011,5,78,0,0,1011,1012,3,60,30,0,1012,1014,1,0,0,0,1013,1008,1,
        0,0,0,1013,1014,1,0,0,0,1014,1019,1,0,0,0,1015,1018,3,140,70,0,1016,
        1018,3,62,31,0,1017,1015,1,0,0,0,1017,1016,1,0,0,0,1018,1021,1,0,
        0,0,1019,1017,1,0,0,0,1019,1020,1,0,0,0,1020,139,1,0,0,0,1021,1019,
        1,0,0,0,1022,1048,3,88,44,0,1023,1024,5,166,0,0,1024,1025,3,40,20,
        0,1025,1026,5,159,0,0,1026,1027,3,38,19,0,1027,1048,1,0,0,0,1028,
        1029,5,48,0,0,1029,1048,3,58,29,0,1030,1031,5,167,0,0,1031,1034,
        5,168,0,0,1032,1033,5,169,0,0,1033,1035,3,60,30,0,1034,1032,1,0,
        0,0,1034,1035,1,0,0,0,1035,1048,1,0,0,0,1036,1037,5,170,0,0,1037,
        1038,3,38,19,0,1038,1039,5,73,0,0,1039,1042,3,58,29,0,1040,1041,
        5,169,0,0,1041,1043,3,60,30,0,1042,1040,1,0,0,0,1042,1043,1,0,0,
        0,1043,1048,1,0,0,0,1044,1045,7,17,0,0,1045,1046,5,84,0,0,1046,1048,
        3,98,49,0,1047,1022,1,0,0,0,1047,1023,1,0,0,0,1047,1028,1,0,0,0,
        1047,1030,1,0,0,0,1047,1036,1,0,0,0,1047,1044,1,0,0,0,1048,141,1,
        0,0,0,1049,1050,5,171,0,0,1050,1055,3,58,29,0,1051,1054,3,144,72,
        0,1052,1054,3,62,31,0,1053,1051,1,0,0,0,1053,1052,1,0,0,0,1054,1057,
        1,0,0,0,1055,1053,1,0,0,0,1055,1056,1,0,0,0,1056,143,1,0,0,0,1057,
        1055,1,0,0,0,1058,1068,3,88,44,0,1059,1060,5,172,0,0,1060,1061,5,
        139,0,0,1061,1068,3,58,29,0,1062,1063,5,49,0,0,1063,1068,7,18,0,
        0,1064,1065,7,17,0,0,1065,1066,5,84,0,0,1066,1068,3,98,49,0,1067,
        1058,1,0,0,0,1067,1059,1,0,0,0,1067,1062,1,0,0,0,1067,1064,1,0,0,
        0,1068,145,1,0,0,0,1069,1070,5,173,0,0,1070,1071,3,58,29,0,1071,
        1072,5,15,0,0,1072,1073,3,60,30,0,1073,1074,5,51,0,0,1074,1075,5,
        84,0,0,1075,1080,3,102,51,0,1076,1077,5,6,0,0,1077,1079,3,102,51,
        0,1078,1076,1,0,0,0,1079,1082,1,0,0,0,1080,1078,1,0,0,0,1080,1081,
        1,0,0,0,1081,147,1,0,0,0,1082,1080,1,0,0,0,1083,1084,5,99,0,0,1084,
        1085,5,69,0,0,1085,1086,3,58,29,0,1086,1087,5,15,0,0,1087,1092,3,
        60,30,0,1088,1089,5,6,0,0,1089,1091,3,60,30,0,1090,1088,1,0,0,0,
        1091,1094,1,0,0,0,1092,1090,1,0,0,0,1092,1093,1,0,0,0,1093,149,1,
        0,0,0,1094,1092,1,0,0,0,1095,1097,3,152,76,0,1096,1095,1,0,0,0,1097,
        1100,1,0,0,0,1098,1096,1,0,0,0,1098,1099,1,0,0,0,1099,1101,1,0,0,
        0,1100,1098,1,0,0,0,1101,1102,5,0,0,1,1102,151,1,0,0,0,1103,1104,
        5,174,0,0,1104,1108,3,58,29,0,1105,1107,3,154,77,0,1106,1105,1,0,
        0,0,1107,1110,1,0,0,0,1108,1106,1,0,0,0,1108,1109,1,0,0,0,1109,153,
        1,0,0,0,1110,1108,1,0,0,0,1111,1112,5,259,0,0,1112,1113,3,52,26,
        0,1113,1114,5,11,0,0,1114,1115,3,24,12,0,1115,1127,1,0,0,0,1116,
        1117,5,259,0,0,1117,1127,5,262,0,0,1118,1119,5,259,0,0,1119,1127,
        7,19,0,0,1120,1121,7,20,0,0,1121,1127,3,156,78,0,1122,1123,5,259,
        0,0,1123,1127,3,158,79,0,1124,1125,5,259,0,0,1125,1127,5,57,0,0,
        1126,1111,1,0,0,0,1126,1116,1,0,0,0,1126,1118,1,0,0,0,1126,1120,
        1,0,0,0,1126,1122,1,0,0,0,1126,1124,1,0,0,0,1127,155,1,0,0,0,1128,
        1140,5,262,0,0,1129,1130,5,259,0,0,1130,1131,5,259,0,0,1131,1136,
        5,259,0,0,1132,1133,5,6,0,0,1133,1135,5,259,0,0,1134,1132,1,0,0,
        0,1135,1138,1,0,0,0,1136,1134,1,0,0,0,1136,1137,1,0,0,0,1137,1140,
        1,0,0,0,1138,1136,1,0,0,0,1139,1128,1,0,0,0,1139,1129,1,0,0,0,1140,
        157,1,0,0,0,1141,1142,5,175,0,0,1142,1151,5,8,0,0,1143,1148,3,160,
        80,0,1144,1145,5,6,0,0,1145,1147,3,160,80,0,1146,1144,1,0,0,0,1147,
        1150,1,0,0,0,1148,1146,1,0,0,0,1148,1149,1,0,0,0,1149,1152,1,0,0,
        0,1150,1148,1,0,0,0,1151,1143,1,0,0,0,1151,1152,1,0,0,0,1152,1153,
        1,0,0,0,1153,1154,5,9,0,0,1154,159,1,0,0,0,1155,1156,8,21,0,0,1156,
        1157,5,15,0,0,1157,1158,3,162,81,0,1158,161,1,0,0,0,1159,1161,5,
        259,0,0,1160,1162,7,22,0,0,1161,1160,1,0,0,0,1161,1162,1,0,0,0,1162,
        1164,1,0,0,0,1163,1165,5,262,0,0,1164,1163,1,0,0,0,1164,1165,1,0,
        0,0,1165,1187,1,0,0,0,1166,1187,5,262,0,0,1167,1187,7,19,0,0,1168,
        1170,5,177,0,0,1169,1168,1,0,0,0,1169,1170,1,0,0,0,1170,1171,1,0,
        0,0,1171,1187,3,38,19,0,1172,1187,3,158,79,0,1173,1182,5,8,0,0,1174,
        1179,3,162,81,0,1175,1176,5,6,0,0,1176,1178,3,162,81,0,1177,1175,
        1,0,0,0,1178,1181,1,0,0,0,1179,1177,1,0,0,0,1179,1180,1,0,0,0,1180,
        1183,1,0,0,0,1181,1179,1,0,0,0,1182,1174,1,0,0,0,1182,1183,1,0,0,
        0,1183,1184,1,0,0,0,1184,1187,5,9,0,0,1185,1187,7,23,0,0,1186,1159,
        1,0,0,0,1186,1166,1,0,0,0,1186,1167,1,0,0,0,1186,1169,1,0,0,0,1186,
        1172,1,0,0,0,1186,1173,1,0,0,0,1186,1185,1,0,0,0,1187,163,1,0,0,
        0,1188,1189,7,24,0,0,1189,165,1,0,0,0,1190,1191,7,25,0,0,1191,167,
        1,0,0,0,1192,1193,7,26,0,0,1193,169,1,0,0,0,124,174,177,180,186,
        188,204,212,221,228,235,245,252,265,274,281,284,290,296,300,310,
        318,338,352,354,365,375,386,391,400,406,413,427,433,441,455,466,
        469,472,487,504,506,521,527,529,544,556,562,566,568,578,594,610,
        622,630,641,644,655,659,668,670,693,696,698,705,713,730,732,745,
        747,755,761,763,773,776,799,808,814,816,831,836,840,850,859,870,
        873,882,889,899,905,907,919,926,938,945,955,962,973,978,987,994,
        1013,1017,1019,1034,1042,1047,1053,1055,1067,1080,1092,1098,1108,
        1126,1136,1139,1148,1151,1161,1164,1169,1179,1182,1186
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
