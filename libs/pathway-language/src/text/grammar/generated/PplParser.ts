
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
    public static readonly IDENTIFIER = 252;
    public static readonly DELIMITEDIDENTIFIER = 253;
    public static readonly QUOTEDIDENTIFIER = 254;
    public static readonly STRING = 255;
    public static readonly NUMBER = 256;
    public static readonly DATE = 257;
    public static readonly DATETIME = 258;
    public static readonly TIME = 259;
    public static readonly WS = 260;
    public static readonly COMMENT = 261;
    public static readonly LINE_COMMENT = 262;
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
    public static readonly RULE_conditionList = 60;
    public static readonly RULE_rootDeclaration = 61;
    public static readonly RULE_rootGroup = 62;
    public static readonly RULE_nodeItem = 63;
    public static readonly RULE_optionDeclaration = 64;
    public static readonly RULE_sequenceDeclaration = 65;
    public static readonly RULE_readingDeclaration = 66;
    public static readonly RULE_readingClause = 67;
    public static readonly RULE_eventDeclaration = 68;
    public static readonly RULE_eventClause = 69;
    public static readonly RULE_knownDeclaration = 70;
    public static readonly RULE_onlyOneDeclaration = 71;
    public static readonly RULE_caseFile = 72;
    public static readonly RULE_caseDefinition = 73;
    public static readonly RULE_caseStatement = 74;
    public static readonly RULE_caseBinding = 75;
    public static readonly RULE_caseTuple = 76;
    public static readonly RULE_caseField = 77;
    public static readonly RULE_caseValue = 78;
    public static readonly RULE_reservedWord = 79;
    public static readonly RULE_keywordIdentifier = 80;
    public static readonly RULE_rejectedSymbol = 81;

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
        "'action'", "'education'", "'direction'", "'against'", "'strength'", 
        "'indicated'", "'by'", "'routes'", "'requires'", "'excluded'", "'overrides'", 
        "'safety'", "'review'", "'with'", "'patient'", "'list'", "'root'", 
        "'group'", "'step'", "'choice'", "'stop'", "'recommend'", "'option'", 
        "'sequence'", "'reading'", "'unit'", "'advances'", "'daily'", "'while'", 
        "'reaches'", "'event'", "'dated'", "'known'", "'case'", "'Tuple'", 
        "'null'", "'-'", "'aggregate'", "'all'", "'as'", "'between'", "'cast'", 
        "'Code'", "'collapse'", "'Concept'", "'convert'", "'difference'", 
        "'distinct'", "'duration'", "'else'", "'exists'", "'expand'", "'flatten'", 
        "'if'", "'included in'", "'is'", "'let'", "'List'", "'maximum'", 
        "'minimum'", "'occurs'", "'on or'", "'or on'", "'per'", "'point'", 
        "'properly'", "'return'", "'singleton'", "'sort'", "'such that'", 
        "'then'", "'without'", "'asc'", "'ascending'", "'code'", "'codesystems'", 
        "'contains'", "'context'", "'date'", "'default'", "'desc'", "'descending'", 
        "'display'", "'div'", "'end'", "'except'", "'fluent'", "'function'", 
        "'implies'", "'includes'", "'intersect'", "'meets'", "'mod'", "'or after'", 
        "'or before'", "'or less'", "'or more'", "'overlaps'", "'parameter'", 
        "'predecessor'", "'private'", "'public'", "'start'", "'starting'", 
        "'successor'", "'time'", "'timezone'", "'timezoneoffset'", "'union'", 
        "'using'", "'where'", "'width'", "'xor'", "'!='", "'~'", "'!~'", 
        "'+'", "'*'", "'/'", "'^'"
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
        null, null, null, null, null, null, null, null, null, null, "IDENTIFIER", 
        "DELIMITEDIDENTIFIER", "QUOTEDIDENTIFIER", "STRING", "NUMBER", "DATE", 
        "DATETIME", "TIME", "WS", "COMMENT", "LINE_COMMENT"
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
        "recommendationDeclaration", "recommendationClause", "conditionList", 
        "rootDeclaration", "rootGroup", "nodeItem", "optionDeclaration", 
        "sequenceDeclaration", "readingDeclaration", "readingClause", "eventDeclaration", 
        "eventClause", "knownDeclaration", "onlyOneDeclaration", "caseFile", 
        "caseDefinition", "caseStatement", "caseBinding", "caseTuple", "caseField", 
        "caseValue", "reservedWord", "keywordIdentifier", "rejectedSymbol",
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
            this.state = 164;
            this.match(PplParser.T__0);
            this.state = 165;
            this.match(PplParser.NUMBER);
            this.state = 168;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__9:
                {
                this.state = 166;
                this.libraryDefinition();
                }
                break;
            case PplParser.T__2:
                {
                this.state = 167;
                this.partDefinition();
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
            this.state = 171;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 2) {
                {
                this.state = 170;
                this.match(PplParser.T__1);
                }
            }

            this.state = 174;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 53) {
                {
                this.state = 173;
                this.rationaleClause();
                }
            }

            this.state = 182;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 217248) !== 0) || ((((_la - 54)) & ~0x1F) === 0 && ((1 << (_la - 54)) & 268452355) !== 0) || ((((_la - 99)) & ~0x1F) === 0 && ((1 << (_la - 99)) & 271581185) !== 0) || ((((_la - 131)) & ~0x1F) === 0 && ((1 << (_la - 131)) & 2198208513) !== 0) || _la === 164) {
                {
                this.state = 180;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__4:
                    {
                    this.state = 176;
                    this.partsDeclaration();
                    }
                    break;
                case PplParser.T__11:
                    {
                    this.state = 177;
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
                case PplParser.T__147:
                case PplParser.T__148:
                case PplParser.T__154:
                case PplParser.T__155:
                case PplParser.T__161:
                case PplParser.T__163:
                    {
                    this.state = 178;
                    this.statement();
                    }
                    break;
                case PplParser.T__6:
                    {
                    this.state = 179;
                    this.definitionsSection();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 184;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 185;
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
            this.state = 187;
            this.match(PplParser.T__2);
            this.state = 188;
            this.identifier();
            this.state = 189;
            this.match(PplParser.T__3);
            this.state = 190;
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
            this.state = 192;
            this.match(PplParser.T__4);
            this.state = 193;
            this.identifier();
            this.state = 198;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 6) {
                {
                {
                this.state = 194;
                this.match(PplParser.T__5);
                this.state = 195;
                this.identifier();
                }
                }
                this.state = 200;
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
            this.state = 201;
            this.match(PplParser.T__6);
            this.state = 202;
            this.match(PplParser.T__7);
            this.state = 206;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 212992) !== 0) || ((((_la - 54)) & ~0x1F) === 0 && ((1 << (_la - 54)) & 268452355) !== 0) || ((((_la - 99)) & ~0x1F) === 0 && ((1 << (_la - 99)) & 271581185) !== 0) || ((((_la - 131)) & ~0x1F) === 0 && ((1 << (_la - 131)) & 2198208513) !== 0) || _la === 164) {
                {
                {
                this.state = 203;
                this.statement();
                }
                }
                this.state = 208;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 209;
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
            this.state = 278;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__13:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 211;
                this.codesystemDefinition();
                this.state = 215;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 212;
                    this.annotation();
                    }
                    }
                    this.state = 217;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__15:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 218;
                this.valuesetDefinition();
                this.state = 222;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 219;
                    this.annotation();
                    }
                    }
                    this.state = 224;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__53:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 225;
                this.expansionDeclaration();
                this.state = 229;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 226;
                    this.annotation();
                    }
                    }
                    this.state = 231;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__62:
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 232;
                this.citationDeclaration();
                }
                break;
            case PplParser.T__67:
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 233;
                this.periodDeclaration();
                }
                break;
            case PplParser.T__81:
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 234;
                this.evidenceDeclaration();
                }
                break;
            case PplParser.T__118:
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 235;
                this.applicabilityDeclaration();
                this.state = 239;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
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
            case PplParser.T__16:
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 242;
                this.expressionDefinition();
                this.state = 246;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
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
            case PplParser.T__119:
                this.enterOuterAlt(localContext, 9);
                {
                this.state = 249;
                this.undecidedDeclaration();
                }
                break;
            case PplParser.T__126:
                this.enterOuterAlt(localContext, 10);
                {
                this.state = 250;
                this.findingDeclaration();
                }
                break;
            case PplParser.T__130:
                this.enterOuterAlt(localContext, 11);
                {
                this.state = 251;
                this.recommendationDeclaration();
                }
                break;
            case PplParser.T__54:
                this.enterOuterAlt(localContext, 12);
                {
                this.state = 252;
                this.coversDeclaration();
                }
                break;
            case PplParser.T__147:
                this.enterOuterAlt(localContext, 13);
                {
                this.state = 253;
                this.rootDeclaration();
                }
                break;
            case PplParser.T__148:
                this.enterOuterAlt(localContext, 14);
                {
                this.state = 254;
                this.rootGroup();
                }
                break;
            case PplParser.T__154:
                this.enterOuterAlt(localContext, 15);
                {
                this.state = 255;
                this.sequenceDeclaration();
                this.state = 259;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 256;
                    this.annotation();
                    }
                    }
                    this.state = 261;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__155:
                this.enterOuterAlt(localContext, 16);
                {
                this.state = 262;
                this.readingDeclaration();
                }
                break;
            case PplParser.T__161:
                this.enterOuterAlt(localContext, 17);
                {
                this.state = 263;
                this.eventDeclaration();
                }
                break;
            case PplParser.T__163:
                this.enterOuterAlt(localContext, 18);
                {
                this.state = 264;
                this.knownDeclaration();
                this.state = 268;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 265;
                    this.annotation();
                    }
                    }
                    this.state = 270;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__98:
                this.enterOuterAlt(localContext, 19);
                {
                this.state = 271;
                this.onlyOneDeclaration();
                this.state = 275;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 272;
                    this.annotation();
                    }
                    }
                    this.state = 277;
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
            this.state = 280;
            this.match(PplParser.T__9);
            this.state = 281;
            this.qualifiedIdentifier();
            this.state = 284;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 11) {
                {
                this.state = 282;
                this.match(PplParser.T__10);
                this.state = 283;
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
            this.state = 286;
            this.match(PplParser.T__11);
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

            this.state = 294;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 13) {
                {
                this.state = 292;
                this.match(PplParser.T__12);
                this.state = 293;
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
            this.state = 296;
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
            this.state = 298;
            this.match(PplParser.T__13);
            this.state = 299;
            this.identifier();
            this.state = 300;
            this.match(PplParser.T__14);
            this.state = 301;
            this.codesystemId();
            this.state = 304;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 11) {
                {
                this.state = 302;
                this.match(PplParser.T__10);
                this.state = 303;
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
            this.state = 306;
            this.match(PplParser.T__15);
            this.state = 307;
            this.identifier();
            this.state = 308;
            this.match(PplParser.T__14);
            this.state = 309;
            this.valuesetId();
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
    public codesystemId(): CodesystemIdContext {
        let localContext = new CodesystemIdContext(this.context, this.state);
        this.enterRule(localContext, 20, PplParser.RULE_codesystemId);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 314;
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
            this.state = 316;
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
            this.state = 318;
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
    public expressionDefinition(): ExpressionDefinitionContext {
        let localContext = new ExpressionDefinitionContext(this.context, this.state);
        this.enterRule(localContext, 28, PplParser.RULE_expressionDefinition);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 322;
            this.match(PplParser.T__16);
            this.state = 323;
            this.identifier();
            this.state = 324;
            this.match(PplParser.T__14);
            this.state = 325;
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
            this.state = 332;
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

                this.state = 328;
                this.expressionTerm(0);
                }
                break;
            case PplParser.T__17:
                {
                localContext = new NotExpressionContext(localContext);
                this.context = localContext;
                previousContext = localContext;
                this.state = 329;
                this.match(PplParser.T__17);
                this.state = 330;
                this.expression(6);
                }
                break;
            case PplParser.T__119:
                {
                localContext = new UndecidedExpressionContext(localContext);
                this.context = localContext;
                previousContext = localContext;
                this.state = 331;
                this.undecidedReference();
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
            this.context!.stop = this.tokenStream.LT(-1);
            this.state = 348;
            this.errorHandler.sync(this);
            alternative = this.interpreter.adaptivePredict(this.tokenStream, 23, this.context);
            while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                if (alternative === 1) {
                    if (this.parseListeners != null) {
                        this.triggerExitRuleEvent();
                    }
                    previousContext = localContext;
                    {
                    this.state = 346;
                    this.errorHandler.sync(this);
                    switch (this.interpreter.adaptivePredict(this.tokenStream, 22, this.context) ) {
                    case 1:
                        {
                        localContext = new InequalityExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 334;
                        if (!(this.precpred(this.context, 5))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 5)");
                        }
                        this.state = 335;
                        _la = this.tokenStream.LA(1);
                        if(!((((_la) & ~0x1F) === 0 && ((1 << _la) & 7864320) !== 0))) {
                        this.errorHandler.recoverInline(this);
                        }
                        else {
                            this.errorHandler.reportMatch(this);
                            this.consume();
                        }
                        this.state = 336;
                        this.expression(6);
                        }
                        break;
                    case 2:
                        {
                        localContext = new MembershipExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 337;
                        if (!(this.precpred(this.context, 4))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 4)");
                        }
                        this.state = 338;
                        this.match(PplParser.T__22);
                        this.state = 339;
                        this.expression(5);
                        }
                        break;
                    case 3:
                        {
                        localContext = new AndExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 340;
                        if (!(this.precpred(this.context, 3))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 3)");
                        }
                        this.state = 341;
                        this.match(PplParser.T__23);
                        this.state = 342;
                        this.expression(4);
                        }
                        break;
                    case 4:
                        {
                        localContext = new OrExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 343;
                        if (!(this.precpred(this.context, 2))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 2)");
                        }
                        this.state = 344;
                        this.match(PplParser.T__24);
                        this.state = 345;
                        this.expression(3);
                        }
                        break;
                    }
                    }
                }
                this.state = 350;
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

            this.state = 352;
            this.term();
            }
            this.context!.stop = this.tokenStream.LT(-1);
            this.state = 359;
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
                    this.state = 354;
                    if (!(this.precpred(this.context, 1))) {
                        throw this.createFailedPredicateException("this.precpred(this.context, 1)");
                    }
                    this.state = 355;
                    this.match(PplParser.T__25);
                    this.state = 356;
                    this.qualifiedInvocation();
                    }
                    }
                }
                this.state = 361;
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
            this.state = 369;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
                localContext = new InvocationTermContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 362;
                this.invocation();
                }
                break;
            case PplParser.T__49:
            case PplParser.T__50:
            case PplParser.NUMBER:
                localContext = new LiteralTermContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 363;
                this.literal();
                }
                break;
            case PplParser.T__28:
                localContext = new IntervalSelectorTermContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 364;
                this.intervalSelector();
                }
                break;
            case PplParser.T__26:
                localContext = new ParenthesizedTermContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 365;
                this.match(PplParser.T__26);
                this.state = 366;
                this.expression(0);
                this.state = 367;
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
            this.state = 371;
            this.match(PplParser.T__28);
            this.state = 372;
            _la = this.tokenStream.LA(1);
            if(!(_la === 27 || _la === 30)) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            this.state = 373;
            this.expression(0);
            this.state = 374;
            this.match(PplParser.T__5);
            this.state = 375;
            this.expression(0);
            this.state = 376;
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
            this.state = 378;
            this.match(PplParser.NUMBER);
            this.state = 380;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 26, this.context) ) {
            case 1:
                {
                this.state = 379;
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
            this.state = 385;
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
                this.state = 382;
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
                this.state = 383;
                this.pluralDateTimePrecision();
                }
                break;
            case PplParser.STRING:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 384;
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
            this.state = 387;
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
            this.state = 389;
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
            this.state = 394;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
                {
                this.state = 391;
                this.referentialIdentifier();
                }
                break;
            case PplParser.T__47:
                {
                this.state = 392;
                this.match(PplParser.T__47);
                }
                break;
            case PplParser.T__48:
                {
                this.state = 393;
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
            this.state = 396;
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
            this.state = 400;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__49:
            case PplParser.T__50:
                localContext = new BooleanLiteralContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 398;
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
                this.state = 399;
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
            this.state = 407;
            this.errorHandler.sync(this);
            alternative = this.interpreter.adaptivePredict(this.tokenStream, 30, this.context);
            while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                if (alternative === 1) {
                    {
                    {
                    this.state = 402;
                    this.qualifier();
                    this.state = 403;
                    this.match(PplParser.T__25);
                    }
                    }
                }
                this.state = 409;
                this.errorHandler.sync(this);
                alternative = this.interpreter.adaptivePredict(this.tokenStream, 30, this.context);
            }
            this.state = 410;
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
            this.state = 412;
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
            this.state = 414;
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
            this.state = 416;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 252)) & ~0x1F) === 0 && ((1 << (_la - 252)) & 7) !== 0))) {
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
            this.state = 421;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 31, this.context) ) {
            case 1:
                {
                this.state = 418;
                this.identifier();
                this.state = 419;
                this.match(PplParser.T__25);
                }
                break;
            }
            this.state = 423;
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
            this.state = 427;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__51:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 425;
                this.citesClause();
                }
                break;
            case PplParser.T__52:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 426;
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
            this.state = 429;
            this.match(PplParser.T__51);
            this.state = 430;
            this.reference();
            this.state = 435;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 6) {
                {
                {
                this.state = 431;
                this.match(PplParser.T__5);
                this.state = 432;
                this.reference();
                }
                }
                this.state = 437;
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
            this.state = 438;
            this.match(PplParser.T__52);
            this.state = 439;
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
            this.state = 441;
            this.match(PplParser.T__53);
            this.state = 442;
            this.reference();
            this.state = 443;
            this.match(PplParser.T__54);
            this.state = 444;
            this.reference();
            this.state = 449;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 6) {
                {
                {
                this.state = 445;
                this.match(PplParser.T__5);
                this.state = 446;
                this.reference();
                }
                }
                this.state = 451;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 452;
            this.match(PplParser.T__55);
            this.state = 466;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__56:
                {
                this.state = 453;
                this.match(PplParser.T__56);
                }
                break;
            case PplParser.T__7:
                {
                this.state = 454;
                this.match(PplParser.T__7);
                this.state = 463;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 255) {
                    {
                    this.state = 455;
                    this.expansionCode();
                    this.state = 460;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                    while (_la === 6) {
                        {
                        {
                        this.state = 456;
                        this.match(PplParser.T__5);
                        this.state = 457;
                        this.expansionCode();
                        }
                        }
                        this.state = 462;
                        this.errorHandler.sync(this);
                        _la = this.tokenStream.LA(1);
                    }
                    }
                }

                this.state = 465;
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
            this.state = 468;
            this.codeId();
            this.state = 469;
            this.match(PplParser.T__57);
            this.state = 470;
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
            this.state = 472;
            this.match(PplParser.T__54);
            this.state = 473;
            this.match(PplParser.STRING);
            this.state = 474;
            this.match(PplParser.T__58);
            this.state = 475;
            this.match(PplParser.NUMBER);
            this.state = 476;
            this.match(PplParser.T__59);
            this.state = 477;
            this.match(PplParser.NUMBER);
            this.state = 481;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 18) {
                {
                {
                this.state = 478;
                this.notARule();
                }
                }
                this.state = 483;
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
            this.state = 484;
            this.match(PplParser.T__17);
            this.state = 485;
            this.match(PplParser.T__60);
            this.state = 486;
            this.match(PplParser.T__61);
            this.state = 487;
            this.match(PplParser.T__58);
            this.state = 488;
            this.match(PplParser.NUMBER);
            this.state = 489;
            this.match(PplParser.T__59);
            this.state = 490;
            this.match(PplParser.NUMBER);
            this.state = 491;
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
            this.state = 493;
            this.match(PplParser.T__62);
            this.state = 494;
            this.identifier();
            this.state = 495;
            this.citationClause();
            this.state = 500;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 52)) & ~0x1F) === 0 && ((1 << (_la - 52)) & 28803) !== 0)) {
                {
                this.state = 498;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__58:
                case PplParser.T__63:
                case PplParser.T__64:
                case PplParser.T__65:
                    {
                    this.state = 496;
                    this.citationClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 497;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 502;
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
            this.state = 515;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__63:
                localContext = new CitationFileContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 503;
                this.match(PplParser.T__63);
                this.state = 504;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__64:
                localContext = new CitationSha256Context(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 505;
                this.match(PplParser.T__64);
                this.state = 506;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__58:
                localContext = new CitationLinesContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 507;
                this.match(PplParser.T__58);
                this.state = 508;
                this.match(PplParser.NUMBER);
                this.state = 509;
                this.match(PplParser.T__59);
                this.state = 510;
                this.match(PplParser.NUMBER);
                }
                break;
            case PplParser.T__65:
                localContext = new CitationQuoteContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 511;
                this.match(PplParser.T__65);
                this.state = 512;
                this.match(PplParser.T__66);
                this.state = 513;
                this.match(PplParser.NUMBER);
                this.state = 514;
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
            this.state = 517;
            this.match(PplParser.T__67);
            this.state = 518;
            this.identifier();
            this.state = 523;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 52)) & ~0x1F) === 0 && ((1 << (_la - 52)) & 319946755) !== 0)) {
                {
                this.state = 521;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__68:
                case PplParser.T__71:
                case PplParser.T__75:
                case PplParser.T__76:
                case PplParser.T__79:
                    {
                    this.state = 519;
                    this.periodClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 520;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 525;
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
            this.state = 550;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__68:
                localContext = new PeriodOneForEachContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 526;
                this.match(PplParser.T__68);
                this.state = 527;
                this.match(PplParser.T__69);
                this.state = 528;
                this.match(PplParser.T__70);
                this.state = 529;
                this.identifier();
                }
                break;
            case PplParser.T__71:
                localContext = new PeriodStartsContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 530;
                this.match(PplParser.T__71);
                this.state = 538;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__72:
                    {
                    this.state = 531;
                    this.match(PplParser.T__72);
                    }
                    break;
                case PplParser.NUMBER:
                    {
                    this.state = 532;
                    this.quantity();
                    this.state = 533;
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
                    this.state = 535;
                    this.identifier();
                    this.state = 536;
                    this.match(PplParser.T__73);
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                this.state = 540;
                this.reference();
                }
                break;
            case PplParser.T__75:
                localContext = new PeriodEndsContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 541;
                this.match(PplParser.T__75);
                this.state = 542;
                this.match(PplParser.T__72);
                this.state = 543;
                this.reference();
                }
                break;
            case PplParser.T__76:
                localContext = new PeriodLastsContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 544;
                this.match(PplParser.T__76);
                this.state = 545;
                this.match(PplParser.T__77);
                this.state = 546;
                this.match(PplParser.T__78);
                this.state = 547;
                this.quantity();
                }
                break;
            case PplParser.T__79:
                localContext = new PeriodCheckVisitsContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 548;
                this.match(PplParser.T__79);
                this.state = 549;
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
            this.state = 552;
            this.match(PplParser.T__81);
            this.state = 553;
            this.identifier();
            this.state = 556;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 15) {
                {
                this.state = 554;
                this.match(PplParser.T__14);
                this.state = 555;
                this.undecidedReference();
                }
            }

            this.state = 562;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 18 || ((((_la - 52)) & ~0x1F) === 0 && ((1 << (_la - 52)) & 2147483651) !== 0) || ((((_la - 85)) & ~0x1F) === 0 && ((1 << (_la - 85)) & 296703) !== 0)) {
                {
                this.state = 560;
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
                    this.state = 558;
                    this.evidenceClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 559;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 564;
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
            this.state = 572;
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
                this.state = 565;
                this.selectionClause();
                }
                break;
            case PplParser.T__82:
                localContext = new EvidenceEstablishedContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 566;
                this.match(PplParser.T__82);
                this.state = 567;
                this.match(PplParser.T__83);
                this.state = 568;
                this.criterion();
                }
                break;
            case PplParser.T__84:
                localContext = new EvidenceRefutedContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 569;
                this.match(PplParser.T__84);
                this.state = 570;
                this.match(PplParser.T__83);
                this.state = 571;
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
            this.state = 664;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__85:
                localContext = new SelectPolicyContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 574;
                this.match(PplParser.T__85);
                this.state = 575;
                this.match(PplParser.STRING);
                this.state = 576;
                this.match(PplParser.T__10);
                this.state = 577;
                this.versionSpecifier();
                }
                break;
            case PplParser.T__86:
                localContext = new SelectRecordsContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 578;
                this.match(PplParser.T__86);
                this.state = 579;
                this.match(PplParser.STRING);
                this.state = 580;
                this.match(PplParser.T__10);
                this.state = 581;
                this.versionSpecifier();
                }
                break;
            case PplParser.T__87:
                localContext = new SelectSourcesContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 582;
                this.match(PplParser.T__87);
                this.state = 583;
                this.match(PplParser.STRING);
                this.state = 588;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 584;
                    this.match(PplParser.T__5);
                    this.state = 585;
                    this.match(PplParser.STRING);
                    }
                    }
                    this.state = 590;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__88:
                localContext = new SelectConceptContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 591;
                this.match(PplParser.T__88);
                this.state = 592;
                this.match(PplParser.T__22);
                this.state = 593;
                this.reference();
                }
                break;
            case PplParser.T__89:
                localContext = new SelectCorrectionsContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 594;
                this.match(PplParser.T__89);
                this.state = 595;
                this.match(PplParser.STRING);
                this.state = 596;
                this.match(PplParser.T__10);
                this.state = 597;
                this.versionSpecifier();
                }
                break;
            case PplParser.T__90:
                localContext = new SelectAdmitContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 598;
                this.match(PplParser.T__90);
                this.state = 599;
                this.admitRule();
                this.state = 604;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 600;
                    this.match(PplParser.T__5);
                    this.state = 601;
                    this.admitRule();
                    }
                    }
                    this.state = 606;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__91:
                localContext = new SelectCurrentContext(localContext);
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 607;
                this.match(PplParser.T__91);
                this.state = 608;
                this.match(PplParser.T__92);
                this.state = 609;
                this.quantity();
                }
                break;
            case PplParser.T__93:
                localContext = new SelectCountsFromContext(localContext);
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 610;
                this.match(PplParser.T__93);
                this.state = 611;
                this.match(PplParser.T__57);
                this.state = 612;
                this.quantity();
                this.state = 613;
                this.match(PplParser.T__74);
                this.state = 614;
                this.reference();
                this.state = 616;
                this.errorHandler.sync(this);
                switch (this.interpreter.adaptivePredict(this.tokenStream, 52, this.context) ) {
                case 1:
                    {
                    this.state = 615;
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
                this.state = 618;
                this.match(PplParser.T__17);
                this.state = 619;
                this.match(PplParser.T__92);
                this.state = 620;
                this.quantity();
                this.state = 621;
                this.match(PplParser.T__74);
                this.state = 622;
                this.reference();
                this.state = 624;
                this.errorHandler.sync(this);
                switch (this.interpreter.adaptivePredict(this.tokenStream, 53, this.context) ) {
                case 1:
                    {
                    this.state = 623;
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
                this.state = 626;
                this.match(PplParser.T__94);
                this.state = 627;
                _la = this.tokenStream.LA(1);
                if(!(((((_la - 96)) & ~0x1F) === 0 && ((1 << (_la - 96)) & 7) !== 0))) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 638;
                this.errorHandler.sync(this);
                switch (this.interpreter.adaptivePredict(this.tokenStream, 55, this.context) ) {
                case 1:
                    {
                    this.state = 628;
                    this.match(PplParser.T__98);
                    this.state = 629;
                    this.match(PplParser.T__83);
                    this.state = 630;
                    this.usePair();
                    this.state = 635;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                    while (_la === 6) {
                        {
                        {
                        this.state = 631;
                        this.match(PplParser.T__5);
                        this.state = 632;
                        this.usePair();
                        }
                        }
                        this.state = 637;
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
                this.state = 640;
                this.match(PplParser.T__99);
                this.state = 641;
                this.match(PplParser.T__100);
                this.state = 642;
                this.match(PplParser.STRING);
                this.state = 643;
                this.match(PplParser.T__101);
                this.state = 644;
                this.match(PplParser.STRING);
                this.state = 649;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 645;
                    this.match(PplParser.T__5);
                    this.state = 646;
                    this.match(PplParser.STRING);
                    }
                    }
                    this.state = 651;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 653;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 115) {
                    {
                    this.state = 652;
                    this.settlesClause();
                    }
                }

                }
                break;
            case PplParser.T__102:
                localContext = new SelectDuringContext(localContext);
                this.enterOuterAlt(localContext, 12);
                {
                this.state = 655;
                this.match(PplParser.T__102);
                this.state = 656;
                _la = this.tokenStream.LA(1);
                if(!(_la === 92 || _la === 104)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 657;
                this.reference();
                this.state = 662;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 105) {
                    {
                    this.state = 658;
                    this.match(PplParser.T__104);
                    this.state = 659;
                    this.quantity();
                    this.state = 660;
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
            this.state = 666;
            this.match(PplParser.T__93);
            this.state = 667;
            this.match(PplParser.T__83);
            this.state = 668;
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
            this.state = 670;
            this.useClass();
            this.state = 671;
            this.match(PplParser.T__106);
            this.state = 672;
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
            this.state = 674;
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
            this.state = 692;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__108:
                localContext = new AdmitEpisodeContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 676;
                this.match(PplParser.T__108);
                this.state = 677;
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
                this.state = 678;
                this.match(PplParser.T__111);
                this.state = 679;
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
                this.state = 680;
                this.match(PplParser.T__112);
                this.state = 690;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__56:
                    {
                    this.state = 681;
                    this.match(PplParser.T__56);
                    }
                    break;
                case PplParser.STRING:
                    {
                    this.state = 682;
                    this.match(PplParser.STRING);
                    this.state = 687;
                    this.errorHandler.sync(this);
                    alternative = this.interpreter.adaptivePredict(this.tokenStream, 60, this.context);
                    while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                        if (alternative === 1) {
                            {
                            {
                            this.state = 683;
                            this.match(PplParser.T__5);
                            this.state = 684;
                            this.match(PplParser.STRING);
                            }
                            }
                        }
                        this.state = 689;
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
            this.state = 699;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 694;
                this.identifier();
                this.state = 695;
                this.match(PplParser.T__113);
                this.state = 696;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__119:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 698;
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
            this.state = 701;
            this.match(PplParser.T__114);
            this.state = 702;
            this.settledCause();
            this.state = 707;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 6) {
                {
                {
                this.state = 703;
                this.match(PplParser.T__5);
                this.state = 704;
                this.settledCause();
                }
                }
                this.state = 709;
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
            this.state = 710;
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
            this.state = 712;
            this.match(PplParser.T__118);
            this.state = 713;
            this.identifier();
            this.state = 714;
            this.match(PplParser.T__14);
            this.state = 715;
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
            this.state = 717;
            this.match(PplParser.T__119);
            this.state = 718;
            this.identifier();
            this.state = 719;
            this.match(PplParser.T__14);
            this.state = 720;
            this.undecidedType();
            this.state = 724;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                this.state = 724;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__120:
                    {
                    this.state = 721;
                    this.match(PplParser.T__120);
                    this.state = 722;
                    this.match(PplParser.STRING);
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 723;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 726;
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
            this.state = 728;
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
            this.state = 730;
            this.match(PplParser.T__119);
            this.state = 731;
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
            this.state = 733;
            this.match(PplParser.T__126);
            this.state = 734;
            this.identifier();
            this.state = 735;
            this.match(PplParser.T__14);
            this.state = 736;
            this.expression(0);
            this.state = 739;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                this.state = 739;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__127:
                case PplParser.T__128:
                case PplParser.T__129:
                    {
                    this.state = 737;
                    this.findingClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 738;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 741;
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
            this.state = 749;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__127:
                localContext = new FindingLabelContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 743;
                this.match(PplParser.T__127);
                this.state = 744;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__128:
                localContext = new FindingHeadingContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 745;
                this.match(PplParser.T__128);
                this.state = 746;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__129:
                localContext = new FindingUrgencyContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 747;
                this.match(PplParser.T__129);
                this.state = 748;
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
            this.state = 751;
            this.match(PplParser.T__130);
            this.state = 752;
            this.identifier();
            this.state = 755;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                this.state = 755;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__131:
                case PplParser.T__133:
                case PplParser.T__135:
                case PplParser.T__136:
                case PplParser.T__139:
                case PplParser.T__140:
                case PplParser.T__141:
                case PplParser.T__142:
                case PplParser.T__143:
                    {
                    this.state = 753;
                    this.recommendationClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 754;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 757;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            } while (_la === 52 || _la === 53 || ((((_la - 132)) & ~0x1F) === 0 && ((1 << (_la - 132)) & 7989) !== 0));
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
            this.state = 800;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 75, this.context) ) {
            case 1:
                localContext = new RecommendationActionContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 759;
                this.match(PplParser.T__131);
                this.state = 760;
                this.match(PplParser.T__132);
                this.state = 761;
                this.match(PplParser.STRING);
                }
                break;
            case 2:
                localContext = new RecommendationDirectionContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 762;
                this.match(PplParser.T__133);
                this.state = 763;
                _la = this.tokenStream.LA(1);
                if(!(_la === 70 || _la === 135)) {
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
                this.state = 764;
                this.match(PplParser.T__135);
                this.state = 765;
                _la = this.tokenStream.LA(1);
                if(!(_la === 57 || _la === 255)) {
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
                this.state = 766;
                this.match(PplParser.T__136);
                this.state = 767;
                this.match(PplParser.T__83);
                this.state = 768;
                this.expression(0);
                }
                break;
            case 5:
                localContext = new RecommendationByRoutesContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 769;
                this.match(PplParser.T__136);
                this.state = 770;
                this.match(PplParser.T__137);
                this.state = 771;
                this.match(PplParser.T__138);
                }
                break;
            case 6:
                localContext = new RecommendationRequiresContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 772;
                this.match(PplParser.T__139);
                this.state = 773;
                this.conditionList();
                }
                break;
            case 7:
                localContext = new RecommendationExcludedContext(localContext);
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 774;
                this.match(PplParser.T__140);
                this.state = 775;
                this.match(PplParser.T__83);
                this.state = 776;
                this.conditionList();
                }
                break;
            case 8:
                localContext = new RecommendationOverridesContext(localContext);
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 777;
                this.match(PplParser.T__141);
                this.state = 778;
                this.reference();
                this.state = 783;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 779;
                    this.match(PplParser.T__5);
                    this.state = 780;
                    this.reference();
                    }
                    }
                    this.state = 785;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case 9:
                localContext = new RecommendationSafetyContext(localContext);
                this.enterOuterAlt(localContext, 9);
                {
                this.state = 786;
                this.match(PplParser.T__142);
                this.state = 792;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.STRING:
                    {
                    this.state = 787;
                    this.match(PplParser.STRING);
                    this.state = 788;
                    this.match(PplParser.T__10);
                    this.state = 789;
                    this.versionSpecifier();
                    }
                    break;
                case PplParser.T__119:
                    {
                    this.state = 790;
                    this.undecidedReference();
                    }
                    break;
                case PplParser.T__56:
                    {
                    this.state = 791;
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
                this.state = 794;
                this.match(PplParser.T__143);
                this.state = 795;
                this.match(PplParser.T__100);
                this.state = 798;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 145) {
                    {
                    this.state = 796;
                    this.match(PplParser.T__144);
                    this.state = 797;
                    this.match(PplParser.T__145);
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
        this.enterRule(localContext, 120, PplParser.RULE_conditionList);
        let _la: number;
        try {
            this.state = 814;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 77, this.context) ) {
            case 1:
                localContext = new NoConditionsContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 802;
                this.match(PplParser.T__56);
                }
                break;
            case 2:
                localContext = new UndecidedConditionsContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 803;
                this.match(PplParser.T__119);
                this.state = 804;
                this.match(PplParser.T__146);
                this.state = 805;
                this.reference();
                }
                break;
            case 3:
                localContext = new SomeConditionsContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 806;
                this.expression(0);
                this.state = 811;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 807;
                    this.match(PplParser.T__5);
                    this.state = 808;
                    this.expression(0);
                    }
                    }
                    this.state = 813;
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
        this.enterRule(localContext, 122, PplParser.RULE_rootDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 816;
            this.match(PplParser.T__147);
            this.state = 817;
            this.identifier();
            this.state = 818;
            this.match(PplParser.T__83);
            this.state = 819;
            this.expression(0);
            this.state = 823;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 52 || _la === 53) {
                {
                {
                this.state = 820;
                this.annotation();
                }
                }
                this.state = 825;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 826;
            this.match(PplParser.T__7);
            this.state = 830;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 149)) & ~0x1F) === 0 && ((1 << (_la - 149)) & 31) !== 0)) {
                {
                {
                this.state = 827;
                this.nodeItem();
                }
                }
                this.state = 832;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 833;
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
        this.enterRule(localContext, 124, PplParser.RULE_rootGroup);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 835;
            this.match(PplParser.T__148);
            this.state = 836;
            this.identifier();
            this.state = 840;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 52 || _la === 53) {
                {
                {
                this.state = 837;
                this.annotation();
                }
                }
                this.state = 842;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 843;
            this.match(PplParser.T__7);
            this.state = 848;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 148 || _la === 149) {
                {
                this.state = 846;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__147:
                    {
                    this.state = 844;
                    this.rootDeclaration();
                    }
                    break;
                case PplParser.T__148:
                    {
                    this.state = 845;
                    this.rootGroup();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 850;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 851;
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
        this.enterRule(localContext, 126, PplParser.RULE_nodeItem);
        let _la: number;
        try {
            this.state = 919;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__149:
                localContext = new StepItemContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 853;
                this.match(PplParser.T__149);
                this.state = 854;
                this.identifier();
                this.state = 855;
                this.match(PplParser.T__83);
                this.state = 856;
                this.expression(0);
                this.state = 860;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 857;
                    this.annotation();
                    }
                    }
                    this.state = 862;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 863;
                this.match(PplParser.T__7);
                this.state = 867;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (((((_la - 149)) & ~0x1F) === 0 && ((1 << (_la - 149)) & 31) !== 0)) {
                    {
                    {
                    this.state = 864;
                    this.nodeItem();
                    }
                    }
                    this.state = 869;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 870;
                this.match(PplParser.T__8);
                }
                break;
            case PplParser.T__150:
                localContext = new ChoiceItemContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 872;
                this.match(PplParser.T__150);
                this.state = 873;
                this.identifier();
                this.state = 874;
                this.match(PplParser.T__68);
                this.state = 875;
                this.match(PplParser.T__3);
                this.state = 879;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 876;
                    this.annotation();
                    }
                    }
                    this.state = 881;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 882;
                this.match(PplParser.T__7);
                this.state = 886;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 154) {
                    {
                    {
                    this.state = 883;
                    this.optionDeclaration();
                    }
                    }
                    this.state = 888;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 889;
                this.match(PplParser.T__8);
                }
                break;
            case PplParser.T__148:
                localContext = new GroupItemContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 891;
                this.match(PplParser.T__148);
                this.state = 892;
                this.identifier();
                this.state = 896;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 893;
                    this.annotation();
                    }
                    }
                    this.state = 898;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 899;
                this.match(PplParser.T__7);
                this.state = 903;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (((((_la - 149)) & ~0x1F) === 0 && ((1 << (_la - 149)) & 31) !== 0)) {
                    {
                    {
                    this.state = 900;
                    this.nodeItem();
                    }
                    }
                    this.state = 905;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 906;
                this.match(PplParser.T__8);
                }
                break;
            case PplParser.T__151:
                localContext = new StopItemContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 908;
                this.match(PplParser.T__151);
                this.state = 909;
                this.match(PplParser.T__83);
                this.state = 910;
                this.expression(0);
                this.state = 914;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 911;
                    this.annotation();
                    }
                    }
                    this.state = 916;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__152:
                localContext = new RecommendItemContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 917;
                this.match(PplParser.T__152);
                this.state = 918;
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
        this.enterRule(localContext, 128, PplParser.RULE_optionDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 921;
            this.match(PplParser.T__153);
            this.state = 922;
            this.identifier();
            this.state = 923;
            this.match(PplParser.T__83);
            this.state = 924;
            this.expression(0);
            this.state = 928;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 52 || _la === 53) {
                {
                {
                this.state = 925;
                this.annotation();
                }
                }
                this.state = 930;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 931;
            this.match(PplParser.T__7);
            this.state = 935;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 149)) & ~0x1F) === 0 && ((1 << (_la - 149)) & 31) !== 0)) {
                {
                {
                this.state = 932;
                this.nodeItem();
                }
                }
                this.state = 937;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 938;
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
        this.enterRule(localContext, 130, PplParser.RULE_sequenceDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 940;
            this.match(PplParser.T__154);
            this.state = 941;
            this.identifier();
            this.state = 942;
            this.match(PplParser.T__14);
            this.state = 943;
            this.reference();
            this.state = 944;
            _la = this.tokenStream.LA(1);
            if(!(_la === 74 || _la === 75)) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            this.state = 945;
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
        this.enterRule(localContext, 132, PplParser.RULE_readingDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 947;
            this.match(PplParser.T__155);
            this.state = 948;
            this.identifier();
            this.state = 954;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 15) {
                {
                this.state = 949;
                this.match(PplParser.T__14);
                this.state = 950;
                this.reference();
                this.state = 951;
                this.match(PplParser.T__77);
                this.state = 952;
                this.reference();
                }
            }

            this.state = 960;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 18 || ((((_la - 48)) & ~0x1F) === 0 && ((1 << (_la - 48)) & 49) !== 0) || ((((_la - 83)) & ~0x1F) === 0 && ((1 << (_la - 83)) & 1186813) !== 0) || ((((_la - 157)) & ~0x1F) === 0 && ((1 << (_la - 157)) & 19) !== 0)) {
                {
                this.state = 958;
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
                case PplParser.T__156:
                case PplParser.T__157:
                case PplParser.T__160:
                    {
                    this.state = 956;
                    this.readingClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 957;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 962;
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
        this.enterRule(localContext, 134, PplParser.RULE_readingClause);
        let _la: number;
        try {
            this.state = 988;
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
                this.state = 963;
                this.selectionClause();
                }
                break;
            case PplParser.T__156:
                localContext = new ReadingUnitContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 964;
                this.match(PplParser.T__156);
                this.state = 965;
                this.unit();
                this.state = 966;
                this.match(PplParser.T__149);
                this.state = 967;
                this.quantity();
                }
                break;
            case PplParser.T__47:
                localContext = new ReadingValueContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 969;
                this.match(PplParser.T__47);
                this.state = 970;
                this.identifier();
                }
                break;
            case PplParser.T__157:
                localContext = new ReadingAdvancesContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 971;
                this.match(PplParser.T__157);
                this.state = 972;
                this.match(PplParser.T__158);
                this.state = 975;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 160) {
                    {
                    this.state = 973;
                    this.match(PplParser.T__159);
                    this.state = 974;
                    this.reference();
                    }
                }

                }
                break;
            case PplParser.T__160:
                localContext = new ReadingReachesContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 977;
                this.match(PplParser.T__160);
                this.state = 978;
                this.quantity();
                this.state = 979;
                this.match(PplParser.T__72);
                this.state = 980;
                this.identifier();
                this.state = 983;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 160) {
                    {
                    this.state = 981;
                    this.match(PplParser.T__159);
                    this.state = 982;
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
                this.state = 985;
                _la = this.tokenStream.LA(1);
                if(!(_la === 83 || _la === 85)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 986;
                this.match(PplParser.T__83);
                this.state = 987;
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
        this.enterRule(localContext, 136, PplParser.RULE_eventDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 990;
            this.match(PplParser.T__161);
            this.state = 991;
            this.identifier();
            this.state = 996;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 18 || ((((_la - 49)) & ~0x1F) === 0 && ((1 << (_la - 49)) & 25) !== 0) || ((((_la - 83)) & ~0x1F) === 0 && ((1 << (_la - 83)) & 1186813) !== 0) || _la === 163) {
                {
                this.state = 994;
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
                case PplParser.T__162:
                    {
                    this.state = 992;
                    this.eventClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 993;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 998;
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
        this.enterRule(localContext, 138, PplParser.RULE_eventClause);
        let _la: number;
        try {
            this.state = 1008;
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
                this.state = 999;
                this.selectionClause();
                }
                break;
            case PplParser.T__162:
                localContext = new EventDatedByContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 1000;
                this.match(PplParser.T__162);
                this.state = 1001;
                this.match(PplParser.T__137);
                this.state = 1002;
                this.identifier();
                }
                break;
            case PplParser.T__48:
                localContext = new EventElapsedContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 1003;
                this.match(PplParser.T__48);
                this.state = 1004;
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
                this.state = 1005;
                _la = this.tokenStream.LA(1);
                if(!(_la === 83 || _la === 85)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 1006;
                this.match(PplParser.T__83);
                this.state = 1007;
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
        this.enterRule(localContext, 140, PplParser.RULE_knownDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1010;
            this.match(PplParser.T__163);
            this.state = 1011;
            this.identifier();
            this.state = 1012;
            this.match(PplParser.T__14);
            this.state = 1013;
            this.reference();
            this.state = 1014;
            this.match(PplParser.T__50);
            this.state = 1015;
            this.match(PplParser.T__83);
            this.state = 1016;
            this.settledCause();
            this.state = 1021;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 6) {
                {
                {
                this.state = 1017;
                this.match(PplParser.T__5);
                this.state = 1018;
                this.settledCause();
                }
                }
                this.state = 1023;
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
        this.enterRule(localContext, 142, PplParser.RULE_onlyOneDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1024;
            this.match(PplParser.T__98);
            this.state = 1025;
            this.match(PplParser.T__68);
            this.state = 1026;
            this.identifier();
            this.state = 1027;
            this.match(PplParser.T__14);
            this.state = 1028;
            this.reference();
            this.state = 1033;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 6) {
                {
                {
                this.state = 1029;
                this.match(PplParser.T__5);
                this.state = 1030;
                this.reference();
                }
                }
                this.state = 1035;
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
        this.enterRule(localContext, 144, PplParser.RULE_caseFile);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1039;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 165) {
                {
                {
                this.state = 1036;
                this.caseDefinition();
                }
                }
                this.state = 1041;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 1042;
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
        this.enterRule(localContext, 146, PplParser.RULE_caseDefinition);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1044;
            this.match(PplParser.T__164);
            this.state = 1045;
            this.identifier();
            this.state = 1049;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 109 || _la === 112 || _la === 252) {
                {
                {
                this.state = 1046;
                this.caseStatement();
                }
                }
                this.state = 1051;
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
        this.enterRule(localContext, 148, PplParser.RULE_caseStatement);
        let _la: number;
        try {
            this.state = 1067;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 106, this.context) ) {
            case 1:
                localContext = new CaseProgramContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 1052;
                this.match(PplParser.IDENTIFIER);
                this.state = 1053;
                this.qualifiedIdentifier();
                this.state = 1054;
                this.match(PplParser.T__10);
                this.state = 1055;
                this.versionSpecifier();
                }
                break;
            case 2:
                localContext = new CaseTextContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 1057;
                this.match(PplParser.IDENTIFIER);
                this.state = 1058;
                this.match(PplParser.STRING);
                }
                break;
            case 3:
                localContext = new CaseDateContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 1059;
                this.match(PplParser.IDENTIFIER);
                this.state = 1060;
                _la = this.tokenStream.LA(1);
                if(!(_la === 257 || _la === 258)) {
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
                this.state = 1061;
                _la = this.tokenStream.LA(1);
                if(!(_la === 109 || _la === 112)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 1062;
                this.caseBinding();
                }
                break;
            case 5:
                localContext = new CaseRecordContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 1063;
                this.match(PplParser.IDENTIFIER);
                this.state = 1064;
                this.caseTuple();
                }
                break;
            case 6:
                localContext = new CaseNoneContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 1065;
                this.match(PplParser.IDENTIFIER);
                this.state = 1066;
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
        this.enterRule(localContext, 150, PplParser.RULE_caseBinding);
        let _la: number;
        try {
            this.state = 1080;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.STRING:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 1069;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.IDENTIFIER:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 1070;
                this.match(PplParser.IDENTIFIER);
                this.state = 1071;
                this.match(PplParser.IDENTIFIER);
                this.state = 1072;
                this.match(PplParser.IDENTIFIER);
                this.state = 1077;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 1073;
                    this.match(PplParser.T__5);
                    this.state = 1074;
                    this.match(PplParser.IDENTIFIER);
                    }
                    }
                    this.state = 1079;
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
        this.enterRule(localContext, 152, PplParser.RULE_caseTuple);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1082;
            this.match(PplParser.T__165);
            this.state = 1083;
            this.match(PplParser.T__7);
            this.state = 1092;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 4294933694) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 4294967295) !== 0) || ((((_la - 64)) & ~0x1F) === 0 && ((1 << (_la - 64)) & 4294967295) !== 0) || ((((_la - 96)) & ~0x1F) === 0 && ((1 << (_la - 96)) & 4294967295) !== 0) || ((((_la - 128)) & ~0x1F) === 0 && ((1 << (_la - 128)) & 4294967295) !== 0) || ((((_la - 160)) & ~0x1F) === 0 && ((1 << (_la - 160)) & 4294967295) !== 0) || ((((_la - 192)) & ~0x1F) === 0 && ((1 << (_la - 192)) & 4294967295) !== 0) || ((((_la - 224)) & ~0x1F) === 0 && ((1 << (_la - 224)) & 4294967295) !== 0) || ((((_la - 256)) & ~0x1F) === 0 && ((1 << (_la - 256)) & 127) !== 0)) {
                {
                this.state = 1084;
                this.caseField();
                this.state = 1089;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 1085;
                    this.match(PplParser.T__5);
                    this.state = 1086;
                    this.caseField();
                    }
                    }
                    this.state = 1091;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
            }

            this.state = 1094;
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
        this.enterRule(localContext, 154, PplParser.RULE_caseField);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1096;
            _la = this.tokenStream.LA(1);
            if(_la<=0 || (((_la) & ~0x1F) === 0 && ((1 << _la) & 33600) !== 0)) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            this.state = 1097;
            this.match(PplParser.T__14);
            this.state = 1098;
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
        this.enterRule(localContext, 156, PplParser.RULE_caseValue);
        let _la: number;
        try {
            this.state = 1127;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
                localContext = new CaseMarkedValueContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 1100;
                this.match(PplParser.IDENTIFIER);
                this.state = 1102;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 167 || _la === 252) {
                    {
                    this.state = 1101;
                    _la = this.tokenStream.LA(1);
                    if(!(_la === 167 || _la === 252)) {
                    this.errorHandler.recoverInline(this);
                    }
                    else {
                        this.errorHandler.reportMatch(this);
                        this.consume();
                    }
                    }
                }

                this.state = 1105;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 255) {
                    {
                    this.state = 1104;
                    this.match(PplParser.STRING);
                    }
                }

                }
                break;
            case PplParser.STRING:
                localContext = new CaseTextValueContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 1107;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.DATE:
            case PplParser.DATETIME:
                localContext = new CaseDateValueContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 1108;
                _la = this.tokenStream.LA(1);
                if(!(_la === 257 || _la === 258)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                break;
            case PplParser.T__167:
            case PplParser.NUMBER:
                localContext = new CaseQuantityValueContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 1110;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 168) {
                    {
                    this.state = 1109;
                    this.match(PplParser.T__167);
                    }
                }

                this.state = 1112;
                this.quantity();
                }
                break;
            case PplParser.T__165:
                localContext = new CaseTupleValueContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 1113;
                this.caseTuple();
                }
                break;
            case PplParser.T__7:
                localContext = new CaseListValueContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 1114;
                this.match(PplParser.T__7);
                this.state = 1123;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 8 || _la === 50 || _la === 51 || ((((_la - 166)) & ~0x1F) === 0 && ((1 << (_la - 166)) & 7) !== 0) || ((((_la - 252)) & ~0x1F) === 0 && ((1 << (_la - 252)) & 121) !== 0)) {
                    {
                    this.state = 1115;
                    this.caseValue();
                    this.state = 1120;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                    while (_la === 6) {
                        {
                        {
                        this.state = 1116;
                        this.match(PplParser.T__5);
                        this.state = 1117;
                        this.caseValue();
                        }
                        }
                        this.state = 1122;
                        this.errorHandler.sync(this);
                        _la = this.tokenStream.LA(1);
                    }
                    }
                }

                this.state = 1125;
                this.match(PplParser.T__8);
                }
                break;
            case PplParser.T__49:
            case PplParser.T__50:
            case PplParser.T__166:
                localContext = new CaseBareValueContext(localContext);
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 1126;
                _la = this.tokenStream.LA(1);
                if(!(_la === 50 || _la === 51 || _la === 167)) {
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
        this.enterRule(localContext, 158, PplParser.RULE_reservedWord);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1129;
            _la = this.tokenStream.LA(1);
            if(!((((_la) & ~0x1F) === 0 && ((1 << _la) & 595853328) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 336396287) !== 0) || ((((_la - 74)) & ~0x1F) === 0 && ((1 << (_la - 74)) & 537396227) !== 0) || _la === 110 || ((((_la - 145)) & ~0x1F) === 0 && ((1 << (_la - 145)) & 4285530113) !== 0) || ((((_la - 177)) & ~0x1F) === 0 && ((1 << (_la - 177)) & 134217727) !== 0))) {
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
        this.enterRule(localContext, 160, PplParser.RULE_keywordIdentifier);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1131;
            _la = this.tokenStream.LA(1);
            if(!((((_la) & ~0x1F) === 0 && ((1 << _la) & 228352) !== 0) || ((((_la - 72)) & ~0x1F) === 0 && ((1 << (_la - 72)) & 131089) !== 0) || _la === 138 || ((((_la - 204)) & ~0x1F) === 0 && ((1 << (_la - 204)) & 4294967295) !== 0) || ((((_la - 236)) & ~0x1F) === 0 && ((1 << (_la - 236)) & 511) !== 0))) {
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
        this.enterRule(localContext, 162, PplParser.RULE_rejectedSymbol);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1133;
            _la = this.tokenStream.LA(1);
            if(!(_la === 168 || ((((_la - 245)) & ~0x1F) === 0 && ((1 << (_la - 245)) & 127) !== 0))) {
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
        4,1,262,1136,2,0,7,0,2,1,7,1,2,2,7,2,2,3,7,3,2,4,7,4,2,5,7,5,2,6,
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
        78,2,79,7,79,2,80,7,80,2,81,7,81,1,0,1,0,1,0,1,0,3,0,169,8,0,1,0,
        3,0,172,8,0,1,0,3,0,175,8,0,1,0,1,0,1,0,1,0,5,0,181,8,0,10,0,12,
        0,184,9,0,1,0,1,0,1,1,1,1,1,1,1,1,1,1,1,2,1,2,1,2,1,2,5,2,197,8,
        2,10,2,12,2,200,9,2,1,3,1,3,1,3,5,3,205,8,3,10,3,12,3,208,9,3,1,
        3,1,3,1,4,1,4,5,4,214,8,4,10,4,12,4,217,9,4,1,4,1,4,5,4,221,8,4,
        10,4,12,4,224,9,4,1,4,1,4,5,4,228,8,4,10,4,12,4,231,9,4,1,4,1,4,
        1,4,1,4,1,4,5,4,238,8,4,10,4,12,4,241,9,4,1,4,1,4,5,4,245,8,4,10,
        4,12,4,248,9,4,1,4,1,4,1,4,1,4,1,4,1,4,1,4,1,4,5,4,258,8,4,10,4,
        12,4,261,9,4,1,4,1,4,1,4,1,4,5,4,267,8,4,10,4,12,4,270,9,4,1,4,1,
        4,5,4,274,8,4,10,4,12,4,277,9,4,3,4,279,8,4,1,5,1,5,1,5,1,5,3,5,
        285,8,5,1,6,1,6,1,6,1,6,3,6,291,8,6,1,6,1,6,3,6,295,8,6,1,7,1,7,
        1,8,1,8,1,8,1,8,1,8,1,8,3,8,305,8,8,1,9,1,9,1,9,1,9,1,9,1,9,3,9,
        313,8,9,1,10,1,10,1,11,1,11,1,12,1,12,1,13,1,13,1,14,1,14,1,14,1,
        14,1,14,1,15,1,15,1,15,1,15,1,15,3,15,333,8,15,1,15,1,15,1,15,1,
        15,1,15,1,15,1,15,1,15,1,15,1,15,1,15,1,15,5,15,347,8,15,10,15,12,
        15,350,9,15,1,16,1,16,1,16,1,16,1,16,1,16,5,16,358,8,16,10,16,12,
        16,361,9,16,1,17,1,17,1,17,1,17,1,17,1,17,1,17,3,17,370,8,17,1,18,
        1,18,1,18,1,18,1,18,1,18,1,18,1,19,1,19,3,19,381,8,19,1,20,1,20,
        1,20,3,20,386,8,20,1,21,1,21,1,22,1,22,1,23,1,23,1,23,3,23,395,8,
        23,1,24,1,24,1,25,1,25,3,25,401,8,25,1,26,1,26,1,26,5,26,406,8,26,
        10,26,12,26,409,9,26,1,26,1,26,1,27,1,27,1,28,1,28,1,29,1,29,1,30,
        1,30,1,30,3,30,422,8,30,1,30,1,30,1,31,1,31,3,31,428,8,31,1,32,1,
        32,1,32,1,32,5,32,434,8,32,10,32,12,32,437,9,32,1,33,1,33,1,33,1,
        34,1,34,1,34,1,34,1,34,1,34,5,34,448,8,34,10,34,12,34,451,9,34,1,
        34,1,34,1,34,1,34,1,34,1,34,5,34,459,8,34,10,34,12,34,462,9,34,3,
        34,464,8,34,1,34,3,34,467,8,34,1,35,1,35,1,35,1,35,1,36,1,36,1,36,
        1,36,1,36,1,36,1,36,5,36,480,8,36,10,36,12,36,483,9,36,1,37,1,37,
        1,37,1,37,1,37,1,37,1,37,1,37,1,37,1,38,1,38,1,38,1,38,1,38,5,38,
        499,8,38,10,38,12,38,502,9,38,1,39,1,39,1,39,1,39,1,39,1,39,1,39,
        1,39,1,39,1,39,1,39,1,39,3,39,516,8,39,1,40,1,40,1,40,1,40,5,40,
        522,8,40,10,40,12,40,525,9,40,1,41,1,41,1,41,1,41,1,41,1,41,1,41,
        1,41,1,41,1,41,1,41,1,41,3,41,539,8,41,1,41,1,41,1,41,1,41,1,41,
        1,41,1,41,1,41,1,41,1,41,3,41,551,8,41,1,42,1,42,1,42,1,42,3,42,
        557,8,42,1,42,1,42,5,42,561,8,42,10,42,12,42,564,9,42,1,43,1,43,
        1,43,1,43,1,43,1,43,1,43,3,43,573,8,43,1,44,1,44,1,44,1,44,1,44,
        1,44,1,44,1,44,1,44,1,44,1,44,1,44,5,44,587,8,44,10,44,12,44,590,
        9,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,5,44,
        603,8,44,10,44,12,44,606,9,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,
        1,44,1,44,3,44,617,8,44,1,44,1,44,1,44,1,44,1,44,1,44,3,44,625,8,
        44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,5,44,634,8,44,10,44,12,44,
        637,9,44,3,44,639,8,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,5,44,648,
        8,44,10,44,12,44,651,9,44,1,44,3,44,654,8,44,1,44,1,44,1,44,1,44,
        1,44,1,44,1,44,3,44,663,8,44,3,44,665,8,44,1,45,1,45,1,45,1,45,1,
        46,1,46,1,46,1,46,1,47,1,47,1,48,1,48,1,48,1,48,1,48,1,48,1,48,1,
        48,1,48,5,48,686,8,48,10,48,12,48,689,9,48,3,48,691,8,48,3,48,693,
        8,48,1,49,1,49,1,49,1,49,1,49,3,49,700,8,49,1,50,1,50,1,50,1,50,
        5,50,706,8,50,10,50,12,50,709,9,50,1,51,1,51,1,52,1,52,1,52,1,52,
        1,52,1,53,1,53,1,53,1,53,1,53,1,53,1,53,4,53,725,8,53,11,53,12,53,
        726,1,54,1,54,1,55,1,55,1,55,1,56,1,56,1,56,1,56,1,56,1,56,4,56,
        740,8,56,11,56,12,56,741,1,57,1,57,1,57,1,57,1,57,1,57,3,57,750,
        8,57,1,58,1,58,1,58,1,58,4,58,756,8,58,11,58,12,58,757,1,59,1,59,
        1,59,1,59,1,59,1,59,1,59,1,59,1,59,1,59,1,59,1,59,1,59,1,59,1,59,
        1,59,1,59,1,59,1,59,1,59,1,59,1,59,5,59,782,8,59,10,59,12,59,785,
        9,59,1,59,1,59,1,59,1,59,1,59,1,59,3,59,793,8,59,1,59,1,59,1,59,
        1,59,3,59,799,8,59,3,59,801,8,59,1,60,1,60,1,60,1,60,1,60,1,60,1,
        60,5,60,810,8,60,10,60,12,60,813,9,60,3,60,815,8,60,1,61,1,61,1,
        61,1,61,1,61,5,61,822,8,61,10,61,12,61,825,9,61,1,61,1,61,5,61,829,
        8,61,10,61,12,61,832,9,61,1,61,1,61,1,62,1,62,1,62,5,62,839,8,62,
        10,62,12,62,842,9,62,1,62,1,62,1,62,5,62,847,8,62,10,62,12,62,850,
        9,62,1,62,1,62,1,63,1,63,1,63,1,63,1,63,5,63,859,8,63,10,63,12,63,
        862,9,63,1,63,1,63,5,63,866,8,63,10,63,12,63,869,9,63,1,63,1,63,
        1,63,1,63,1,63,1,63,1,63,5,63,878,8,63,10,63,12,63,881,9,63,1,63,
        1,63,5,63,885,8,63,10,63,12,63,888,9,63,1,63,1,63,1,63,1,63,1,63,
        5,63,895,8,63,10,63,12,63,898,9,63,1,63,1,63,5,63,902,8,63,10,63,
        12,63,905,9,63,1,63,1,63,1,63,1,63,1,63,1,63,5,63,913,8,63,10,63,
        12,63,916,9,63,1,63,1,63,3,63,920,8,63,1,64,1,64,1,64,1,64,1,64,
        5,64,927,8,64,10,64,12,64,930,9,64,1,64,1,64,5,64,934,8,64,10,64,
        12,64,937,9,64,1,64,1,64,1,65,1,65,1,65,1,65,1,65,1,65,1,65,1,66,
        1,66,1,66,1,66,1,66,1,66,1,66,3,66,955,8,66,1,66,1,66,5,66,959,8,
        66,10,66,12,66,962,9,66,1,67,1,67,1,67,1,67,1,67,1,67,1,67,1,67,
        1,67,1,67,1,67,1,67,3,67,976,8,67,1,67,1,67,1,67,1,67,1,67,1,67,
        3,67,984,8,67,1,67,1,67,1,67,3,67,989,8,67,1,68,1,68,1,68,1,68,5,
        68,995,8,68,10,68,12,68,998,9,68,1,69,1,69,1,69,1,69,1,69,1,69,1,
        69,1,69,1,69,3,69,1009,8,69,1,70,1,70,1,70,1,70,1,70,1,70,1,70,1,
        70,1,70,5,70,1020,8,70,10,70,12,70,1023,9,70,1,71,1,71,1,71,1,71,
        1,71,1,71,1,71,5,71,1032,8,71,10,71,12,71,1035,9,71,1,72,5,72,1038,
        8,72,10,72,12,72,1041,9,72,1,72,1,72,1,73,1,73,1,73,5,73,1048,8,
        73,10,73,12,73,1051,9,73,1,74,1,74,1,74,1,74,1,74,1,74,1,74,1,74,
        1,74,1,74,1,74,1,74,1,74,1,74,1,74,3,74,1068,8,74,1,75,1,75,1,75,
        1,75,1,75,1,75,5,75,1076,8,75,10,75,12,75,1079,9,75,3,75,1081,8,
        75,1,76,1,76,1,76,1,76,1,76,5,76,1088,8,76,10,76,12,76,1091,9,76,
        3,76,1093,8,76,1,76,1,76,1,77,1,77,1,77,1,77,1,78,1,78,3,78,1103,
        8,78,1,78,3,78,1106,8,78,1,78,1,78,1,78,3,78,1111,8,78,1,78,1,78,
        1,78,1,78,1,78,1,78,5,78,1119,8,78,10,78,12,78,1122,9,78,3,78,1124,
        8,78,1,78,1,78,3,78,1128,8,78,1,79,1,79,1,80,1,80,1,81,1,81,1,81,
        0,2,30,32,82,0,2,4,6,8,10,12,14,16,18,20,22,24,26,28,30,32,34,36,
        38,40,42,44,46,48,50,52,54,56,58,60,62,64,66,68,70,72,74,76,78,80,
        82,84,86,88,90,92,94,96,98,100,102,104,106,108,110,112,114,116,118,
        120,122,124,126,128,130,132,134,136,138,140,142,144,146,148,150,
        152,154,156,158,160,162,0,27,1,0,19,22,2,0,27,27,30,30,2,0,28,28,
        31,31,1,0,32,39,1,0,40,47,1,0,50,51,1,0,252,254,1,0,74,75,1,0,96,
        98,2,0,92,92,104,104,3,0,83,83,85,85,108,108,2,0,104,104,110,111,
        1,0,110,111,3,0,106,106,108,108,116,118,1,0,122,126,2,0,70,70,135,
        135,2,0,57,57,255,255,2,0,83,83,85,85,1,0,43,44,1,0,257,258,2,0,
        109,109,112,112,3,0,6,6,8,9,15,15,2,0,167,167,252,252,2,0,50,51,
        167,167,16,0,4,4,18,18,23,25,29,29,32,47,50,51,58,58,60,60,74,75,
        84,84,93,93,103,103,110,110,145,145,165,167,169,203,7,0,10,14,16,
        17,72,72,76,76,89,89,138,138,204,244,2,0,168,168,245,251,1243,0,
        164,1,0,0,0,2,187,1,0,0,0,4,192,1,0,0,0,6,201,1,0,0,0,8,278,1,0,
        0,0,10,280,1,0,0,0,12,286,1,0,0,0,14,296,1,0,0,0,16,298,1,0,0,0,
        18,306,1,0,0,0,20,314,1,0,0,0,22,316,1,0,0,0,24,318,1,0,0,0,26,320,
        1,0,0,0,28,322,1,0,0,0,30,332,1,0,0,0,32,351,1,0,0,0,34,369,1,0,
        0,0,36,371,1,0,0,0,38,378,1,0,0,0,40,385,1,0,0,0,42,387,1,0,0,0,
        44,389,1,0,0,0,46,394,1,0,0,0,48,396,1,0,0,0,50,400,1,0,0,0,52,407,
        1,0,0,0,54,412,1,0,0,0,56,414,1,0,0,0,58,416,1,0,0,0,60,421,1,0,
        0,0,62,427,1,0,0,0,64,429,1,0,0,0,66,438,1,0,0,0,68,441,1,0,0,0,
        70,468,1,0,0,0,72,472,1,0,0,0,74,484,1,0,0,0,76,493,1,0,0,0,78,515,
        1,0,0,0,80,517,1,0,0,0,82,550,1,0,0,0,84,552,1,0,0,0,86,572,1,0,
        0,0,88,664,1,0,0,0,90,666,1,0,0,0,92,670,1,0,0,0,94,674,1,0,0,0,
        96,692,1,0,0,0,98,699,1,0,0,0,100,701,1,0,0,0,102,710,1,0,0,0,104,
        712,1,0,0,0,106,717,1,0,0,0,108,728,1,0,0,0,110,730,1,0,0,0,112,
        733,1,0,0,0,114,749,1,0,0,0,116,751,1,0,0,0,118,800,1,0,0,0,120,
        814,1,0,0,0,122,816,1,0,0,0,124,835,1,0,0,0,126,919,1,0,0,0,128,
        921,1,0,0,0,130,940,1,0,0,0,132,947,1,0,0,0,134,988,1,0,0,0,136,
        990,1,0,0,0,138,1008,1,0,0,0,140,1010,1,0,0,0,142,1024,1,0,0,0,144,
        1039,1,0,0,0,146,1044,1,0,0,0,148,1067,1,0,0,0,150,1080,1,0,0,0,
        152,1082,1,0,0,0,154,1096,1,0,0,0,156,1127,1,0,0,0,158,1129,1,0,
        0,0,160,1131,1,0,0,0,162,1133,1,0,0,0,164,165,5,1,0,0,165,168,5,
        256,0,0,166,169,3,10,5,0,167,169,3,2,1,0,168,166,1,0,0,0,168,167,
        1,0,0,0,169,171,1,0,0,0,170,172,5,2,0,0,171,170,1,0,0,0,171,172,
        1,0,0,0,172,174,1,0,0,0,173,175,3,66,33,0,174,173,1,0,0,0,174,175,
        1,0,0,0,175,182,1,0,0,0,176,181,3,4,2,0,177,181,3,12,6,0,178,181,
        3,8,4,0,179,181,3,6,3,0,180,176,1,0,0,0,180,177,1,0,0,0,180,178,
        1,0,0,0,180,179,1,0,0,0,181,184,1,0,0,0,182,180,1,0,0,0,182,183,
        1,0,0,0,183,185,1,0,0,0,184,182,1,0,0,0,185,186,5,0,0,1,186,1,1,
        0,0,0,187,188,5,3,0,0,188,189,3,58,29,0,189,190,5,4,0,0,190,191,
        3,52,26,0,191,3,1,0,0,0,192,193,5,5,0,0,193,198,3,58,29,0,194,195,
        5,6,0,0,195,197,3,58,29,0,196,194,1,0,0,0,197,200,1,0,0,0,198,196,
        1,0,0,0,198,199,1,0,0,0,199,5,1,0,0,0,200,198,1,0,0,0,201,202,5,
        7,0,0,202,206,5,8,0,0,203,205,3,8,4,0,204,203,1,0,0,0,205,208,1,
        0,0,0,206,204,1,0,0,0,206,207,1,0,0,0,207,209,1,0,0,0,208,206,1,
        0,0,0,209,210,5,9,0,0,210,7,1,0,0,0,211,215,3,16,8,0,212,214,3,62,
        31,0,213,212,1,0,0,0,214,217,1,0,0,0,215,213,1,0,0,0,215,216,1,0,
        0,0,216,279,1,0,0,0,217,215,1,0,0,0,218,222,3,18,9,0,219,221,3,62,
        31,0,220,219,1,0,0,0,221,224,1,0,0,0,222,220,1,0,0,0,222,223,1,0,
        0,0,223,279,1,0,0,0,224,222,1,0,0,0,225,229,3,68,34,0,226,228,3,
        62,31,0,227,226,1,0,0,0,228,231,1,0,0,0,229,227,1,0,0,0,229,230,
        1,0,0,0,230,279,1,0,0,0,231,229,1,0,0,0,232,279,3,76,38,0,233,279,
        3,80,40,0,234,279,3,84,42,0,235,239,3,104,52,0,236,238,3,62,31,0,
        237,236,1,0,0,0,238,241,1,0,0,0,239,237,1,0,0,0,239,240,1,0,0,0,
        240,279,1,0,0,0,241,239,1,0,0,0,242,246,3,28,14,0,243,245,3,62,31,
        0,244,243,1,0,0,0,245,248,1,0,0,0,246,244,1,0,0,0,246,247,1,0,0,
        0,247,279,1,0,0,0,248,246,1,0,0,0,249,279,3,106,53,0,250,279,3,112,
        56,0,251,279,3,116,58,0,252,279,3,72,36,0,253,279,3,122,61,0,254,
        279,3,124,62,0,255,259,3,130,65,0,256,258,3,62,31,0,257,256,1,0,
        0,0,258,261,1,0,0,0,259,257,1,0,0,0,259,260,1,0,0,0,260,279,1,0,
        0,0,261,259,1,0,0,0,262,279,3,132,66,0,263,279,3,136,68,0,264,268,
        3,140,70,0,265,267,3,62,31,0,266,265,1,0,0,0,267,270,1,0,0,0,268,
        266,1,0,0,0,268,269,1,0,0,0,269,279,1,0,0,0,270,268,1,0,0,0,271,
        275,3,142,71,0,272,274,3,62,31,0,273,272,1,0,0,0,274,277,1,0,0,0,
        275,273,1,0,0,0,275,276,1,0,0,0,276,279,1,0,0,0,277,275,1,0,0,0,
        278,211,1,0,0,0,278,218,1,0,0,0,278,225,1,0,0,0,278,232,1,0,0,0,
        278,233,1,0,0,0,278,234,1,0,0,0,278,235,1,0,0,0,278,242,1,0,0,0,
        278,249,1,0,0,0,278,250,1,0,0,0,278,251,1,0,0,0,278,252,1,0,0,0,
        278,253,1,0,0,0,278,254,1,0,0,0,278,255,1,0,0,0,278,262,1,0,0,0,
        278,263,1,0,0,0,278,264,1,0,0,0,278,271,1,0,0,0,279,9,1,0,0,0,280,
        281,5,10,0,0,281,284,3,52,26,0,282,283,5,11,0,0,283,285,3,24,12,
        0,284,282,1,0,0,0,284,285,1,0,0,0,285,11,1,0,0,0,286,287,5,12,0,
        0,287,290,3,52,26,0,288,289,5,11,0,0,289,291,3,24,12,0,290,288,1,
        0,0,0,290,291,1,0,0,0,291,294,1,0,0,0,292,293,5,13,0,0,293,295,3,
        14,7,0,294,292,1,0,0,0,294,295,1,0,0,0,295,13,1,0,0,0,296,297,3,
        58,29,0,297,15,1,0,0,0,298,299,5,14,0,0,299,300,3,58,29,0,300,301,
        5,15,0,0,301,304,3,20,10,0,302,303,5,11,0,0,303,305,3,24,12,0,304,
        302,1,0,0,0,304,305,1,0,0,0,305,17,1,0,0,0,306,307,5,16,0,0,307,
        308,3,58,29,0,308,309,5,15,0,0,309,312,3,22,11,0,310,311,5,11,0,
        0,311,313,3,24,12,0,312,310,1,0,0,0,312,313,1,0,0,0,313,19,1,0,0,
        0,314,315,5,255,0,0,315,21,1,0,0,0,316,317,5,255,0,0,317,23,1,0,
        0,0,318,319,5,255,0,0,319,25,1,0,0,0,320,321,5,255,0,0,321,27,1,
        0,0,0,322,323,5,17,0,0,323,324,3,58,29,0,324,325,5,15,0,0,325,326,
        3,30,15,0,326,29,1,0,0,0,327,328,6,15,-1,0,328,333,3,32,16,0,329,
        330,5,18,0,0,330,333,3,30,15,6,331,333,3,110,55,0,332,327,1,0,0,
        0,332,329,1,0,0,0,332,331,1,0,0,0,333,348,1,0,0,0,334,335,10,5,0,
        0,335,336,7,0,0,0,336,347,3,30,15,6,337,338,10,4,0,0,338,339,5,23,
        0,0,339,347,3,30,15,5,340,341,10,3,0,0,341,342,5,24,0,0,342,347,
        3,30,15,4,343,344,10,2,0,0,344,345,5,25,0,0,345,347,3,30,15,3,346,
        334,1,0,0,0,346,337,1,0,0,0,346,340,1,0,0,0,346,343,1,0,0,0,347,
        350,1,0,0,0,348,346,1,0,0,0,348,349,1,0,0,0,349,31,1,0,0,0,350,348,
        1,0,0,0,351,352,6,16,-1,0,352,353,3,34,17,0,353,359,1,0,0,0,354,
        355,10,1,0,0,355,356,5,26,0,0,356,358,3,46,23,0,357,354,1,0,0,0,
        358,361,1,0,0,0,359,357,1,0,0,0,359,360,1,0,0,0,360,33,1,0,0,0,361,
        359,1,0,0,0,362,370,3,48,24,0,363,370,3,50,25,0,364,370,3,36,18,
        0,365,366,5,27,0,0,366,367,3,30,15,0,367,368,5,28,0,0,368,370,1,
        0,0,0,369,362,1,0,0,0,369,363,1,0,0,0,369,364,1,0,0,0,369,365,1,
        0,0,0,370,35,1,0,0,0,371,372,5,29,0,0,372,373,7,1,0,0,373,374,3,
        30,15,0,374,375,5,6,0,0,375,376,3,30,15,0,376,377,7,2,0,0,377,37,
        1,0,0,0,378,380,5,256,0,0,379,381,3,40,20,0,380,379,1,0,0,0,380,
        381,1,0,0,0,381,39,1,0,0,0,382,386,3,42,21,0,383,386,3,44,22,0,384,
        386,5,255,0,0,385,382,1,0,0,0,385,383,1,0,0,0,385,384,1,0,0,0,386,
        41,1,0,0,0,387,388,7,3,0,0,388,43,1,0,0,0,389,390,7,4,0,0,390,45,
        1,0,0,0,391,395,3,56,28,0,392,395,5,48,0,0,393,395,5,49,0,0,394,
        391,1,0,0,0,394,392,1,0,0,0,394,393,1,0,0,0,395,47,1,0,0,0,396,397,
        3,56,28,0,397,49,1,0,0,0,398,401,7,5,0,0,399,401,3,38,19,0,400,398,
        1,0,0,0,400,399,1,0,0,0,401,51,1,0,0,0,402,403,3,54,27,0,403,404,
        5,26,0,0,404,406,1,0,0,0,405,402,1,0,0,0,406,409,1,0,0,0,407,405,
        1,0,0,0,407,408,1,0,0,0,408,410,1,0,0,0,409,407,1,0,0,0,410,411,
        3,58,29,0,411,53,1,0,0,0,412,413,3,58,29,0,413,55,1,0,0,0,414,415,
        3,58,29,0,415,57,1,0,0,0,416,417,7,6,0,0,417,59,1,0,0,0,418,419,
        3,58,29,0,419,420,5,26,0,0,420,422,1,0,0,0,421,418,1,0,0,0,421,422,
        1,0,0,0,422,423,1,0,0,0,423,424,3,58,29,0,424,61,1,0,0,0,425,428,
        3,64,32,0,426,428,3,66,33,0,427,425,1,0,0,0,427,426,1,0,0,0,428,
        63,1,0,0,0,429,430,5,52,0,0,430,435,3,60,30,0,431,432,5,6,0,0,432,
        434,3,60,30,0,433,431,1,0,0,0,434,437,1,0,0,0,435,433,1,0,0,0,435,
        436,1,0,0,0,436,65,1,0,0,0,437,435,1,0,0,0,438,439,5,53,0,0,439,
        440,5,255,0,0,440,67,1,0,0,0,441,442,5,54,0,0,442,443,3,60,30,0,
        443,444,5,55,0,0,444,449,3,60,30,0,445,446,5,6,0,0,446,448,3,60,
        30,0,447,445,1,0,0,0,448,451,1,0,0,0,449,447,1,0,0,0,449,450,1,0,
        0,0,450,452,1,0,0,0,451,449,1,0,0,0,452,466,5,56,0,0,453,467,5,57,
        0,0,454,463,5,8,0,0,455,460,3,70,35,0,456,457,5,6,0,0,457,459,3,
        70,35,0,458,456,1,0,0,0,459,462,1,0,0,0,460,458,1,0,0,0,460,461,
        1,0,0,0,461,464,1,0,0,0,462,460,1,0,0,0,463,455,1,0,0,0,463,464,
        1,0,0,0,464,465,1,0,0,0,465,467,5,9,0,0,466,453,1,0,0,0,466,454,
        1,0,0,0,467,69,1,0,0,0,468,469,3,26,13,0,469,470,5,58,0,0,470,471,
        3,60,30,0,471,71,1,0,0,0,472,473,5,55,0,0,473,474,5,255,0,0,474,
        475,5,59,0,0,475,476,5,256,0,0,476,477,5,60,0,0,477,481,5,256,0,
        0,478,480,3,74,37,0,479,478,1,0,0,0,480,483,1,0,0,0,481,479,1,0,
        0,0,481,482,1,0,0,0,482,73,1,0,0,0,483,481,1,0,0,0,484,485,5,18,
        0,0,485,486,5,61,0,0,486,487,5,62,0,0,487,488,5,59,0,0,488,489,5,
        256,0,0,489,490,5,60,0,0,490,491,5,256,0,0,491,492,5,255,0,0,492,
        75,1,0,0,0,493,494,5,63,0,0,494,495,3,58,29,0,495,500,3,78,39,0,
        496,499,3,78,39,0,497,499,3,62,31,0,498,496,1,0,0,0,498,497,1,0,
        0,0,499,502,1,0,0,0,500,498,1,0,0,0,500,501,1,0,0,0,501,77,1,0,0,
        0,502,500,1,0,0,0,503,504,5,64,0,0,504,516,5,255,0,0,505,506,5,65,
        0,0,506,516,5,255,0,0,507,508,5,59,0,0,508,509,5,256,0,0,509,510,
        5,60,0,0,510,516,5,256,0,0,511,512,5,66,0,0,512,513,5,67,0,0,513,
        514,5,256,0,0,514,516,5,255,0,0,515,503,1,0,0,0,515,505,1,0,0,0,
        515,507,1,0,0,0,515,511,1,0,0,0,516,79,1,0,0,0,517,518,5,68,0,0,
        518,523,3,58,29,0,519,522,3,82,41,0,520,522,3,62,31,0,521,519,1,
        0,0,0,521,520,1,0,0,0,522,525,1,0,0,0,523,521,1,0,0,0,523,524,1,
        0,0,0,524,81,1,0,0,0,525,523,1,0,0,0,526,527,5,69,0,0,527,528,5,
        70,0,0,528,529,5,71,0,0,529,551,3,58,29,0,530,538,5,72,0,0,531,539,
        5,73,0,0,532,533,3,38,19,0,533,534,7,7,0,0,534,539,1,0,0,0,535,536,
        3,58,29,0,536,537,5,74,0,0,537,539,1,0,0,0,538,531,1,0,0,0,538,532,
        1,0,0,0,538,535,1,0,0,0,539,540,1,0,0,0,540,551,3,60,30,0,541,542,
        5,76,0,0,542,543,5,73,0,0,543,551,3,60,30,0,544,545,5,77,0,0,545,
        546,5,78,0,0,546,547,5,79,0,0,547,551,3,38,19,0,548,549,5,80,0,0,
        549,551,5,81,0,0,550,526,1,0,0,0,550,530,1,0,0,0,550,541,1,0,0,0,
        550,544,1,0,0,0,550,548,1,0,0,0,551,83,1,0,0,0,552,553,5,82,0,0,
        553,556,3,58,29,0,554,555,5,15,0,0,555,557,3,110,55,0,556,554,1,
        0,0,0,556,557,1,0,0,0,557,562,1,0,0,0,558,561,3,86,43,0,559,561,
        3,62,31,0,560,558,1,0,0,0,560,559,1,0,0,0,561,564,1,0,0,0,562,560,
        1,0,0,0,562,563,1,0,0,0,563,85,1,0,0,0,564,562,1,0,0,0,565,573,3,
        88,44,0,566,567,5,83,0,0,567,568,5,84,0,0,568,573,3,98,49,0,569,
        570,5,85,0,0,570,571,5,84,0,0,571,573,3,98,49,0,572,565,1,0,0,0,
        572,566,1,0,0,0,572,569,1,0,0,0,573,87,1,0,0,0,574,575,5,86,0,0,
        575,576,5,255,0,0,576,577,5,11,0,0,577,665,3,24,12,0,578,579,5,87,
        0,0,579,580,5,255,0,0,580,581,5,11,0,0,581,665,3,24,12,0,582,583,
        5,88,0,0,583,588,5,255,0,0,584,585,5,6,0,0,585,587,5,255,0,0,586,
        584,1,0,0,0,587,590,1,0,0,0,588,586,1,0,0,0,588,589,1,0,0,0,589,
        665,1,0,0,0,590,588,1,0,0,0,591,592,5,89,0,0,592,593,5,23,0,0,593,
        665,3,60,30,0,594,595,5,90,0,0,595,596,5,255,0,0,596,597,5,11,0,
        0,597,665,3,24,12,0,598,599,5,91,0,0,599,604,3,96,48,0,600,601,5,
        6,0,0,601,603,3,96,48,0,602,600,1,0,0,0,603,606,1,0,0,0,604,602,
        1,0,0,0,604,605,1,0,0,0,605,665,1,0,0,0,606,604,1,0,0,0,607,608,
        5,92,0,0,608,609,5,93,0,0,609,665,3,38,19,0,610,611,5,94,0,0,611,
        612,5,58,0,0,612,613,3,38,19,0,613,614,5,75,0,0,614,616,3,60,30,
        0,615,617,3,90,45,0,616,615,1,0,0,0,616,617,1,0,0,0,617,665,1,0,
        0,0,618,619,5,18,0,0,619,620,5,93,0,0,620,621,3,38,19,0,621,622,
        5,75,0,0,622,624,3,60,30,0,623,625,3,90,45,0,624,623,1,0,0,0,624,
        625,1,0,0,0,625,665,1,0,0,0,626,627,5,95,0,0,627,638,7,8,0,0,628,
        629,5,99,0,0,629,630,5,84,0,0,630,635,3,92,46,0,631,632,5,6,0,0,
        632,634,3,92,46,0,633,631,1,0,0,0,634,637,1,0,0,0,635,633,1,0,0,
        0,635,636,1,0,0,0,636,639,1,0,0,0,637,635,1,0,0,0,638,628,1,0,0,
        0,638,639,1,0,0,0,639,665,1,0,0,0,640,641,5,100,0,0,641,642,5,101,
        0,0,642,643,5,255,0,0,643,644,5,102,0,0,644,649,5,255,0,0,645,646,
        5,6,0,0,646,648,5,255,0,0,647,645,1,0,0,0,648,651,1,0,0,0,649,647,
        1,0,0,0,649,650,1,0,0,0,650,653,1,0,0,0,651,649,1,0,0,0,652,654,
        3,100,50,0,653,652,1,0,0,0,653,654,1,0,0,0,654,665,1,0,0,0,655,656,
        5,103,0,0,656,657,7,9,0,0,657,662,3,60,30,0,658,659,5,105,0,0,659,
        660,3,38,19,0,660,661,5,75,0,0,661,663,1,0,0,0,662,658,1,0,0,0,662,
        663,1,0,0,0,663,665,1,0,0,0,664,574,1,0,0,0,664,578,1,0,0,0,664,
        582,1,0,0,0,664,591,1,0,0,0,664,594,1,0,0,0,664,598,1,0,0,0,664,
        607,1,0,0,0,664,610,1,0,0,0,664,618,1,0,0,0,664,626,1,0,0,0,664,
        640,1,0,0,0,664,655,1,0,0,0,665,89,1,0,0,0,666,667,5,94,0,0,667,
        668,5,84,0,0,668,669,5,106,0,0,669,91,1,0,0,0,670,671,3,94,47,0,
        671,672,5,107,0,0,672,673,3,94,47,0,673,93,1,0,0,0,674,675,7,10,
        0,0,675,95,1,0,0,0,676,677,5,109,0,0,677,693,7,11,0,0,678,679,5,
        112,0,0,679,693,7,12,0,0,680,690,5,113,0,0,681,691,5,57,0,0,682,
        687,5,255,0,0,683,684,5,6,0,0,684,686,5,255,0,0,685,683,1,0,0,0,
        686,689,1,0,0,0,687,685,1,0,0,0,687,688,1,0,0,0,688,691,1,0,0,0,
        689,687,1,0,0,0,690,681,1,0,0,0,690,682,1,0,0,0,691,693,1,0,0,0,
        692,676,1,0,0,0,692,678,1,0,0,0,692,680,1,0,0,0,693,97,1,0,0,0,694,
        695,3,58,29,0,695,696,5,114,0,0,696,697,5,255,0,0,697,700,1,0,0,
        0,698,700,3,110,55,0,699,694,1,0,0,0,699,698,1,0,0,0,700,99,1,0,
        0,0,701,702,5,115,0,0,702,707,3,102,51,0,703,704,5,6,0,0,704,706,
        3,102,51,0,705,703,1,0,0,0,706,709,1,0,0,0,707,705,1,0,0,0,707,708,
        1,0,0,0,708,101,1,0,0,0,709,707,1,0,0,0,710,711,7,13,0,0,711,103,
        1,0,0,0,712,713,5,119,0,0,713,714,3,58,29,0,714,715,5,15,0,0,715,
        716,3,30,15,0,716,105,1,0,0,0,717,718,5,120,0,0,718,719,3,58,29,
        0,719,720,5,15,0,0,720,724,3,108,54,0,721,722,5,121,0,0,722,725,
        5,255,0,0,723,725,3,62,31,0,724,721,1,0,0,0,724,723,1,0,0,0,725,
        726,1,0,0,0,726,724,1,0,0,0,726,727,1,0,0,0,727,107,1,0,0,0,728,
        729,7,14,0,0,729,109,1,0,0,0,730,731,5,120,0,0,731,732,3,60,30,0,
        732,111,1,0,0,0,733,734,5,127,0,0,734,735,3,58,29,0,735,736,5,15,
        0,0,736,739,3,30,15,0,737,740,3,114,57,0,738,740,3,62,31,0,739,737,
        1,0,0,0,739,738,1,0,0,0,740,741,1,0,0,0,741,739,1,0,0,0,741,742,
        1,0,0,0,742,113,1,0,0,0,743,744,5,128,0,0,744,750,5,255,0,0,745,
        746,5,129,0,0,746,750,5,255,0,0,747,748,5,130,0,0,748,750,3,110,
        55,0,749,743,1,0,0,0,749,745,1,0,0,0,749,747,1,0,0,0,750,115,1,0,
        0,0,751,752,5,131,0,0,752,755,3,58,29,0,753,756,3,118,59,0,754,756,
        3,62,31,0,755,753,1,0,0,0,755,754,1,0,0,0,756,757,1,0,0,0,757,755,
        1,0,0,0,757,758,1,0,0,0,758,117,1,0,0,0,759,760,5,132,0,0,760,761,
        5,133,0,0,761,801,5,255,0,0,762,763,5,134,0,0,763,801,7,15,0,0,764,
        765,5,136,0,0,765,801,7,16,0,0,766,767,5,137,0,0,767,768,5,84,0,
        0,768,801,3,30,15,0,769,770,5,137,0,0,770,771,5,138,0,0,771,801,
        5,139,0,0,772,773,5,140,0,0,773,801,3,120,60,0,774,775,5,141,0,0,
        775,776,5,84,0,0,776,801,3,120,60,0,777,778,5,142,0,0,778,783,3,
        60,30,0,779,780,5,6,0,0,780,782,3,60,30,0,781,779,1,0,0,0,782,785,
        1,0,0,0,783,781,1,0,0,0,783,784,1,0,0,0,784,801,1,0,0,0,785,783,
        1,0,0,0,786,792,5,143,0,0,787,788,5,255,0,0,788,789,5,11,0,0,789,
        793,3,24,12,0,790,793,3,110,55,0,791,793,5,57,0,0,792,787,1,0,0,
        0,792,790,1,0,0,0,792,791,1,0,0,0,793,801,1,0,0,0,794,795,5,144,
        0,0,795,798,5,101,0,0,796,797,5,145,0,0,797,799,5,146,0,0,798,796,
        1,0,0,0,798,799,1,0,0,0,799,801,1,0,0,0,800,759,1,0,0,0,800,762,
        1,0,0,0,800,764,1,0,0,0,800,766,1,0,0,0,800,769,1,0,0,0,800,772,
        1,0,0,0,800,774,1,0,0,0,800,777,1,0,0,0,800,786,1,0,0,0,800,794,
        1,0,0,0,801,119,1,0,0,0,802,815,5,57,0,0,803,804,5,120,0,0,804,805,
        5,147,0,0,805,815,3,60,30,0,806,811,3,30,15,0,807,808,5,6,0,0,808,
        810,3,30,15,0,809,807,1,0,0,0,810,813,1,0,0,0,811,809,1,0,0,0,811,
        812,1,0,0,0,812,815,1,0,0,0,813,811,1,0,0,0,814,802,1,0,0,0,814,
        803,1,0,0,0,814,806,1,0,0,0,815,121,1,0,0,0,816,817,5,148,0,0,817,
        818,3,58,29,0,818,819,5,84,0,0,819,823,3,30,15,0,820,822,3,62,31,
        0,821,820,1,0,0,0,822,825,1,0,0,0,823,821,1,0,0,0,823,824,1,0,0,
        0,824,826,1,0,0,0,825,823,1,0,0,0,826,830,5,8,0,0,827,829,3,126,
        63,0,828,827,1,0,0,0,829,832,1,0,0,0,830,828,1,0,0,0,830,831,1,0,
        0,0,831,833,1,0,0,0,832,830,1,0,0,0,833,834,5,9,0,0,834,123,1,0,
        0,0,835,836,5,149,0,0,836,840,3,58,29,0,837,839,3,62,31,0,838,837,
        1,0,0,0,839,842,1,0,0,0,840,838,1,0,0,0,840,841,1,0,0,0,841,843,
        1,0,0,0,842,840,1,0,0,0,843,848,5,8,0,0,844,847,3,122,61,0,845,847,
        3,124,62,0,846,844,1,0,0,0,846,845,1,0,0,0,847,850,1,0,0,0,848,846,
        1,0,0,0,848,849,1,0,0,0,849,851,1,0,0,0,850,848,1,0,0,0,851,852,
        5,9,0,0,852,125,1,0,0,0,853,854,5,150,0,0,854,855,3,58,29,0,855,
        856,5,84,0,0,856,860,3,30,15,0,857,859,3,62,31,0,858,857,1,0,0,0,
        859,862,1,0,0,0,860,858,1,0,0,0,860,861,1,0,0,0,861,863,1,0,0,0,
        862,860,1,0,0,0,863,867,5,8,0,0,864,866,3,126,63,0,865,864,1,0,0,
        0,866,869,1,0,0,0,867,865,1,0,0,0,867,868,1,0,0,0,868,870,1,0,0,
        0,869,867,1,0,0,0,870,871,5,9,0,0,871,920,1,0,0,0,872,873,5,151,
        0,0,873,874,3,58,29,0,874,875,5,69,0,0,875,879,5,4,0,0,876,878,3,
        62,31,0,877,876,1,0,0,0,878,881,1,0,0,0,879,877,1,0,0,0,879,880,
        1,0,0,0,880,882,1,0,0,0,881,879,1,0,0,0,882,886,5,8,0,0,883,885,
        3,128,64,0,884,883,1,0,0,0,885,888,1,0,0,0,886,884,1,0,0,0,886,887,
        1,0,0,0,887,889,1,0,0,0,888,886,1,0,0,0,889,890,5,9,0,0,890,920,
        1,0,0,0,891,892,5,149,0,0,892,896,3,58,29,0,893,895,3,62,31,0,894,
        893,1,0,0,0,895,898,1,0,0,0,896,894,1,0,0,0,896,897,1,0,0,0,897,
        899,1,0,0,0,898,896,1,0,0,0,899,903,5,8,0,0,900,902,3,126,63,0,901,
        900,1,0,0,0,902,905,1,0,0,0,903,901,1,0,0,0,903,904,1,0,0,0,904,
        906,1,0,0,0,905,903,1,0,0,0,906,907,5,9,0,0,907,920,1,0,0,0,908,
        909,5,152,0,0,909,910,5,84,0,0,910,914,3,30,15,0,911,913,3,62,31,
        0,912,911,1,0,0,0,913,916,1,0,0,0,914,912,1,0,0,0,914,915,1,0,0,
        0,915,920,1,0,0,0,916,914,1,0,0,0,917,918,5,153,0,0,918,920,3,60,
        30,0,919,853,1,0,0,0,919,872,1,0,0,0,919,891,1,0,0,0,919,908,1,0,
        0,0,919,917,1,0,0,0,920,127,1,0,0,0,921,922,5,154,0,0,922,923,3,
        58,29,0,923,924,5,84,0,0,924,928,3,30,15,0,925,927,3,62,31,0,926,
        925,1,0,0,0,927,930,1,0,0,0,928,926,1,0,0,0,928,929,1,0,0,0,929,
        931,1,0,0,0,930,928,1,0,0,0,931,935,5,8,0,0,932,934,3,126,63,0,933,
        932,1,0,0,0,934,937,1,0,0,0,935,933,1,0,0,0,935,936,1,0,0,0,936,
        938,1,0,0,0,937,935,1,0,0,0,938,939,5,9,0,0,939,129,1,0,0,0,940,
        941,5,155,0,0,941,942,3,58,29,0,942,943,5,15,0,0,943,944,3,60,30,
        0,944,945,7,7,0,0,945,946,3,60,30,0,946,131,1,0,0,0,947,948,5,156,
        0,0,948,954,3,58,29,0,949,950,5,15,0,0,950,951,3,60,30,0,951,952,
        5,78,0,0,952,953,3,60,30,0,953,955,1,0,0,0,954,949,1,0,0,0,954,955,
        1,0,0,0,955,960,1,0,0,0,956,959,3,134,67,0,957,959,3,62,31,0,958,
        956,1,0,0,0,958,957,1,0,0,0,959,962,1,0,0,0,960,958,1,0,0,0,960,
        961,1,0,0,0,961,133,1,0,0,0,962,960,1,0,0,0,963,989,3,88,44,0,964,
        965,5,157,0,0,965,966,3,40,20,0,966,967,5,150,0,0,967,968,3,38,19,
        0,968,989,1,0,0,0,969,970,5,48,0,0,970,989,3,58,29,0,971,972,5,158,
        0,0,972,975,5,159,0,0,973,974,5,160,0,0,974,976,3,60,30,0,975,973,
        1,0,0,0,975,976,1,0,0,0,976,989,1,0,0,0,977,978,5,161,0,0,978,979,
        3,38,19,0,979,980,5,73,0,0,980,983,3,58,29,0,981,982,5,160,0,0,982,
        984,3,60,30,0,983,981,1,0,0,0,983,984,1,0,0,0,984,989,1,0,0,0,985,
        986,7,17,0,0,986,987,5,84,0,0,987,989,3,98,49,0,988,963,1,0,0,0,
        988,964,1,0,0,0,988,969,1,0,0,0,988,971,1,0,0,0,988,977,1,0,0,0,
        988,985,1,0,0,0,989,135,1,0,0,0,990,991,5,162,0,0,991,996,3,58,29,
        0,992,995,3,138,69,0,993,995,3,62,31,0,994,992,1,0,0,0,994,993,1,
        0,0,0,995,998,1,0,0,0,996,994,1,0,0,0,996,997,1,0,0,0,997,137,1,
        0,0,0,998,996,1,0,0,0,999,1009,3,88,44,0,1000,1001,5,163,0,0,1001,
        1002,5,138,0,0,1002,1009,3,58,29,0,1003,1004,5,49,0,0,1004,1009,
        7,18,0,0,1005,1006,7,17,0,0,1006,1007,5,84,0,0,1007,1009,3,98,49,
        0,1008,999,1,0,0,0,1008,1000,1,0,0,0,1008,1003,1,0,0,0,1008,1005,
        1,0,0,0,1009,139,1,0,0,0,1010,1011,5,164,0,0,1011,1012,3,58,29,0,
        1012,1013,5,15,0,0,1013,1014,3,60,30,0,1014,1015,5,51,0,0,1015,1016,
        5,84,0,0,1016,1021,3,102,51,0,1017,1018,5,6,0,0,1018,1020,3,102,
        51,0,1019,1017,1,0,0,0,1020,1023,1,0,0,0,1021,1019,1,0,0,0,1021,
        1022,1,0,0,0,1022,141,1,0,0,0,1023,1021,1,0,0,0,1024,1025,5,99,0,
        0,1025,1026,5,69,0,0,1026,1027,3,58,29,0,1027,1028,5,15,0,0,1028,
        1033,3,60,30,0,1029,1030,5,6,0,0,1030,1032,3,60,30,0,1031,1029,1,
        0,0,0,1032,1035,1,0,0,0,1033,1031,1,0,0,0,1033,1034,1,0,0,0,1034,
        143,1,0,0,0,1035,1033,1,0,0,0,1036,1038,3,146,73,0,1037,1036,1,0,
        0,0,1038,1041,1,0,0,0,1039,1037,1,0,0,0,1039,1040,1,0,0,0,1040,1042,
        1,0,0,0,1041,1039,1,0,0,0,1042,1043,5,0,0,1,1043,145,1,0,0,0,1044,
        1045,5,165,0,0,1045,1049,3,58,29,0,1046,1048,3,148,74,0,1047,1046,
        1,0,0,0,1048,1051,1,0,0,0,1049,1047,1,0,0,0,1049,1050,1,0,0,0,1050,
        147,1,0,0,0,1051,1049,1,0,0,0,1052,1053,5,252,0,0,1053,1054,3,52,
        26,0,1054,1055,5,11,0,0,1055,1056,3,24,12,0,1056,1068,1,0,0,0,1057,
        1058,5,252,0,0,1058,1068,5,255,0,0,1059,1060,5,252,0,0,1060,1068,
        7,19,0,0,1061,1062,7,20,0,0,1062,1068,3,150,75,0,1063,1064,5,252,
        0,0,1064,1068,3,152,76,0,1065,1066,5,252,0,0,1066,1068,5,57,0,0,
        1067,1052,1,0,0,0,1067,1057,1,0,0,0,1067,1059,1,0,0,0,1067,1061,
        1,0,0,0,1067,1063,1,0,0,0,1067,1065,1,0,0,0,1068,149,1,0,0,0,1069,
        1081,5,255,0,0,1070,1071,5,252,0,0,1071,1072,5,252,0,0,1072,1077,
        5,252,0,0,1073,1074,5,6,0,0,1074,1076,5,252,0,0,1075,1073,1,0,0,
        0,1076,1079,1,0,0,0,1077,1075,1,0,0,0,1077,1078,1,0,0,0,1078,1081,
        1,0,0,0,1079,1077,1,0,0,0,1080,1069,1,0,0,0,1080,1070,1,0,0,0,1081,
        151,1,0,0,0,1082,1083,5,166,0,0,1083,1092,5,8,0,0,1084,1089,3,154,
        77,0,1085,1086,5,6,0,0,1086,1088,3,154,77,0,1087,1085,1,0,0,0,1088,
        1091,1,0,0,0,1089,1087,1,0,0,0,1089,1090,1,0,0,0,1090,1093,1,0,0,
        0,1091,1089,1,0,0,0,1092,1084,1,0,0,0,1092,1093,1,0,0,0,1093,1094,
        1,0,0,0,1094,1095,5,9,0,0,1095,153,1,0,0,0,1096,1097,8,21,0,0,1097,
        1098,5,15,0,0,1098,1099,3,156,78,0,1099,155,1,0,0,0,1100,1102,5,
        252,0,0,1101,1103,7,22,0,0,1102,1101,1,0,0,0,1102,1103,1,0,0,0,1103,
        1105,1,0,0,0,1104,1106,5,255,0,0,1105,1104,1,0,0,0,1105,1106,1,0,
        0,0,1106,1128,1,0,0,0,1107,1128,5,255,0,0,1108,1128,7,19,0,0,1109,
        1111,5,168,0,0,1110,1109,1,0,0,0,1110,1111,1,0,0,0,1111,1112,1,0,
        0,0,1112,1128,3,38,19,0,1113,1128,3,152,76,0,1114,1123,5,8,0,0,1115,
        1120,3,156,78,0,1116,1117,5,6,0,0,1117,1119,3,156,78,0,1118,1116,
        1,0,0,0,1119,1122,1,0,0,0,1120,1118,1,0,0,0,1120,1121,1,0,0,0,1121,
        1124,1,0,0,0,1122,1120,1,0,0,0,1123,1115,1,0,0,0,1123,1124,1,0,0,
        0,1124,1125,1,0,0,0,1125,1128,5,9,0,0,1126,1128,7,23,0,0,1127,1100,
        1,0,0,0,1127,1107,1,0,0,0,1127,1108,1,0,0,0,1127,1110,1,0,0,0,1127,
        1113,1,0,0,0,1127,1114,1,0,0,0,1127,1126,1,0,0,0,1128,157,1,0,0,
        0,1129,1130,7,24,0,0,1130,159,1,0,0,0,1131,1132,7,25,0,0,1132,161,
        1,0,0,0,1133,1134,7,26,0,0,1134,163,1,0,0,0,117,168,171,174,180,
        182,198,206,215,222,229,239,246,259,268,275,278,284,290,294,304,
        312,332,346,348,359,369,380,385,394,400,407,421,427,435,449,460,
        463,466,481,498,500,515,521,523,538,550,556,560,562,572,588,604,
        616,624,635,638,649,653,662,664,687,690,692,699,707,724,726,739,
        741,749,755,757,783,792,798,800,811,814,823,830,840,846,848,860,
        867,879,886,896,903,914,919,928,935,954,958,960,975,983,988,994,
        996,1008,1021,1033,1039,1049,1067,1077,1080,1089,1092,1102,1105,
        1110,1120,1123,1127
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
