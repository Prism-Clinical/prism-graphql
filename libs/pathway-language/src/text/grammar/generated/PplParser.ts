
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
    public static readonly IDENTIFIER = 256;
    public static readonly DELIMITEDIDENTIFIER = 257;
    public static readonly QUOTEDIDENTIFIER = 258;
    public static readonly STRING = 259;
    public static readonly NUMBER = 260;
    public static readonly DATE = 261;
    public static readonly DATETIME = 262;
    public static readonly TIME = 263;
    public static readonly WS = 264;
    public static readonly COMMENT = 265;
    public static readonly LINE_COMMENT = 266;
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
    public static readonly RULE_conditionList = 62;
    public static readonly RULE_rootDeclaration = 63;
    public static readonly RULE_rootGroup = 64;
    public static readonly RULE_nodeItem = 65;
    public static readonly RULE_optionDeclaration = 66;
    public static readonly RULE_sequenceDeclaration = 67;
    public static readonly RULE_readingDeclaration = 68;
    public static readonly RULE_readingClause = 69;
    public static readonly RULE_eventDeclaration = 70;
    public static readonly RULE_eventClause = 71;
    public static readonly RULE_knownDeclaration = 72;
    public static readonly RULE_onlyOneDeclaration = 73;
    public static readonly RULE_caseFile = 74;
    public static readonly RULE_caseDefinition = 75;
    public static readonly RULE_caseStatement = 76;
    public static readonly RULE_caseBinding = 77;
    public static readonly RULE_caseTuple = 78;
    public static readonly RULE_caseField = 79;
    public static readonly RULE_caseValue = 80;
    public static readonly RULE_reservedWord = 81;
    public static readonly RULE_keywordIdentifier = 82;
    public static readonly RULE_rejectedSymbol = 83;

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
        "'overrides'", "'safety'", "'review'", "'with'", "'patient'", "'dose'", 
        "'route'", "'note'", "'list'", "'root'", "'group'", "'step'", "'choice'", 
        "'stop'", "'recommend'", "'option'", "'sequence'", "'reading'", 
        "'unit'", "'advances'", "'daily'", "'while'", "'reaches'", "'event'", 
        "'dated'", "'known'", "'case'", "'Tuple'", "'null'", "'-'", "'aggregate'", 
        "'all'", "'as'", "'between'", "'cast'", "'Code'", "'collapse'", 
        "'Concept'", "'convert'", "'difference'", "'distinct'", "'duration'", 
        "'else'", "'exists'", "'expand'", "'flatten'", "'if'", "'included in'", 
        "'is'", "'let'", "'List'", "'maximum'", "'minimum'", "'occurs'", 
        "'on or'", "'or on'", "'per'", "'point'", "'properly'", "'return'", 
        "'singleton'", "'sort'", "'such that'", "'then'", "'without'", "'asc'", 
        "'ascending'", "'code'", "'codesystems'", "'contains'", "'context'", 
        "'date'", "'default'", "'desc'", "'descending'", "'display'", "'div'", 
        "'end'", "'except'", "'fluent'", "'function'", "'implies'", "'includes'", 
        "'intersect'", "'meets'", "'mod'", "'or after'", "'or before'", 
        "'or less'", "'or more'", "'overlaps'", "'parameter'", "'predecessor'", 
        "'private'", "'public'", "'start'", "'starting'", "'successor'", 
        "'time'", "'timezone'", "'timezoneoffset'", "'union'", "'using'", 
        "'where'", "'width'", "'xor'", "'!='", "'~'", "'!~'", "'+'", "'*'", 
        "'/'", "'^'"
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
        null, null, null, "IDENTIFIER", "DELIMITEDIDENTIFIER", "QUOTEDIDENTIFIER", 
        "STRING", "NUMBER", "DATE", "DATETIME", "TIME", "WS", "COMMENT", 
        "LINE_COMMENT"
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
        "doseAmount", "conditionList", "rootDeclaration", "rootGroup", "nodeItem", 
        "optionDeclaration", "sequenceDeclaration", "readingDeclaration", 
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
            this.state = 168;
            this.match(PplParser.T__0);
            this.state = 169;
            this.match(PplParser.NUMBER);
            this.state = 172;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__9:
                {
                this.state = 170;
                this.libraryDefinition();
                }
                break;
            case PplParser.T__2:
                {
                this.state = 171;
                this.partDefinition();
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
            this.state = 175;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 2) {
                {
                this.state = 174;
                this.match(PplParser.T__1);
                }
            }

            this.state = 178;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 53) {
                {
                this.state = 177;
                this.rationaleClause();
                }
            }

            this.state = 186;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 217248) !== 0) || ((((_la - 54)) & ~0x1F) === 0 && ((1 << (_la - 54)) & 268452355) !== 0) || ((((_la - 99)) & ~0x1F) === 0 && ((1 << (_la - 99)) & 271581185) !== 0) || ((((_la - 131)) & ~0x1F) === 0 && ((1 << (_la - 131)) & 811597825) !== 0) || _la === 166 || _la === 168) {
                {
                this.state = 184;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__4:
                    {
                    this.state = 180;
                    this.partsDeclaration();
                    }
                    break;
                case PplParser.T__11:
                    {
                    this.state = 181;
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
                case PplParser.T__151:
                case PplParser.T__152:
                case PplParser.T__158:
                case PplParser.T__159:
                case PplParser.T__165:
                case PplParser.T__167:
                    {
                    this.state = 182;
                    this.statement();
                    }
                    break;
                case PplParser.T__6:
                    {
                    this.state = 183;
                    this.definitionsSection();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 188;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 189;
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
            this.state = 191;
            this.match(PplParser.T__2);
            this.state = 192;
            this.identifier();
            this.state = 193;
            this.match(PplParser.T__3);
            this.state = 194;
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
            this.state = 196;
            this.match(PplParser.T__4);
            this.state = 197;
            this.identifier();
            this.state = 202;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 6) {
                {
                {
                this.state = 198;
                this.match(PplParser.T__5);
                this.state = 199;
                this.identifier();
                }
                }
                this.state = 204;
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
            this.state = 205;
            this.match(PplParser.T__6);
            this.state = 206;
            this.match(PplParser.T__7);
            this.state = 210;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 212992) !== 0) || ((((_la - 54)) & ~0x1F) === 0 && ((1 << (_la - 54)) & 268452355) !== 0) || ((((_la - 99)) & ~0x1F) === 0 && ((1 << (_la - 99)) & 271581185) !== 0) || ((((_la - 131)) & ~0x1F) === 0 && ((1 << (_la - 131)) & 811597825) !== 0) || _la === 166 || _la === 168) {
                {
                {
                this.state = 207;
                this.statement();
                }
                }
                this.state = 212;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 213;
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
            this.state = 282;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__13:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 215;
                this.codesystemDefinition();
                this.state = 219;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 216;
                    this.annotation();
                    }
                    }
                    this.state = 221;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__15:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 222;
                this.valuesetDefinition();
                this.state = 226;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 223;
                    this.annotation();
                    }
                    }
                    this.state = 228;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__53:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 229;
                this.expansionDeclaration();
                this.state = 233;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 230;
                    this.annotation();
                    }
                    }
                    this.state = 235;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__62:
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 236;
                this.citationDeclaration();
                }
                break;
            case PplParser.T__67:
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 237;
                this.periodDeclaration();
                }
                break;
            case PplParser.T__81:
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 238;
                this.evidenceDeclaration();
                }
                break;
            case PplParser.T__118:
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 239;
                this.applicabilityDeclaration();
                this.state = 243;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 240;
                    this.annotation();
                    }
                    }
                    this.state = 245;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__16:
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 246;
                this.expressionDefinition();
                this.state = 250;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 247;
                    this.annotation();
                    }
                    }
                    this.state = 252;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__119:
                this.enterOuterAlt(localContext, 9);
                {
                this.state = 253;
                this.undecidedDeclaration();
                }
                break;
            case PplParser.T__126:
                this.enterOuterAlt(localContext, 10);
                {
                this.state = 254;
                this.findingDeclaration();
                }
                break;
            case PplParser.T__130:
                this.enterOuterAlt(localContext, 11);
                {
                this.state = 255;
                this.recommendationDeclaration();
                }
                break;
            case PplParser.T__54:
                this.enterOuterAlt(localContext, 12);
                {
                this.state = 256;
                this.coversDeclaration();
                }
                break;
            case PplParser.T__151:
                this.enterOuterAlt(localContext, 13);
                {
                this.state = 257;
                this.rootDeclaration();
                }
                break;
            case PplParser.T__152:
                this.enterOuterAlt(localContext, 14);
                {
                this.state = 258;
                this.rootGroup();
                }
                break;
            case PplParser.T__158:
                this.enterOuterAlt(localContext, 15);
                {
                this.state = 259;
                this.sequenceDeclaration();
                this.state = 263;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 260;
                    this.annotation();
                    }
                    }
                    this.state = 265;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__159:
                this.enterOuterAlt(localContext, 16);
                {
                this.state = 266;
                this.readingDeclaration();
                }
                break;
            case PplParser.T__165:
                this.enterOuterAlt(localContext, 17);
                {
                this.state = 267;
                this.eventDeclaration();
                }
                break;
            case PplParser.T__167:
                this.enterOuterAlt(localContext, 18);
                {
                this.state = 268;
                this.knownDeclaration();
                this.state = 272;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 269;
                    this.annotation();
                    }
                    }
                    this.state = 274;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__98:
                this.enterOuterAlt(localContext, 19);
                {
                this.state = 275;
                this.onlyOneDeclaration();
                this.state = 279;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 276;
                    this.annotation();
                    }
                    }
                    this.state = 281;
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
            this.state = 284;
            this.match(PplParser.T__9);
            this.state = 285;
            this.qualifiedIdentifier();
            this.state = 288;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 11) {
                {
                this.state = 286;
                this.match(PplParser.T__10);
                this.state = 287;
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
            this.state = 290;
            this.match(PplParser.T__11);
            this.state = 291;
            this.qualifiedIdentifier();
            this.state = 294;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 11) {
                {
                this.state = 292;
                this.match(PplParser.T__10);
                this.state = 293;
                this.versionSpecifier();
                }
            }

            this.state = 298;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 13) {
                {
                this.state = 296;
                this.match(PplParser.T__12);
                this.state = 297;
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
            this.state = 300;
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
            this.state = 302;
            this.match(PplParser.T__13);
            this.state = 303;
            this.identifier();
            this.state = 304;
            this.match(PplParser.T__14);
            this.state = 305;
            this.codesystemId();
            this.state = 308;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 11) {
                {
                this.state = 306;
                this.match(PplParser.T__10);
                this.state = 307;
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
            this.state = 310;
            this.match(PplParser.T__15);
            this.state = 311;
            this.identifier();
            this.state = 312;
            this.match(PplParser.T__14);
            this.state = 313;
            this.valuesetId();
            this.state = 316;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 11) {
                {
                this.state = 314;
                this.match(PplParser.T__10);
                this.state = 315;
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
    public valuesetId(): ValuesetIdContext {
        let localContext = new ValuesetIdContext(this.context, this.state);
        this.enterRule(localContext, 22, PplParser.RULE_valuesetId);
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
    public versionSpecifier(): VersionSpecifierContext {
        let localContext = new VersionSpecifierContext(this.context, this.state);
        this.enterRule(localContext, 24, PplParser.RULE_versionSpecifier);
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
    public codeId(): CodeIdContext {
        let localContext = new CodeIdContext(this.context, this.state);
        this.enterRule(localContext, 26, PplParser.RULE_codeId);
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
    public expressionDefinition(): ExpressionDefinitionContext {
        let localContext = new ExpressionDefinitionContext(this.context, this.state);
        this.enterRule(localContext, 28, PplParser.RULE_expressionDefinition);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 326;
            this.match(PplParser.T__16);
            this.state = 327;
            this.identifier();
            this.state = 328;
            this.match(PplParser.T__14);
            this.state = 329;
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
            this.state = 336;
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

                this.state = 332;
                this.expressionTerm(0);
                }
                break;
            case PplParser.T__17:
                {
                localContext = new NotExpressionContext(localContext);
                this.context = localContext;
                previousContext = localContext;
                this.state = 333;
                this.match(PplParser.T__17);
                this.state = 334;
                this.expression(6);
                }
                break;
            case PplParser.T__119:
                {
                localContext = new UndecidedExpressionContext(localContext);
                this.context = localContext;
                previousContext = localContext;
                this.state = 335;
                this.undecidedReference();
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
            this.context!.stop = this.tokenStream.LT(-1);
            this.state = 352;
            this.errorHandler.sync(this);
            alternative = this.interpreter.adaptivePredict(this.tokenStream, 23, this.context);
            while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                if (alternative === 1) {
                    if (this.parseListeners != null) {
                        this.triggerExitRuleEvent();
                    }
                    previousContext = localContext;
                    {
                    this.state = 350;
                    this.errorHandler.sync(this);
                    switch (this.interpreter.adaptivePredict(this.tokenStream, 22, this.context) ) {
                    case 1:
                        {
                        localContext = new InequalityExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 338;
                        if (!(this.precpred(this.context, 5))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 5)");
                        }
                        this.state = 339;
                        _la = this.tokenStream.LA(1);
                        if(!((((_la) & ~0x1F) === 0 && ((1 << _la) & 7864320) !== 0))) {
                        this.errorHandler.recoverInline(this);
                        }
                        else {
                            this.errorHandler.reportMatch(this);
                            this.consume();
                        }
                        this.state = 340;
                        this.expression(6);
                        }
                        break;
                    case 2:
                        {
                        localContext = new MembershipExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 341;
                        if (!(this.precpred(this.context, 4))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 4)");
                        }
                        this.state = 342;
                        this.match(PplParser.T__22);
                        this.state = 343;
                        this.expression(5);
                        }
                        break;
                    case 3:
                        {
                        localContext = new AndExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 344;
                        if (!(this.precpred(this.context, 3))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 3)");
                        }
                        this.state = 345;
                        this.match(PplParser.T__23);
                        this.state = 346;
                        this.expression(4);
                        }
                        break;
                    case 4:
                        {
                        localContext = new OrExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 347;
                        if (!(this.precpred(this.context, 2))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 2)");
                        }
                        this.state = 348;
                        this.match(PplParser.T__24);
                        this.state = 349;
                        this.expression(3);
                        }
                        break;
                    }
                    }
                }
                this.state = 354;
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

            this.state = 356;
            this.term();
            }
            this.context!.stop = this.tokenStream.LT(-1);
            this.state = 363;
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
                    this.state = 358;
                    if (!(this.precpred(this.context, 1))) {
                        throw this.createFailedPredicateException("this.precpred(this.context, 1)");
                    }
                    this.state = 359;
                    this.match(PplParser.T__25);
                    this.state = 360;
                    this.qualifiedInvocation();
                    }
                    }
                }
                this.state = 365;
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
            this.state = 373;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
                localContext = new InvocationTermContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 366;
                this.invocation();
                }
                break;
            case PplParser.T__49:
            case PplParser.T__50:
            case PplParser.NUMBER:
                localContext = new LiteralTermContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 367;
                this.literal();
                }
                break;
            case PplParser.T__28:
                localContext = new IntervalSelectorTermContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 368;
                this.intervalSelector();
                }
                break;
            case PplParser.T__26:
                localContext = new ParenthesizedTermContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 369;
                this.match(PplParser.T__26);
                this.state = 370;
                this.expression(0);
                this.state = 371;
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
            this.state = 375;
            this.match(PplParser.T__28);
            this.state = 376;
            _la = this.tokenStream.LA(1);
            if(!(_la === 27 || _la === 30)) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            this.state = 377;
            this.expression(0);
            this.state = 378;
            this.match(PplParser.T__5);
            this.state = 379;
            this.expression(0);
            this.state = 380;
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
            this.state = 382;
            this.match(PplParser.NUMBER);
            this.state = 384;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 26, this.context) ) {
            case 1:
                {
                this.state = 383;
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
            this.state = 389;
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
                this.state = 386;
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
                this.state = 387;
                this.pluralDateTimePrecision();
                }
                break;
            case PplParser.STRING:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 388;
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
            this.state = 391;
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
            this.state = 393;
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
            this.state = 398;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
                {
                this.state = 395;
                this.referentialIdentifier();
                }
                break;
            case PplParser.T__47:
                {
                this.state = 396;
                this.match(PplParser.T__47);
                }
                break;
            case PplParser.T__48:
                {
                this.state = 397;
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
            this.state = 400;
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
            this.state = 404;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__49:
            case PplParser.T__50:
                localContext = new BooleanLiteralContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 402;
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
                this.state = 403;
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
            this.state = 411;
            this.errorHandler.sync(this);
            alternative = this.interpreter.adaptivePredict(this.tokenStream, 30, this.context);
            while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                if (alternative === 1) {
                    {
                    {
                    this.state = 406;
                    this.qualifier();
                    this.state = 407;
                    this.match(PplParser.T__25);
                    }
                    }
                }
                this.state = 413;
                this.errorHandler.sync(this);
                alternative = this.interpreter.adaptivePredict(this.tokenStream, 30, this.context);
            }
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
    public qualifier(): QualifierContext {
        let localContext = new QualifierContext(this.context, this.state);
        this.enterRule(localContext, 54, PplParser.RULE_qualifier);
        try {
            this.enterOuterAlt(localContext, 1);
            {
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
    public referentialIdentifier(): ReferentialIdentifierContext {
        let localContext = new ReferentialIdentifierContext(this.context, this.state);
        this.enterRule(localContext, 56, PplParser.RULE_referentialIdentifier);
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
    public identifier(): IdentifierContext {
        let localContext = new IdentifierContext(this.context, this.state);
        this.enterRule(localContext, 58, PplParser.RULE_identifier);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 420;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 256)) & ~0x1F) === 0 && ((1 << (_la - 256)) & 7) !== 0))) {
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
            this.state = 425;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 31, this.context) ) {
            case 1:
                {
                this.state = 422;
                this.identifier();
                this.state = 423;
                this.match(PplParser.T__25);
                }
                break;
            }
            this.state = 427;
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
            this.state = 431;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__51:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 429;
                this.citesClause();
                }
                break;
            case PplParser.T__52:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 430;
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
            this.state = 433;
            this.match(PplParser.T__51);
            this.state = 434;
            this.reference();
            this.state = 439;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 6) {
                {
                {
                this.state = 435;
                this.match(PplParser.T__5);
                this.state = 436;
                this.reference();
                }
                }
                this.state = 441;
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
            this.state = 442;
            this.match(PplParser.T__52);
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
    public expansionDeclaration(): ExpansionDeclarationContext {
        let localContext = new ExpansionDeclarationContext(this.context, this.state);
        this.enterRule(localContext, 68, PplParser.RULE_expansionDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 445;
            this.match(PplParser.T__53);
            this.state = 446;
            this.reference();
            this.state = 447;
            this.match(PplParser.T__54);
            this.state = 448;
            this.reference();
            this.state = 453;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 6) {
                {
                {
                this.state = 449;
                this.match(PplParser.T__5);
                this.state = 450;
                this.reference();
                }
                }
                this.state = 455;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 456;
            this.match(PplParser.T__55);
            this.state = 470;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__56:
                {
                this.state = 457;
                this.match(PplParser.T__56);
                }
                break;
            case PplParser.T__7:
                {
                this.state = 458;
                this.match(PplParser.T__7);
                this.state = 467;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 259) {
                    {
                    this.state = 459;
                    this.expansionCode();
                    this.state = 464;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                    while (_la === 6) {
                        {
                        {
                        this.state = 460;
                        this.match(PplParser.T__5);
                        this.state = 461;
                        this.expansionCode();
                        }
                        }
                        this.state = 466;
                        this.errorHandler.sync(this);
                        _la = this.tokenStream.LA(1);
                    }
                    }
                }

                this.state = 469;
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
            this.state = 472;
            this.codeId();
            this.state = 473;
            this.match(PplParser.T__57);
            this.state = 474;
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
            this.state = 476;
            this.match(PplParser.T__54);
            this.state = 477;
            this.match(PplParser.STRING);
            this.state = 478;
            this.match(PplParser.T__58);
            this.state = 479;
            this.match(PplParser.NUMBER);
            this.state = 480;
            this.match(PplParser.T__59);
            this.state = 481;
            this.match(PplParser.NUMBER);
            this.state = 485;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 18) {
                {
                {
                this.state = 482;
                this.notARule();
                }
                }
                this.state = 487;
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
            this.state = 488;
            this.match(PplParser.T__17);
            this.state = 489;
            this.match(PplParser.T__60);
            this.state = 490;
            this.match(PplParser.T__61);
            this.state = 491;
            this.match(PplParser.T__58);
            this.state = 492;
            this.match(PplParser.NUMBER);
            this.state = 493;
            this.match(PplParser.T__59);
            this.state = 494;
            this.match(PplParser.NUMBER);
            this.state = 495;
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
            this.state = 497;
            this.match(PplParser.T__62);
            this.state = 498;
            this.identifier();
            this.state = 499;
            this.citationClause();
            this.state = 504;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 52)) & ~0x1F) === 0 && ((1 << (_la - 52)) & 28803) !== 0)) {
                {
                this.state = 502;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__58:
                case PplParser.T__63:
                case PplParser.T__64:
                case PplParser.T__65:
                    {
                    this.state = 500;
                    this.citationClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 501;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 506;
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
            this.state = 519;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__63:
                localContext = new CitationFileContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 507;
                this.match(PplParser.T__63);
                this.state = 508;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__64:
                localContext = new CitationSha256Context(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 509;
                this.match(PplParser.T__64);
                this.state = 510;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__58:
                localContext = new CitationLinesContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 511;
                this.match(PplParser.T__58);
                this.state = 512;
                this.match(PplParser.NUMBER);
                this.state = 513;
                this.match(PplParser.T__59);
                this.state = 514;
                this.match(PplParser.NUMBER);
                }
                break;
            case PplParser.T__65:
                localContext = new CitationQuoteContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 515;
                this.match(PplParser.T__65);
                this.state = 516;
                this.match(PplParser.T__66);
                this.state = 517;
                this.match(PplParser.NUMBER);
                this.state = 518;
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
            this.state = 521;
            this.match(PplParser.T__67);
            this.state = 522;
            this.identifier();
            this.state = 527;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 52)) & ~0x1F) === 0 && ((1 << (_la - 52)) & 319946755) !== 0)) {
                {
                this.state = 525;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__68:
                case PplParser.T__71:
                case PplParser.T__75:
                case PplParser.T__76:
                case PplParser.T__79:
                    {
                    this.state = 523;
                    this.periodClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 524;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 529;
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
            this.state = 554;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__68:
                localContext = new PeriodOneForEachContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 530;
                this.match(PplParser.T__68);
                this.state = 531;
                this.match(PplParser.T__69);
                this.state = 532;
                this.match(PplParser.T__70);
                this.state = 533;
                this.identifier();
                }
                break;
            case PplParser.T__71:
                localContext = new PeriodStartsContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 534;
                this.match(PplParser.T__71);
                this.state = 542;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__72:
                    {
                    this.state = 535;
                    this.match(PplParser.T__72);
                    }
                    break;
                case PplParser.NUMBER:
                    {
                    this.state = 536;
                    this.quantity();
                    this.state = 537;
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
                    this.state = 539;
                    this.identifier();
                    this.state = 540;
                    this.match(PplParser.T__73);
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                this.state = 544;
                this.reference();
                }
                break;
            case PplParser.T__75:
                localContext = new PeriodEndsContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 545;
                this.match(PplParser.T__75);
                this.state = 546;
                this.match(PplParser.T__72);
                this.state = 547;
                this.reference();
                }
                break;
            case PplParser.T__76:
                localContext = new PeriodLastsContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 548;
                this.match(PplParser.T__76);
                this.state = 549;
                this.match(PplParser.T__77);
                this.state = 550;
                this.match(PplParser.T__78);
                this.state = 551;
                this.quantity();
                }
                break;
            case PplParser.T__79:
                localContext = new PeriodCheckVisitsContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 552;
                this.match(PplParser.T__79);
                this.state = 553;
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
            this.state = 556;
            this.match(PplParser.T__81);
            this.state = 557;
            this.identifier();
            this.state = 560;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 15) {
                {
                this.state = 558;
                this.match(PplParser.T__14);
                this.state = 559;
                this.undecidedReference();
                }
            }

            this.state = 566;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 18 || ((((_la - 52)) & ~0x1F) === 0 && ((1 << (_la - 52)) & 2147483651) !== 0) || ((((_la - 85)) & ~0x1F) === 0 && ((1 << (_la - 85)) & 296703) !== 0)) {
                {
                this.state = 564;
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
                    this.state = 562;
                    this.evidenceClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 563;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 568;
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
            this.state = 576;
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
                this.state = 569;
                this.selectionClause();
                }
                break;
            case PplParser.T__82:
                localContext = new EvidenceEstablishedContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 570;
                this.match(PplParser.T__82);
                this.state = 571;
                this.match(PplParser.T__83);
                this.state = 572;
                this.criterion();
                }
                break;
            case PplParser.T__84:
                localContext = new EvidenceRefutedContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 573;
                this.match(PplParser.T__84);
                this.state = 574;
                this.match(PplParser.T__83);
                this.state = 575;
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
            this.state = 668;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__85:
                localContext = new SelectPolicyContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 578;
                this.match(PplParser.T__85);
                this.state = 579;
                this.match(PplParser.STRING);
                this.state = 580;
                this.match(PplParser.T__10);
                this.state = 581;
                this.versionSpecifier();
                }
                break;
            case PplParser.T__86:
                localContext = new SelectRecordsContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 582;
                this.match(PplParser.T__86);
                this.state = 583;
                this.match(PplParser.STRING);
                this.state = 584;
                this.match(PplParser.T__10);
                this.state = 585;
                this.versionSpecifier();
                }
                break;
            case PplParser.T__87:
                localContext = new SelectSourcesContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 586;
                this.match(PplParser.T__87);
                this.state = 587;
                this.match(PplParser.STRING);
                this.state = 592;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 588;
                    this.match(PplParser.T__5);
                    this.state = 589;
                    this.match(PplParser.STRING);
                    }
                    }
                    this.state = 594;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__88:
                localContext = new SelectConceptContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 595;
                this.match(PplParser.T__88);
                this.state = 596;
                this.match(PplParser.T__22);
                this.state = 597;
                this.reference();
                }
                break;
            case PplParser.T__89:
                localContext = new SelectCorrectionsContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 598;
                this.match(PplParser.T__89);
                this.state = 599;
                this.match(PplParser.STRING);
                this.state = 600;
                this.match(PplParser.T__10);
                this.state = 601;
                this.versionSpecifier();
                }
                break;
            case PplParser.T__90:
                localContext = new SelectAdmitContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 602;
                this.match(PplParser.T__90);
                this.state = 603;
                this.admitRule();
                this.state = 608;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 604;
                    this.match(PplParser.T__5);
                    this.state = 605;
                    this.admitRule();
                    }
                    }
                    this.state = 610;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__91:
                localContext = new SelectCurrentContext(localContext);
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 611;
                this.match(PplParser.T__91);
                this.state = 612;
                this.match(PplParser.T__92);
                this.state = 613;
                this.quantity();
                }
                break;
            case PplParser.T__93:
                localContext = new SelectCountsFromContext(localContext);
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 614;
                this.match(PplParser.T__93);
                this.state = 615;
                this.match(PplParser.T__57);
                this.state = 616;
                this.quantity();
                this.state = 617;
                this.match(PplParser.T__74);
                this.state = 618;
                this.reference();
                this.state = 620;
                this.errorHandler.sync(this);
                switch (this.interpreter.adaptivePredict(this.tokenStream, 52, this.context) ) {
                case 1:
                    {
                    this.state = 619;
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
                this.state = 622;
                this.match(PplParser.T__17);
                this.state = 623;
                this.match(PplParser.T__92);
                this.state = 624;
                this.quantity();
                this.state = 625;
                this.match(PplParser.T__74);
                this.state = 626;
                this.reference();
                this.state = 628;
                this.errorHandler.sync(this);
                switch (this.interpreter.adaptivePredict(this.tokenStream, 53, this.context) ) {
                case 1:
                    {
                    this.state = 627;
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
                this.state = 630;
                this.match(PplParser.T__94);
                this.state = 631;
                _la = this.tokenStream.LA(1);
                if(!(((((_la - 96)) & ~0x1F) === 0 && ((1 << (_la - 96)) & 7) !== 0))) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 642;
                this.errorHandler.sync(this);
                switch (this.interpreter.adaptivePredict(this.tokenStream, 55, this.context) ) {
                case 1:
                    {
                    this.state = 632;
                    this.match(PplParser.T__98);
                    this.state = 633;
                    this.match(PplParser.T__83);
                    this.state = 634;
                    this.usePair();
                    this.state = 639;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                    while (_la === 6) {
                        {
                        {
                        this.state = 635;
                        this.match(PplParser.T__5);
                        this.state = 636;
                        this.usePair();
                        }
                        }
                        this.state = 641;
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
                this.state = 644;
                this.match(PplParser.T__99);
                this.state = 645;
                this.match(PplParser.T__100);
                this.state = 646;
                this.match(PplParser.STRING);
                this.state = 647;
                this.match(PplParser.T__101);
                this.state = 648;
                this.match(PplParser.STRING);
                this.state = 653;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 649;
                    this.match(PplParser.T__5);
                    this.state = 650;
                    this.match(PplParser.STRING);
                    }
                    }
                    this.state = 655;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 657;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 115) {
                    {
                    this.state = 656;
                    this.settlesClause();
                    }
                }

                }
                break;
            case PplParser.T__102:
                localContext = new SelectDuringContext(localContext);
                this.enterOuterAlt(localContext, 12);
                {
                this.state = 659;
                this.match(PplParser.T__102);
                this.state = 660;
                _la = this.tokenStream.LA(1);
                if(!(_la === 92 || _la === 104)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 661;
                this.reference();
                this.state = 666;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 105) {
                    {
                    this.state = 662;
                    this.match(PplParser.T__104);
                    this.state = 663;
                    this.quantity();
                    this.state = 664;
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
            this.state = 670;
            this.match(PplParser.T__93);
            this.state = 671;
            this.match(PplParser.T__83);
            this.state = 672;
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
            this.state = 674;
            this.useClass();
            this.state = 675;
            this.match(PplParser.T__106);
            this.state = 676;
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
            this.state = 678;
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
            this.state = 696;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__108:
                localContext = new AdmitEpisodeContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 680;
                this.match(PplParser.T__108);
                this.state = 681;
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
                this.state = 682;
                this.match(PplParser.T__111);
                this.state = 683;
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
                this.state = 684;
                this.match(PplParser.T__112);
                this.state = 694;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__56:
                    {
                    this.state = 685;
                    this.match(PplParser.T__56);
                    }
                    break;
                case PplParser.STRING:
                    {
                    this.state = 686;
                    this.match(PplParser.STRING);
                    this.state = 691;
                    this.errorHandler.sync(this);
                    alternative = this.interpreter.adaptivePredict(this.tokenStream, 60, this.context);
                    while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                        if (alternative === 1) {
                            {
                            {
                            this.state = 687;
                            this.match(PplParser.T__5);
                            this.state = 688;
                            this.match(PplParser.STRING);
                            }
                            }
                        }
                        this.state = 693;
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
            this.state = 703;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 698;
                this.identifier();
                this.state = 699;
                this.match(PplParser.T__113);
                this.state = 700;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__119:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 702;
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
            this.state = 705;
            this.match(PplParser.T__114);
            this.state = 706;
            this.settledCause();
            this.state = 711;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 6) {
                {
                {
                this.state = 707;
                this.match(PplParser.T__5);
                this.state = 708;
                this.settledCause();
                }
                }
                this.state = 713;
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
            this.state = 714;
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
            this.state = 716;
            this.match(PplParser.T__118);
            this.state = 717;
            this.identifier();
            this.state = 718;
            this.match(PplParser.T__14);
            this.state = 719;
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
            this.state = 721;
            this.match(PplParser.T__119);
            this.state = 722;
            this.identifier();
            this.state = 723;
            this.match(PplParser.T__14);
            this.state = 724;
            this.undecidedType();
            this.state = 728;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                this.state = 728;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__120:
                    {
                    this.state = 725;
                    this.match(PplParser.T__120);
                    this.state = 726;
                    this.match(PplParser.STRING);
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 727;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 730;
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
            this.state = 732;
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
            this.state = 734;
            this.match(PplParser.T__119);
            this.state = 735;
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
            this.state = 737;
            this.match(PplParser.T__126);
            this.state = 738;
            this.identifier();
            this.state = 739;
            this.match(PplParser.T__14);
            this.state = 740;
            this.expression(0);
            this.state = 743;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                this.state = 743;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__127:
                case PplParser.T__128:
                case PplParser.T__129:
                    {
                    this.state = 741;
                    this.findingClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 742;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 745;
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
            this.state = 753;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__127:
                localContext = new FindingLabelContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 747;
                this.match(PplParser.T__127);
                this.state = 748;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__128:
                localContext = new FindingHeadingContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 749;
                this.match(PplParser.T__128);
                this.state = 750;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__129:
                localContext = new FindingUrgencyContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 751;
                this.match(PplParser.T__129);
                this.state = 752;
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
            this.state = 755;
            this.match(PplParser.T__130);
            this.state = 756;
            this.identifier();
            this.state = 759;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                this.state = 759;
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
                    this.state = 757;
                    this.recommendationClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 758;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 761;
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
            this.state = 814;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 77, this.context) ) {
            case 1:
                localContext = new RecommendationActionContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 763;
                this.match(PplParser.T__131);
                this.state = 774;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__132:
                    {
                    this.state = 764;
                    this.match(PplParser.T__132);
                    this.state = 765;
                    this.match(PplParser.STRING);
                    }
                    break;
                case PplParser.T__133:
                    {
                    this.state = 766;
                    this.match(PplParser.T__133);
                    this.state = 767;
                    this.match(PplParser.STRING);
                    this.state = 771;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                    while (((((_la - 148)) & ~0x1F) === 0 && ((1 << (_la - 148)) & 7) !== 0)) {
                        {
                        {
                        this.state = 768;
                        this.medicationClause();
                        }
                        }
                        this.state = 773;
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
                this.state = 776;
                this.match(PplParser.T__134);
                this.state = 777;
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
                this.state = 778;
                this.match(PplParser.T__136);
                this.state = 779;
                _la = this.tokenStream.LA(1);
                if(!(_la === 57 || _la === 259)) {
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
                this.state = 780;
                this.match(PplParser.T__137);
                this.state = 781;
                this.match(PplParser.T__83);
                this.state = 782;
                this.expression(0);
                }
                break;
            case 5:
                localContext = new RecommendationByRoutesContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 783;
                this.match(PplParser.T__137);
                this.state = 784;
                this.match(PplParser.T__138);
                this.state = 785;
                this.match(PplParser.T__139);
                }
                break;
            case 6:
                localContext = new RecommendationRequiresContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 786;
                this.match(PplParser.T__140);
                this.state = 787;
                this.conditionList();
                }
                break;
            case 7:
                localContext = new RecommendationExcludedContext(localContext);
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 788;
                this.match(PplParser.T__141);
                this.state = 789;
                this.match(PplParser.T__83);
                this.state = 790;
                this.conditionList();
                }
                break;
            case 8:
                localContext = new RecommendationOverridesContext(localContext);
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 791;
                this.match(PplParser.T__142);
                this.state = 792;
                this.reference();
                this.state = 797;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 793;
                    this.match(PplParser.T__5);
                    this.state = 794;
                    this.reference();
                    }
                    }
                    this.state = 799;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case 9:
                localContext = new RecommendationSafetyContext(localContext);
                this.enterOuterAlt(localContext, 9);
                {
                this.state = 800;
                this.match(PplParser.T__143);
                this.state = 806;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.STRING:
                    {
                    this.state = 801;
                    this.match(PplParser.STRING);
                    this.state = 802;
                    this.match(PplParser.T__10);
                    this.state = 803;
                    this.versionSpecifier();
                    }
                    break;
                case PplParser.T__119:
                    {
                    this.state = 804;
                    this.undecidedReference();
                    }
                    break;
                case PplParser.T__56:
                    {
                    this.state = 805;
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
                this.state = 808;
                this.match(PplParser.T__144);
                this.state = 809;
                this.match(PplParser.T__100);
                this.state = 812;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 146) {
                    {
                    this.state = 810;
                    this.match(PplParser.T__145);
                    this.state = 811;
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
            this.state = 822;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__147:
                localContext = new MedicationDoseContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 816;
                this.match(PplParser.T__147);
                this.state = 817;
                this.doseAmount();
                }
                break;
            case PplParser.T__148:
                localContext = new MedicationRouteContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 818;
                this.match(PplParser.T__148);
                this.state = 819;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__149:
                localContext = new MedicationNoteContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 820;
                this.match(PplParser.T__149);
                this.state = 821;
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
            this.state = 832;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.NUMBER:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 824;
                this.quantity();
                }
                break;
            case PplParser.T__28:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 825;
                this.match(PplParser.T__28);
                this.state = 826;
                this.match(PplParser.T__29);
                this.state = 827;
                this.quantity();
                this.state = 828;
                this.match(PplParser.T__5);
                this.state = 829;
                this.quantity();
                this.state = 830;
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
        this.enterRule(localContext, 124, PplParser.RULE_conditionList);
        let _la: number;
        try {
            this.state = 846;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 81, this.context) ) {
            case 1:
                localContext = new NoConditionsContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 834;
                this.match(PplParser.T__56);
                }
                break;
            case 2:
                localContext = new UndecidedConditionsContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 835;
                this.match(PplParser.T__119);
                this.state = 836;
                this.match(PplParser.T__150);
                this.state = 837;
                this.reference();
                }
                break;
            case 3:
                localContext = new SomeConditionsContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 838;
                this.expression(0);
                this.state = 843;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 839;
                    this.match(PplParser.T__5);
                    this.state = 840;
                    this.expression(0);
                    }
                    }
                    this.state = 845;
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
        this.enterRule(localContext, 126, PplParser.RULE_rootDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 848;
            this.match(PplParser.T__151);
            this.state = 849;
            this.identifier();
            this.state = 850;
            this.match(PplParser.T__83);
            this.state = 851;
            this.expression(0);
            this.state = 855;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 52 || _la === 53) {
                {
                {
                this.state = 852;
                this.annotation();
                }
                }
                this.state = 857;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 858;
            this.match(PplParser.T__7);
            this.state = 862;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 153)) & ~0x1F) === 0 && ((1 << (_la - 153)) & 31) !== 0)) {
                {
                {
                this.state = 859;
                this.nodeItem();
                }
                }
                this.state = 864;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 865;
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
        this.enterRule(localContext, 128, PplParser.RULE_rootGroup);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 867;
            this.match(PplParser.T__152);
            this.state = 868;
            this.identifier();
            this.state = 872;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 52 || _la === 53) {
                {
                {
                this.state = 869;
                this.annotation();
                }
                }
                this.state = 874;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 875;
            this.match(PplParser.T__7);
            this.state = 880;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 152 || _la === 153) {
                {
                this.state = 878;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__151:
                    {
                    this.state = 876;
                    this.rootDeclaration();
                    }
                    break;
                case PplParser.T__152:
                    {
                    this.state = 877;
                    this.rootGroup();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 882;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 883;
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
        this.enterRule(localContext, 130, PplParser.RULE_nodeItem);
        let _la: number;
        try {
            this.state = 951;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__153:
                localContext = new StepItemContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 885;
                this.match(PplParser.T__153);
                this.state = 886;
                this.identifier();
                this.state = 887;
                this.match(PplParser.T__83);
                this.state = 888;
                this.expression(0);
                this.state = 892;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 889;
                    this.annotation();
                    }
                    }
                    this.state = 894;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 895;
                this.match(PplParser.T__7);
                this.state = 899;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (((((_la - 153)) & ~0x1F) === 0 && ((1 << (_la - 153)) & 31) !== 0)) {
                    {
                    {
                    this.state = 896;
                    this.nodeItem();
                    }
                    }
                    this.state = 901;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 902;
                this.match(PplParser.T__8);
                }
                break;
            case PplParser.T__154:
                localContext = new ChoiceItemContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 904;
                this.match(PplParser.T__154);
                this.state = 905;
                this.identifier();
                this.state = 906;
                this.match(PplParser.T__68);
                this.state = 907;
                this.match(PplParser.T__3);
                this.state = 911;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 908;
                    this.annotation();
                    }
                    }
                    this.state = 913;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 914;
                this.match(PplParser.T__7);
                this.state = 918;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 158) {
                    {
                    {
                    this.state = 915;
                    this.optionDeclaration();
                    }
                    }
                    this.state = 920;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 921;
                this.match(PplParser.T__8);
                }
                break;
            case PplParser.T__152:
                localContext = new GroupItemContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 923;
                this.match(PplParser.T__152);
                this.state = 924;
                this.identifier();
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
                while (((((_la - 153)) & ~0x1F) === 0 && ((1 << (_la - 153)) & 31) !== 0)) {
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
                break;
            case PplParser.T__155:
                localContext = new StopItemContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 940;
                this.match(PplParser.T__155);
                this.state = 941;
                this.match(PplParser.T__83);
                this.state = 942;
                this.expression(0);
                this.state = 946;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 52 || _la === 53) {
                    {
                    {
                    this.state = 943;
                    this.annotation();
                    }
                    }
                    this.state = 948;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__156:
                localContext = new RecommendItemContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 949;
                this.match(PplParser.T__156);
                this.state = 950;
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
        this.enterRule(localContext, 132, PplParser.RULE_optionDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 953;
            this.match(PplParser.T__157);
            this.state = 954;
            this.identifier();
            this.state = 955;
            this.match(PplParser.T__83);
            this.state = 956;
            this.expression(0);
            this.state = 960;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 52 || _la === 53) {
                {
                {
                this.state = 957;
                this.annotation();
                }
                }
                this.state = 962;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 963;
            this.match(PplParser.T__7);
            this.state = 967;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 153)) & ~0x1F) === 0 && ((1 << (_la - 153)) & 31) !== 0)) {
                {
                {
                this.state = 964;
                this.nodeItem();
                }
                }
                this.state = 969;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 970;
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
        this.enterRule(localContext, 134, PplParser.RULE_sequenceDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 972;
            this.match(PplParser.T__158);
            this.state = 973;
            this.identifier();
            this.state = 974;
            this.match(PplParser.T__14);
            this.state = 975;
            this.reference();
            this.state = 976;
            _la = this.tokenStream.LA(1);
            if(!(_la === 74 || _la === 75)) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            this.state = 977;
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
        this.enterRule(localContext, 136, PplParser.RULE_readingDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 979;
            this.match(PplParser.T__159);
            this.state = 980;
            this.identifier();
            this.state = 986;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 15) {
                {
                this.state = 981;
                this.match(PplParser.T__14);
                this.state = 982;
                this.reference();
                this.state = 983;
                this.match(PplParser.T__77);
                this.state = 984;
                this.reference();
                }
            }

            this.state = 992;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 18 || ((((_la - 48)) & ~0x1F) === 0 && ((1 << (_la - 48)) & 49) !== 0) || ((((_la - 83)) & ~0x1F) === 0 && ((1 << (_la - 83)) & 1186813) !== 0) || ((((_la - 161)) & ~0x1F) === 0 && ((1 << (_la - 161)) & 19) !== 0)) {
                {
                this.state = 990;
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
                case PplParser.T__160:
                case PplParser.T__161:
                case PplParser.T__164:
                    {
                    this.state = 988;
                    this.readingClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 989;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 994;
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
        this.enterRule(localContext, 138, PplParser.RULE_readingClause);
        let _la: number;
        try {
            this.state = 1020;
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
                this.state = 995;
                this.selectionClause();
                }
                break;
            case PplParser.T__160:
                localContext = new ReadingUnitContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 996;
                this.match(PplParser.T__160);
                this.state = 997;
                this.unit();
                this.state = 998;
                this.match(PplParser.T__153);
                this.state = 999;
                this.quantity();
                }
                break;
            case PplParser.T__47:
                localContext = new ReadingValueContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 1001;
                this.match(PplParser.T__47);
                this.state = 1002;
                this.identifier();
                }
                break;
            case PplParser.T__161:
                localContext = new ReadingAdvancesContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 1003;
                this.match(PplParser.T__161);
                this.state = 1004;
                this.match(PplParser.T__162);
                this.state = 1007;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 164) {
                    {
                    this.state = 1005;
                    this.match(PplParser.T__163);
                    this.state = 1006;
                    this.reference();
                    }
                }

                }
                break;
            case PplParser.T__164:
                localContext = new ReadingReachesContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 1009;
                this.match(PplParser.T__164);
                this.state = 1010;
                this.quantity();
                this.state = 1011;
                this.match(PplParser.T__72);
                this.state = 1012;
                this.identifier();
                this.state = 1015;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 164) {
                    {
                    this.state = 1013;
                    this.match(PplParser.T__163);
                    this.state = 1014;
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
                this.state = 1017;
                _la = this.tokenStream.LA(1);
                if(!(_la === 83 || _la === 85)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 1018;
                this.match(PplParser.T__83);
                this.state = 1019;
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
        this.enterRule(localContext, 140, PplParser.RULE_eventDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1022;
            this.match(PplParser.T__165);
            this.state = 1023;
            this.identifier();
            this.state = 1028;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 18 || ((((_la - 49)) & ~0x1F) === 0 && ((1 << (_la - 49)) & 25) !== 0) || ((((_la - 83)) & ~0x1F) === 0 && ((1 << (_la - 83)) & 1186813) !== 0) || _la === 167) {
                {
                this.state = 1026;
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
                case PplParser.T__166:
                    {
                    this.state = 1024;
                    this.eventClause();
                    }
                    break;
                case PplParser.T__51:
                case PplParser.T__52:
                    {
                    this.state = 1025;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 1030;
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
        this.enterRule(localContext, 142, PplParser.RULE_eventClause);
        let _la: number;
        try {
            this.state = 1040;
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
                this.state = 1031;
                this.selectionClause();
                }
                break;
            case PplParser.T__166:
                localContext = new EventDatedByContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 1032;
                this.match(PplParser.T__166);
                this.state = 1033;
                this.match(PplParser.T__138);
                this.state = 1034;
                this.identifier();
                }
                break;
            case PplParser.T__48:
                localContext = new EventElapsedContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 1035;
                this.match(PplParser.T__48);
                this.state = 1036;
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
                this.state = 1037;
                _la = this.tokenStream.LA(1);
                if(!(_la === 83 || _la === 85)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 1038;
                this.match(PplParser.T__83);
                this.state = 1039;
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
        this.enterRule(localContext, 144, PplParser.RULE_knownDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1042;
            this.match(PplParser.T__167);
            this.state = 1043;
            this.identifier();
            this.state = 1044;
            this.match(PplParser.T__14);
            this.state = 1045;
            this.reference();
            this.state = 1046;
            this.match(PplParser.T__50);
            this.state = 1047;
            this.match(PplParser.T__83);
            this.state = 1048;
            this.settledCause();
            this.state = 1053;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 6) {
                {
                {
                this.state = 1049;
                this.match(PplParser.T__5);
                this.state = 1050;
                this.settledCause();
                }
                }
                this.state = 1055;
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
        this.enterRule(localContext, 146, PplParser.RULE_onlyOneDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1056;
            this.match(PplParser.T__98);
            this.state = 1057;
            this.match(PplParser.T__68);
            this.state = 1058;
            this.identifier();
            this.state = 1059;
            this.match(PplParser.T__14);
            this.state = 1060;
            this.reference();
            this.state = 1065;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 6) {
                {
                {
                this.state = 1061;
                this.match(PplParser.T__5);
                this.state = 1062;
                this.reference();
                }
                }
                this.state = 1067;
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
        this.enterRule(localContext, 148, PplParser.RULE_caseFile);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1071;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 169) {
                {
                {
                this.state = 1068;
                this.caseDefinition();
                }
                }
                this.state = 1073;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 1074;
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
        this.enterRule(localContext, 150, PplParser.RULE_caseDefinition);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1076;
            this.match(PplParser.T__168);
            this.state = 1077;
            this.identifier();
            this.state = 1081;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 109 || _la === 112 || _la === 256) {
                {
                {
                this.state = 1078;
                this.caseStatement();
                }
                }
                this.state = 1083;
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
        this.enterRule(localContext, 152, PplParser.RULE_caseStatement);
        let _la: number;
        try {
            this.state = 1099;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 110, this.context) ) {
            case 1:
                localContext = new CaseProgramContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 1084;
                this.match(PplParser.IDENTIFIER);
                this.state = 1085;
                this.qualifiedIdentifier();
                this.state = 1086;
                this.match(PplParser.T__10);
                this.state = 1087;
                this.versionSpecifier();
                }
                break;
            case 2:
                localContext = new CaseTextContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 1089;
                this.match(PplParser.IDENTIFIER);
                this.state = 1090;
                this.match(PplParser.STRING);
                }
                break;
            case 3:
                localContext = new CaseDateContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 1091;
                this.match(PplParser.IDENTIFIER);
                this.state = 1092;
                _la = this.tokenStream.LA(1);
                if(!(_la === 261 || _la === 262)) {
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
                this.state = 1093;
                _la = this.tokenStream.LA(1);
                if(!(_la === 109 || _la === 112)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 1094;
                this.caseBinding();
                }
                break;
            case 5:
                localContext = new CaseRecordContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 1095;
                this.match(PplParser.IDENTIFIER);
                this.state = 1096;
                this.caseTuple();
                }
                break;
            case 6:
                localContext = new CaseNoneContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 1097;
                this.match(PplParser.IDENTIFIER);
                this.state = 1098;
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
        this.enterRule(localContext, 154, PplParser.RULE_caseBinding);
        let _la: number;
        try {
            this.state = 1112;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.STRING:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 1101;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.IDENTIFIER:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 1102;
                this.match(PplParser.IDENTIFIER);
                this.state = 1103;
                this.match(PplParser.IDENTIFIER);
                this.state = 1104;
                this.match(PplParser.IDENTIFIER);
                this.state = 1109;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 1105;
                    this.match(PplParser.T__5);
                    this.state = 1106;
                    this.match(PplParser.IDENTIFIER);
                    }
                    }
                    this.state = 1111;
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
        this.enterRule(localContext, 156, PplParser.RULE_caseTuple);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1114;
            this.match(PplParser.T__169);
            this.state = 1115;
            this.match(PplParser.T__7);
            this.state = 1124;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 4294933694) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 4294967295) !== 0) || ((((_la - 64)) & ~0x1F) === 0 && ((1 << (_la - 64)) & 4294967295) !== 0) || ((((_la - 96)) & ~0x1F) === 0 && ((1 << (_la - 96)) & 4294967295) !== 0) || ((((_la - 128)) & ~0x1F) === 0 && ((1 << (_la - 128)) & 4294967295) !== 0) || ((((_la - 160)) & ~0x1F) === 0 && ((1 << (_la - 160)) & 4294967295) !== 0) || ((((_la - 192)) & ~0x1F) === 0 && ((1 << (_la - 192)) & 4294967295) !== 0) || ((((_la - 224)) & ~0x1F) === 0 && ((1 << (_la - 224)) & 4294967295) !== 0) || ((((_la - 256)) & ~0x1F) === 0 && ((1 << (_la - 256)) & 2047) !== 0)) {
                {
                this.state = 1116;
                this.caseField();
                this.state = 1121;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 6) {
                    {
                    {
                    this.state = 1117;
                    this.match(PplParser.T__5);
                    this.state = 1118;
                    this.caseField();
                    }
                    }
                    this.state = 1123;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
            }

            this.state = 1126;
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
        this.enterRule(localContext, 158, PplParser.RULE_caseField);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1128;
            _la = this.tokenStream.LA(1);
            if(_la<=0 || (((_la) & ~0x1F) === 0 && ((1 << _la) & 33600) !== 0)) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            this.state = 1129;
            this.match(PplParser.T__14);
            this.state = 1130;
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
        this.enterRule(localContext, 160, PplParser.RULE_caseValue);
        let _la: number;
        try {
            this.state = 1159;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
                localContext = new CaseMarkedValueContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 1132;
                this.match(PplParser.IDENTIFIER);
                this.state = 1134;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 171 || _la === 256) {
                    {
                    this.state = 1133;
                    _la = this.tokenStream.LA(1);
                    if(!(_la === 171 || _la === 256)) {
                    this.errorHandler.recoverInline(this);
                    }
                    else {
                        this.errorHandler.reportMatch(this);
                        this.consume();
                    }
                    }
                }

                this.state = 1137;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 259) {
                    {
                    this.state = 1136;
                    this.match(PplParser.STRING);
                    }
                }

                }
                break;
            case PplParser.STRING:
                localContext = new CaseTextValueContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 1139;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.DATE:
            case PplParser.DATETIME:
                localContext = new CaseDateValueContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 1140;
                _la = this.tokenStream.LA(1);
                if(!(_la === 261 || _la === 262)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                break;
            case PplParser.T__171:
            case PplParser.NUMBER:
                localContext = new CaseQuantityValueContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 1142;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 172) {
                    {
                    this.state = 1141;
                    this.match(PplParser.T__171);
                    }
                }

                this.state = 1144;
                this.quantity();
                }
                break;
            case PplParser.T__169:
                localContext = new CaseTupleValueContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 1145;
                this.caseTuple();
                }
                break;
            case PplParser.T__7:
                localContext = new CaseListValueContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 1146;
                this.match(PplParser.T__7);
                this.state = 1155;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 8 || _la === 50 || _la === 51 || ((((_la - 170)) & ~0x1F) === 0 && ((1 << (_la - 170)) & 7) !== 0) || ((((_la - 256)) & ~0x1F) === 0 && ((1 << (_la - 256)) & 121) !== 0)) {
                    {
                    this.state = 1147;
                    this.caseValue();
                    this.state = 1152;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                    while (_la === 6) {
                        {
                        {
                        this.state = 1148;
                        this.match(PplParser.T__5);
                        this.state = 1149;
                        this.caseValue();
                        }
                        }
                        this.state = 1154;
                        this.errorHandler.sync(this);
                        _la = this.tokenStream.LA(1);
                    }
                    }
                }

                this.state = 1157;
                this.match(PplParser.T__8);
                }
                break;
            case PplParser.T__49:
            case PplParser.T__50:
            case PplParser.T__170:
                localContext = new CaseBareValueContext(localContext);
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 1158;
                _la = this.tokenStream.LA(1);
                if(!(_la === 50 || _la === 51 || _la === 171)) {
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
        this.enterRule(localContext, 162, PplParser.RULE_reservedWord);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1161;
            _la = this.tokenStream.LA(1);
            if(!((((_la) & ~0x1F) === 0 && ((1 << _la) & 595853328) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 336396287) !== 0) || ((((_la - 74)) & ~0x1F) === 0 && ((1 << (_la - 74)) & 537396227) !== 0) || _la === 110 || ((((_la - 146)) & ~0x1F) === 0 && ((1 << (_la - 146)) & 4219469825) !== 0) || ((((_la - 178)) & ~0x1F) === 0 && ((1 << (_la - 178)) & 1073741823) !== 0))) {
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
        this.enterRule(localContext, 164, PplParser.RULE_keywordIdentifier);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1163;
            _la = this.tokenStream.LA(1);
            if(!((((_la) & ~0x1F) === 0 && ((1 << _la) & 228352) !== 0) || ((((_la - 72)) & ~0x1F) === 0 && ((1 << (_la - 72)) & 131089) !== 0) || _la === 139 || ((((_la - 208)) & ~0x1F) === 0 && ((1 << (_la - 208)) & 4294967295) !== 0) || ((((_la - 240)) & ~0x1F) === 0 && ((1 << (_la - 240)) & 511) !== 0))) {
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
        this.enterRule(localContext, 166, PplParser.RULE_rejectedSymbol);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 1165;
            _la = this.tokenStream.LA(1);
            if(!(_la === 172 || ((((_la - 249)) & ~0x1F) === 0 && ((1 << (_la - 249)) & 127) !== 0))) {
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
        4,1,266,1168,2,0,7,0,2,1,7,1,2,2,7,2,2,3,7,3,2,4,7,4,2,5,7,5,2,6,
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
        78,2,79,7,79,2,80,7,80,2,81,7,81,2,82,7,82,2,83,7,83,1,0,1,0,1,0,
        1,0,3,0,173,8,0,1,0,3,0,176,8,0,1,0,3,0,179,8,0,1,0,1,0,1,0,1,0,
        5,0,185,8,0,10,0,12,0,188,9,0,1,0,1,0,1,1,1,1,1,1,1,1,1,1,1,2,1,
        2,1,2,1,2,5,2,201,8,2,10,2,12,2,204,9,2,1,3,1,3,1,3,5,3,209,8,3,
        10,3,12,3,212,9,3,1,3,1,3,1,4,1,4,5,4,218,8,4,10,4,12,4,221,9,4,
        1,4,1,4,5,4,225,8,4,10,4,12,4,228,9,4,1,4,1,4,5,4,232,8,4,10,4,12,
        4,235,9,4,1,4,1,4,1,4,1,4,1,4,5,4,242,8,4,10,4,12,4,245,9,4,1,4,
        1,4,5,4,249,8,4,10,4,12,4,252,9,4,1,4,1,4,1,4,1,4,1,4,1,4,1,4,1,
        4,5,4,262,8,4,10,4,12,4,265,9,4,1,4,1,4,1,4,1,4,5,4,271,8,4,10,4,
        12,4,274,9,4,1,4,1,4,5,4,278,8,4,10,4,12,4,281,9,4,3,4,283,8,4,1,
        5,1,5,1,5,1,5,3,5,289,8,5,1,6,1,6,1,6,1,6,3,6,295,8,6,1,6,1,6,3,
        6,299,8,6,1,7,1,7,1,8,1,8,1,8,1,8,1,8,1,8,3,8,309,8,8,1,9,1,9,1,
        9,1,9,1,9,1,9,3,9,317,8,9,1,10,1,10,1,11,1,11,1,12,1,12,1,13,1,13,
        1,14,1,14,1,14,1,14,1,14,1,15,1,15,1,15,1,15,1,15,3,15,337,8,15,
        1,15,1,15,1,15,1,15,1,15,1,15,1,15,1,15,1,15,1,15,1,15,1,15,5,15,
        351,8,15,10,15,12,15,354,9,15,1,16,1,16,1,16,1,16,1,16,1,16,5,16,
        362,8,16,10,16,12,16,365,9,16,1,17,1,17,1,17,1,17,1,17,1,17,1,17,
        3,17,374,8,17,1,18,1,18,1,18,1,18,1,18,1,18,1,18,1,19,1,19,3,19,
        385,8,19,1,20,1,20,1,20,3,20,390,8,20,1,21,1,21,1,22,1,22,1,23,1,
        23,1,23,3,23,399,8,23,1,24,1,24,1,25,1,25,3,25,405,8,25,1,26,1,26,
        1,26,5,26,410,8,26,10,26,12,26,413,9,26,1,26,1,26,1,27,1,27,1,28,
        1,28,1,29,1,29,1,30,1,30,1,30,3,30,426,8,30,1,30,1,30,1,31,1,31,
        3,31,432,8,31,1,32,1,32,1,32,1,32,5,32,438,8,32,10,32,12,32,441,
        9,32,1,33,1,33,1,33,1,34,1,34,1,34,1,34,1,34,1,34,5,34,452,8,34,
        10,34,12,34,455,9,34,1,34,1,34,1,34,1,34,1,34,1,34,5,34,463,8,34,
        10,34,12,34,466,9,34,3,34,468,8,34,1,34,3,34,471,8,34,1,35,1,35,
        1,35,1,35,1,36,1,36,1,36,1,36,1,36,1,36,1,36,5,36,484,8,36,10,36,
        12,36,487,9,36,1,37,1,37,1,37,1,37,1,37,1,37,1,37,1,37,1,37,1,38,
        1,38,1,38,1,38,1,38,5,38,503,8,38,10,38,12,38,506,9,38,1,39,1,39,
        1,39,1,39,1,39,1,39,1,39,1,39,1,39,1,39,1,39,1,39,3,39,520,8,39,
        1,40,1,40,1,40,1,40,5,40,526,8,40,10,40,12,40,529,9,40,1,41,1,41,
        1,41,1,41,1,41,1,41,1,41,1,41,1,41,1,41,1,41,1,41,3,41,543,8,41,
        1,41,1,41,1,41,1,41,1,41,1,41,1,41,1,41,1,41,1,41,3,41,555,8,41,
        1,42,1,42,1,42,1,42,3,42,561,8,42,1,42,1,42,5,42,565,8,42,10,42,
        12,42,568,9,42,1,43,1,43,1,43,1,43,1,43,1,43,1,43,3,43,577,8,43,
        1,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,5,44,
        591,8,44,10,44,12,44,594,9,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,
        1,44,1,44,1,44,1,44,5,44,607,8,44,10,44,12,44,610,9,44,1,44,1,44,
        1,44,1,44,1,44,1,44,1,44,1,44,1,44,3,44,621,8,44,1,44,1,44,1,44,
        1,44,1,44,1,44,3,44,629,8,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,
        5,44,638,8,44,10,44,12,44,641,9,44,3,44,643,8,44,1,44,1,44,1,44,
        1,44,1,44,1,44,1,44,5,44,652,8,44,10,44,12,44,655,9,44,1,44,3,44,
        658,8,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,3,44,667,8,44,3,44,669,
        8,44,1,45,1,45,1,45,1,45,1,46,1,46,1,46,1,46,1,47,1,47,1,48,1,48,
        1,48,1,48,1,48,1,48,1,48,1,48,1,48,5,48,690,8,48,10,48,12,48,693,
        9,48,3,48,695,8,48,3,48,697,8,48,1,49,1,49,1,49,1,49,1,49,3,49,704,
        8,49,1,50,1,50,1,50,1,50,5,50,710,8,50,10,50,12,50,713,9,50,1,51,
        1,51,1,52,1,52,1,52,1,52,1,52,1,53,1,53,1,53,1,53,1,53,1,53,1,53,
        4,53,729,8,53,11,53,12,53,730,1,54,1,54,1,55,1,55,1,55,1,56,1,56,
        1,56,1,56,1,56,1,56,4,56,744,8,56,11,56,12,56,745,1,57,1,57,1,57,
        1,57,1,57,1,57,3,57,754,8,57,1,58,1,58,1,58,1,58,4,58,760,8,58,11,
        58,12,58,761,1,59,1,59,1,59,1,59,1,59,1,59,5,59,770,8,59,10,59,12,
        59,773,9,59,3,59,775,8,59,1,59,1,59,1,59,1,59,1,59,1,59,1,59,1,59,
        1,59,1,59,1,59,1,59,1,59,1,59,1,59,1,59,1,59,1,59,1,59,5,59,796,
        8,59,10,59,12,59,799,9,59,1,59,1,59,1,59,1,59,1,59,1,59,3,59,807,
        8,59,1,59,1,59,1,59,1,59,3,59,813,8,59,3,59,815,8,59,1,60,1,60,1,
        60,1,60,1,60,1,60,3,60,823,8,60,1,61,1,61,1,61,1,61,1,61,1,61,1,
        61,1,61,3,61,833,8,61,1,62,1,62,1,62,1,62,1,62,1,62,1,62,5,62,842,
        8,62,10,62,12,62,845,9,62,3,62,847,8,62,1,63,1,63,1,63,1,63,1,63,
        5,63,854,8,63,10,63,12,63,857,9,63,1,63,1,63,5,63,861,8,63,10,63,
        12,63,864,9,63,1,63,1,63,1,64,1,64,1,64,5,64,871,8,64,10,64,12,64,
        874,9,64,1,64,1,64,1,64,5,64,879,8,64,10,64,12,64,882,9,64,1,64,
        1,64,1,65,1,65,1,65,1,65,1,65,5,65,891,8,65,10,65,12,65,894,9,65,
        1,65,1,65,5,65,898,8,65,10,65,12,65,901,9,65,1,65,1,65,1,65,1,65,
        1,65,1,65,1,65,5,65,910,8,65,10,65,12,65,913,9,65,1,65,1,65,5,65,
        917,8,65,10,65,12,65,920,9,65,1,65,1,65,1,65,1,65,1,65,5,65,927,
        8,65,10,65,12,65,930,9,65,1,65,1,65,5,65,934,8,65,10,65,12,65,937,
        9,65,1,65,1,65,1,65,1,65,1,65,1,65,5,65,945,8,65,10,65,12,65,948,
        9,65,1,65,1,65,3,65,952,8,65,1,66,1,66,1,66,1,66,1,66,5,66,959,8,
        66,10,66,12,66,962,9,66,1,66,1,66,5,66,966,8,66,10,66,12,66,969,
        9,66,1,66,1,66,1,67,1,67,1,67,1,67,1,67,1,67,1,67,1,68,1,68,1,68,
        1,68,1,68,1,68,1,68,3,68,987,8,68,1,68,1,68,5,68,991,8,68,10,68,
        12,68,994,9,68,1,69,1,69,1,69,1,69,1,69,1,69,1,69,1,69,1,69,1,69,
        1,69,1,69,3,69,1008,8,69,1,69,1,69,1,69,1,69,1,69,1,69,3,69,1016,
        8,69,1,69,1,69,1,69,3,69,1021,8,69,1,70,1,70,1,70,1,70,5,70,1027,
        8,70,10,70,12,70,1030,9,70,1,71,1,71,1,71,1,71,1,71,1,71,1,71,1,
        71,1,71,3,71,1041,8,71,1,72,1,72,1,72,1,72,1,72,1,72,1,72,1,72,1,
        72,5,72,1052,8,72,10,72,12,72,1055,9,72,1,73,1,73,1,73,1,73,1,73,
        1,73,1,73,5,73,1064,8,73,10,73,12,73,1067,9,73,1,74,5,74,1070,8,
        74,10,74,12,74,1073,9,74,1,74,1,74,1,75,1,75,1,75,5,75,1080,8,75,
        10,75,12,75,1083,9,75,1,76,1,76,1,76,1,76,1,76,1,76,1,76,1,76,1,
        76,1,76,1,76,1,76,1,76,1,76,1,76,3,76,1100,8,76,1,77,1,77,1,77,1,
        77,1,77,1,77,5,77,1108,8,77,10,77,12,77,1111,9,77,3,77,1113,8,77,
        1,78,1,78,1,78,1,78,1,78,5,78,1120,8,78,10,78,12,78,1123,9,78,3,
        78,1125,8,78,1,78,1,78,1,79,1,79,1,79,1,79,1,80,1,80,3,80,1135,8,
        80,1,80,3,80,1138,8,80,1,80,1,80,1,80,3,80,1143,8,80,1,80,1,80,1,
        80,1,80,1,80,1,80,5,80,1151,8,80,10,80,12,80,1154,9,80,3,80,1156,
        8,80,1,80,1,80,3,80,1160,8,80,1,81,1,81,1,82,1,82,1,83,1,83,1,83,
        0,2,30,32,84,0,2,4,6,8,10,12,14,16,18,20,22,24,26,28,30,32,34,36,
        38,40,42,44,46,48,50,52,54,56,58,60,62,64,66,68,70,72,74,76,78,80,
        82,84,86,88,90,92,94,96,98,100,102,104,106,108,110,112,114,116,118,
        120,122,124,126,128,130,132,134,136,138,140,142,144,146,148,150,
        152,154,156,158,160,162,164,166,0,27,1,0,19,22,2,0,27,27,30,30,2,
        0,28,28,31,31,1,0,32,39,1,0,40,47,1,0,50,51,1,0,256,258,1,0,74,75,
        1,0,96,98,2,0,92,92,104,104,3,0,83,83,85,85,108,108,2,0,104,104,
        110,111,1,0,110,111,3,0,106,106,108,108,116,118,1,0,122,126,2,0,
        70,70,136,136,2,0,57,57,259,259,2,0,83,83,85,85,1,0,43,44,1,0,261,
        262,2,0,109,109,112,112,3,0,6,6,8,9,15,15,2,0,171,171,256,256,2,
        0,50,51,171,171,16,0,4,4,18,18,23,25,29,29,32,47,50,51,58,58,60,
        60,74,75,84,84,93,93,103,103,110,110,146,146,169,171,173,207,7,0,
        10,14,16,17,72,72,76,76,89,89,139,139,208,248,2,0,172,172,249,255,
        1278,0,168,1,0,0,0,2,191,1,0,0,0,4,196,1,0,0,0,6,205,1,0,0,0,8,282,
        1,0,0,0,10,284,1,0,0,0,12,290,1,0,0,0,14,300,1,0,0,0,16,302,1,0,
        0,0,18,310,1,0,0,0,20,318,1,0,0,0,22,320,1,0,0,0,24,322,1,0,0,0,
        26,324,1,0,0,0,28,326,1,0,0,0,30,336,1,0,0,0,32,355,1,0,0,0,34,373,
        1,0,0,0,36,375,1,0,0,0,38,382,1,0,0,0,40,389,1,0,0,0,42,391,1,0,
        0,0,44,393,1,0,0,0,46,398,1,0,0,0,48,400,1,0,0,0,50,404,1,0,0,0,
        52,411,1,0,0,0,54,416,1,0,0,0,56,418,1,0,0,0,58,420,1,0,0,0,60,425,
        1,0,0,0,62,431,1,0,0,0,64,433,1,0,0,0,66,442,1,0,0,0,68,445,1,0,
        0,0,70,472,1,0,0,0,72,476,1,0,0,0,74,488,1,0,0,0,76,497,1,0,0,0,
        78,519,1,0,0,0,80,521,1,0,0,0,82,554,1,0,0,0,84,556,1,0,0,0,86,576,
        1,0,0,0,88,668,1,0,0,0,90,670,1,0,0,0,92,674,1,0,0,0,94,678,1,0,
        0,0,96,696,1,0,0,0,98,703,1,0,0,0,100,705,1,0,0,0,102,714,1,0,0,
        0,104,716,1,0,0,0,106,721,1,0,0,0,108,732,1,0,0,0,110,734,1,0,0,
        0,112,737,1,0,0,0,114,753,1,0,0,0,116,755,1,0,0,0,118,814,1,0,0,
        0,120,822,1,0,0,0,122,832,1,0,0,0,124,846,1,0,0,0,126,848,1,0,0,
        0,128,867,1,0,0,0,130,951,1,0,0,0,132,953,1,0,0,0,134,972,1,0,0,
        0,136,979,1,0,0,0,138,1020,1,0,0,0,140,1022,1,0,0,0,142,1040,1,0,
        0,0,144,1042,1,0,0,0,146,1056,1,0,0,0,148,1071,1,0,0,0,150,1076,
        1,0,0,0,152,1099,1,0,0,0,154,1112,1,0,0,0,156,1114,1,0,0,0,158,1128,
        1,0,0,0,160,1159,1,0,0,0,162,1161,1,0,0,0,164,1163,1,0,0,0,166,1165,
        1,0,0,0,168,169,5,1,0,0,169,172,5,260,0,0,170,173,3,10,5,0,171,173,
        3,2,1,0,172,170,1,0,0,0,172,171,1,0,0,0,173,175,1,0,0,0,174,176,
        5,2,0,0,175,174,1,0,0,0,175,176,1,0,0,0,176,178,1,0,0,0,177,179,
        3,66,33,0,178,177,1,0,0,0,178,179,1,0,0,0,179,186,1,0,0,0,180,185,
        3,4,2,0,181,185,3,12,6,0,182,185,3,8,4,0,183,185,3,6,3,0,184,180,
        1,0,0,0,184,181,1,0,0,0,184,182,1,0,0,0,184,183,1,0,0,0,185,188,
        1,0,0,0,186,184,1,0,0,0,186,187,1,0,0,0,187,189,1,0,0,0,188,186,
        1,0,0,0,189,190,5,0,0,1,190,1,1,0,0,0,191,192,5,3,0,0,192,193,3,
        58,29,0,193,194,5,4,0,0,194,195,3,52,26,0,195,3,1,0,0,0,196,197,
        5,5,0,0,197,202,3,58,29,0,198,199,5,6,0,0,199,201,3,58,29,0,200,
        198,1,0,0,0,201,204,1,0,0,0,202,200,1,0,0,0,202,203,1,0,0,0,203,
        5,1,0,0,0,204,202,1,0,0,0,205,206,5,7,0,0,206,210,5,8,0,0,207,209,
        3,8,4,0,208,207,1,0,0,0,209,212,1,0,0,0,210,208,1,0,0,0,210,211,
        1,0,0,0,211,213,1,0,0,0,212,210,1,0,0,0,213,214,5,9,0,0,214,7,1,
        0,0,0,215,219,3,16,8,0,216,218,3,62,31,0,217,216,1,0,0,0,218,221,
        1,0,0,0,219,217,1,0,0,0,219,220,1,0,0,0,220,283,1,0,0,0,221,219,
        1,0,0,0,222,226,3,18,9,0,223,225,3,62,31,0,224,223,1,0,0,0,225,228,
        1,0,0,0,226,224,1,0,0,0,226,227,1,0,0,0,227,283,1,0,0,0,228,226,
        1,0,0,0,229,233,3,68,34,0,230,232,3,62,31,0,231,230,1,0,0,0,232,
        235,1,0,0,0,233,231,1,0,0,0,233,234,1,0,0,0,234,283,1,0,0,0,235,
        233,1,0,0,0,236,283,3,76,38,0,237,283,3,80,40,0,238,283,3,84,42,
        0,239,243,3,104,52,0,240,242,3,62,31,0,241,240,1,0,0,0,242,245,1,
        0,0,0,243,241,1,0,0,0,243,244,1,0,0,0,244,283,1,0,0,0,245,243,1,
        0,0,0,246,250,3,28,14,0,247,249,3,62,31,0,248,247,1,0,0,0,249,252,
        1,0,0,0,250,248,1,0,0,0,250,251,1,0,0,0,251,283,1,0,0,0,252,250,
        1,0,0,0,253,283,3,106,53,0,254,283,3,112,56,0,255,283,3,116,58,0,
        256,283,3,72,36,0,257,283,3,126,63,0,258,283,3,128,64,0,259,263,
        3,134,67,0,260,262,3,62,31,0,261,260,1,0,0,0,262,265,1,0,0,0,263,
        261,1,0,0,0,263,264,1,0,0,0,264,283,1,0,0,0,265,263,1,0,0,0,266,
        283,3,136,68,0,267,283,3,140,70,0,268,272,3,144,72,0,269,271,3,62,
        31,0,270,269,1,0,0,0,271,274,1,0,0,0,272,270,1,0,0,0,272,273,1,0,
        0,0,273,283,1,0,0,0,274,272,1,0,0,0,275,279,3,146,73,0,276,278,3,
        62,31,0,277,276,1,0,0,0,278,281,1,0,0,0,279,277,1,0,0,0,279,280,
        1,0,0,0,280,283,1,0,0,0,281,279,1,0,0,0,282,215,1,0,0,0,282,222,
        1,0,0,0,282,229,1,0,0,0,282,236,1,0,0,0,282,237,1,0,0,0,282,238,
        1,0,0,0,282,239,1,0,0,0,282,246,1,0,0,0,282,253,1,0,0,0,282,254,
        1,0,0,0,282,255,1,0,0,0,282,256,1,0,0,0,282,257,1,0,0,0,282,258,
        1,0,0,0,282,259,1,0,0,0,282,266,1,0,0,0,282,267,1,0,0,0,282,268,
        1,0,0,0,282,275,1,0,0,0,283,9,1,0,0,0,284,285,5,10,0,0,285,288,3,
        52,26,0,286,287,5,11,0,0,287,289,3,24,12,0,288,286,1,0,0,0,288,289,
        1,0,0,0,289,11,1,0,0,0,290,291,5,12,0,0,291,294,3,52,26,0,292,293,
        5,11,0,0,293,295,3,24,12,0,294,292,1,0,0,0,294,295,1,0,0,0,295,298,
        1,0,0,0,296,297,5,13,0,0,297,299,3,14,7,0,298,296,1,0,0,0,298,299,
        1,0,0,0,299,13,1,0,0,0,300,301,3,58,29,0,301,15,1,0,0,0,302,303,
        5,14,0,0,303,304,3,58,29,0,304,305,5,15,0,0,305,308,3,20,10,0,306,
        307,5,11,0,0,307,309,3,24,12,0,308,306,1,0,0,0,308,309,1,0,0,0,309,
        17,1,0,0,0,310,311,5,16,0,0,311,312,3,58,29,0,312,313,5,15,0,0,313,
        316,3,22,11,0,314,315,5,11,0,0,315,317,3,24,12,0,316,314,1,0,0,0,
        316,317,1,0,0,0,317,19,1,0,0,0,318,319,5,259,0,0,319,21,1,0,0,0,
        320,321,5,259,0,0,321,23,1,0,0,0,322,323,5,259,0,0,323,25,1,0,0,
        0,324,325,5,259,0,0,325,27,1,0,0,0,326,327,5,17,0,0,327,328,3,58,
        29,0,328,329,5,15,0,0,329,330,3,30,15,0,330,29,1,0,0,0,331,332,6,
        15,-1,0,332,337,3,32,16,0,333,334,5,18,0,0,334,337,3,30,15,6,335,
        337,3,110,55,0,336,331,1,0,0,0,336,333,1,0,0,0,336,335,1,0,0,0,337,
        352,1,0,0,0,338,339,10,5,0,0,339,340,7,0,0,0,340,351,3,30,15,6,341,
        342,10,4,0,0,342,343,5,23,0,0,343,351,3,30,15,5,344,345,10,3,0,0,
        345,346,5,24,0,0,346,351,3,30,15,4,347,348,10,2,0,0,348,349,5,25,
        0,0,349,351,3,30,15,3,350,338,1,0,0,0,350,341,1,0,0,0,350,344,1,
        0,0,0,350,347,1,0,0,0,351,354,1,0,0,0,352,350,1,0,0,0,352,353,1,
        0,0,0,353,31,1,0,0,0,354,352,1,0,0,0,355,356,6,16,-1,0,356,357,3,
        34,17,0,357,363,1,0,0,0,358,359,10,1,0,0,359,360,5,26,0,0,360,362,
        3,46,23,0,361,358,1,0,0,0,362,365,1,0,0,0,363,361,1,0,0,0,363,364,
        1,0,0,0,364,33,1,0,0,0,365,363,1,0,0,0,366,374,3,48,24,0,367,374,
        3,50,25,0,368,374,3,36,18,0,369,370,5,27,0,0,370,371,3,30,15,0,371,
        372,5,28,0,0,372,374,1,0,0,0,373,366,1,0,0,0,373,367,1,0,0,0,373,
        368,1,0,0,0,373,369,1,0,0,0,374,35,1,0,0,0,375,376,5,29,0,0,376,
        377,7,1,0,0,377,378,3,30,15,0,378,379,5,6,0,0,379,380,3,30,15,0,
        380,381,7,2,0,0,381,37,1,0,0,0,382,384,5,260,0,0,383,385,3,40,20,
        0,384,383,1,0,0,0,384,385,1,0,0,0,385,39,1,0,0,0,386,390,3,42,21,
        0,387,390,3,44,22,0,388,390,5,259,0,0,389,386,1,0,0,0,389,387,1,
        0,0,0,389,388,1,0,0,0,390,41,1,0,0,0,391,392,7,3,0,0,392,43,1,0,
        0,0,393,394,7,4,0,0,394,45,1,0,0,0,395,399,3,56,28,0,396,399,5,48,
        0,0,397,399,5,49,0,0,398,395,1,0,0,0,398,396,1,0,0,0,398,397,1,0,
        0,0,399,47,1,0,0,0,400,401,3,56,28,0,401,49,1,0,0,0,402,405,7,5,
        0,0,403,405,3,38,19,0,404,402,1,0,0,0,404,403,1,0,0,0,405,51,1,0,
        0,0,406,407,3,54,27,0,407,408,5,26,0,0,408,410,1,0,0,0,409,406,1,
        0,0,0,410,413,1,0,0,0,411,409,1,0,0,0,411,412,1,0,0,0,412,414,1,
        0,0,0,413,411,1,0,0,0,414,415,3,58,29,0,415,53,1,0,0,0,416,417,3,
        58,29,0,417,55,1,0,0,0,418,419,3,58,29,0,419,57,1,0,0,0,420,421,
        7,6,0,0,421,59,1,0,0,0,422,423,3,58,29,0,423,424,5,26,0,0,424,426,
        1,0,0,0,425,422,1,0,0,0,425,426,1,0,0,0,426,427,1,0,0,0,427,428,
        3,58,29,0,428,61,1,0,0,0,429,432,3,64,32,0,430,432,3,66,33,0,431,
        429,1,0,0,0,431,430,1,0,0,0,432,63,1,0,0,0,433,434,5,52,0,0,434,
        439,3,60,30,0,435,436,5,6,0,0,436,438,3,60,30,0,437,435,1,0,0,0,
        438,441,1,0,0,0,439,437,1,0,0,0,439,440,1,0,0,0,440,65,1,0,0,0,441,
        439,1,0,0,0,442,443,5,53,0,0,443,444,5,259,0,0,444,67,1,0,0,0,445,
        446,5,54,0,0,446,447,3,60,30,0,447,448,5,55,0,0,448,453,3,60,30,
        0,449,450,5,6,0,0,450,452,3,60,30,0,451,449,1,0,0,0,452,455,1,0,
        0,0,453,451,1,0,0,0,453,454,1,0,0,0,454,456,1,0,0,0,455,453,1,0,
        0,0,456,470,5,56,0,0,457,471,5,57,0,0,458,467,5,8,0,0,459,464,3,
        70,35,0,460,461,5,6,0,0,461,463,3,70,35,0,462,460,1,0,0,0,463,466,
        1,0,0,0,464,462,1,0,0,0,464,465,1,0,0,0,465,468,1,0,0,0,466,464,
        1,0,0,0,467,459,1,0,0,0,467,468,1,0,0,0,468,469,1,0,0,0,469,471,
        5,9,0,0,470,457,1,0,0,0,470,458,1,0,0,0,471,69,1,0,0,0,472,473,3,
        26,13,0,473,474,5,58,0,0,474,475,3,60,30,0,475,71,1,0,0,0,476,477,
        5,55,0,0,477,478,5,259,0,0,478,479,5,59,0,0,479,480,5,260,0,0,480,
        481,5,60,0,0,481,485,5,260,0,0,482,484,3,74,37,0,483,482,1,0,0,0,
        484,487,1,0,0,0,485,483,1,0,0,0,485,486,1,0,0,0,486,73,1,0,0,0,487,
        485,1,0,0,0,488,489,5,18,0,0,489,490,5,61,0,0,490,491,5,62,0,0,491,
        492,5,59,0,0,492,493,5,260,0,0,493,494,5,60,0,0,494,495,5,260,0,
        0,495,496,5,259,0,0,496,75,1,0,0,0,497,498,5,63,0,0,498,499,3,58,
        29,0,499,504,3,78,39,0,500,503,3,78,39,0,501,503,3,62,31,0,502,500,
        1,0,0,0,502,501,1,0,0,0,503,506,1,0,0,0,504,502,1,0,0,0,504,505,
        1,0,0,0,505,77,1,0,0,0,506,504,1,0,0,0,507,508,5,64,0,0,508,520,
        5,259,0,0,509,510,5,65,0,0,510,520,5,259,0,0,511,512,5,59,0,0,512,
        513,5,260,0,0,513,514,5,60,0,0,514,520,5,260,0,0,515,516,5,66,0,
        0,516,517,5,67,0,0,517,518,5,260,0,0,518,520,5,259,0,0,519,507,1,
        0,0,0,519,509,1,0,0,0,519,511,1,0,0,0,519,515,1,0,0,0,520,79,1,0,
        0,0,521,522,5,68,0,0,522,527,3,58,29,0,523,526,3,82,41,0,524,526,
        3,62,31,0,525,523,1,0,0,0,525,524,1,0,0,0,526,529,1,0,0,0,527,525,
        1,0,0,0,527,528,1,0,0,0,528,81,1,0,0,0,529,527,1,0,0,0,530,531,5,
        69,0,0,531,532,5,70,0,0,532,533,5,71,0,0,533,555,3,58,29,0,534,542,
        5,72,0,0,535,543,5,73,0,0,536,537,3,38,19,0,537,538,7,7,0,0,538,
        543,1,0,0,0,539,540,3,58,29,0,540,541,5,74,0,0,541,543,1,0,0,0,542,
        535,1,0,0,0,542,536,1,0,0,0,542,539,1,0,0,0,543,544,1,0,0,0,544,
        555,3,60,30,0,545,546,5,76,0,0,546,547,5,73,0,0,547,555,3,60,30,
        0,548,549,5,77,0,0,549,550,5,78,0,0,550,551,5,79,0,0,551,555,3,38,
        19,0,552,553,5,80,0,0,553,555,5,81,0,0,554,530,1,0,0,0,554,534,1,
        0,0,0,554,545,1,0,0,0,554,548,1,0,0,0,554,552,1,0,0,0,555,83,1,0,
        0,0,556,557,5,82,0,0,557,560,3,58,29,0,558,559,5,15,0,0,559,561,
        3,110,55,0,560,558,1,0,0,0,560,561,1,0,0,0,561,566,1,0,0,0,562,565,
        3,86,43,0,563,565,3,62,31,0,564,562,1,0,0,0,564,563,1,0,0,0,565,
        568,1,0,0,0,566,564,1,0,0,0,566,567,1,0,0,0,567,85,1,0,0,0,568,566,
        1,0,0,0,569,577,3,88,44,0,570,571,5,83,0,0,571,572,5,84,0,0,572,
        577,3,98,49,0,573,574,5,85,0,0,574,575,5,84,0,0,575,577,3,98,49,
        0,576,569,1,0,0,0,576,570,1,0,0,0,576,573,1,0,0,0,577,87,1,0,0,0,
        578,579,5,86,0,0,579,580,5,259,0,0,580,581,5,11,0,0,581,669,3,24,
        12,0,582,583,5,87,0,0,583,584,5,259,0,0,584,585,5,11,0,0,585,669,
        3,24,12,0,586,587,5,88,0,0,587,592,5,259,0,0,588,589,5,6,0,0,589,
        591,5,259,0,0,590,588,1,0,0,0,591,594,1,0,0,0,592,590,1,0,0,0,592,
        593,1,0,0,0,593,669,1,0,0,0,594,592,1,0,0,0,595,596,5,89,0,0,596,
        597,5,23,0,0,597,669,3,60,30,0,598,599,5,90,0,0,599,600,5,259,0,
        0,600,601,5,11,0,0,601,669,3,24,12,0,602,603,5,91,0,0,603,608,3,
        96,48,0,604,605,5,6,0,0,605,607,3,96,48,0,606,604,1,0,0,0,607,610,
        1,0,0,0,608,606,1,0,0,0,608,609,1,0,0,0,609,669,1,0,0,0,610,608,
        1,0,0,0,611,612,5,92,0,0,612,613,5,93,0,0,613,669,3,38,19,0,614,
        615,5,94,0,0,615,616,5,58,0,0,616,617,3,38,19,0,617,618,5,75,0,0,
        618,620,3,60,30,0,619,621,3,90,45,0,620,619,1,0,0,0,620,621,1,0,
        0,0,621,669,1,0,0,0,622,623,5,18,0,0,623,624,5,93,0,0,624,625,3,
        38,19,0,625,626,5,75,0,0,626,628,3,60,30,0,627,629,3,90,45,0,628,
        627,1,0,0,0,628,629,1,0,0,0,629,669,1,0,0,0,630,631,5,95,0,0,631,
        642,7,8,0,0,632,633,5,99,0,0,633,634,5,84,0,0,634,639,3,92,46,0,
        635,636,5,6,0,0,636,638,3,92,46,0,637,635,1,0,0,0,638,641,1,0,0,
        0,639,637,1,0,0,0,639,640,1,0,0,0,640,643,1,0,0,0,641,639,1,0,0,
        0,642,632,1,0,0,0,642,643,1,0,0,0,643,669,1,0,0,0,644,645,5,100,
        0,0,645,646,5,101,0,0,646,647,5,259,0,0,647,648,5,102,0,0,648,653,
        5,259,0,0,649,650,5,6,0,0,650,652,5,259,0,0,651,649,1,0,0,0,652,
        655,1,0,0,0,653,651,1,0,0,0,653,654,1,0,0,0,654,657,1,0,0,0,655,
        653,1,0,0,0,656,658,3,100,50,0,657,656,1,0,0,0,657,658,1,0,0,0,658,
        669,1,0,0,0,659,660,5,103,0,0,660,661,7,9,0,0,661,666,3,60,30,0,
        662,663,5,105,0,0,663,664,3,38,19,0,664,665,5,75,0,0,665,667,1,0,
        0,0,666,662,1,0,0,0,666,667,1,0,0,0,667,669,1,0,0,0,668,578,1,0,
        0,0,668,582,1,0,0,0,668,586,1,0,0,0,668,595,1,0,0,0,668,598,1,0,
        0,0,668,602,1,0,0,0,668,611,1,0,0,0,668,614,1,0,0,0,668,622,1,0,
        0,0,668,630,1,0,0,0,668,644,1,0,0,0,668,659,1,0,0,0,669,89,1,0,0,
        0,670,671,5,94,0,0,671,672,5,84,0,0,672,673,5,106,0,0,673,91,1,0,
        0,0,674,675,3,94,47,0,675,676,5,107,0,0,676,677,3,94,47,0,677,93,
        1,0,0,0,678,679,7,10,0,0,679,95,1,0,0,0,680,681,5,109,0,0,681,697,
        7,11,0,0,682,683,5,112,0,0,683,697,7,12,0,0,684,694,5,113,0,0,685,
        695,5,57,0,0,686,691,5,259,0,0,687,688,5,6,0,0,688,690,5,259,0,0,
        689,687,1,0,0,0,690,693,1,0,0,0,691,689,1,0,0,0,691,692,1,0,0,0,
        692,695,1,0,0,0,693,691,1,0,0,0,694,685,1,0,0,0,694,686,1,0,0,0,
        695,697,1,0,0,0,696,680,1,0,0,0,696,682,1,0,0,0,696,684,1,0,0,0,
        697,97,1,0,0,0,698,699,3,58,29,0,699,700,5,114,0,0,700,701,5,259,
        0,0,701,704,1,0,0,0,702,704,3,110,55,0,703,698,1,0,0,0,703,702,1,
        0,0,0,704,99,1,0,0,0,705,706,5,115,0,0,706,711,3,102,51,0,707,708,
        5,6,0,0,708,710,3,102,51,0,709,707,1,0,0,0,710,713,1,0,0,0,711,709,
        1,0,0,0,711,712,1,0,0,0,712,101,1,0,0,0,713,711,1,0,0,0,714,715,
        7,13,0,0,715,103,1,0,0,0,716,717,5,119,0,0,717,718,3,58,29,0,718,
        719,5,15,0,0,719,720,3,30,15,0,720,105,1,0,0,0,721,722,5,120,0,0,
        722,723,3,58,29,0,723,724,5,15,0,0,724,728,3,108,54,0,725,726,5,
        121,0,0,726,729,5,259,0,0,727,729,3,62,31,0,728,725,1,0,0,0,728,
        727,1,0,0,0,729,730,1,0,0,0,730,728,1,0,0,0,730,731,1,0,0,0,731,
        107,1,0,0,0,732,733,7,14,0,0,733,109,1,0,0,0,734,735,5,120,0,0,735,
        736,3,60,30,0,736,111,1,0,0,0,737,738,5,127,0,0,738,739,3,58,29,
        0,739,740,5,15,0,0,740,743,3,30,15,0,741,744,3,114,57,0,742,744,
        3,62,31,0,743,741,1,0,0,0,743,742,1,0,0,0,744,745,1,0,0,0,745,743,
        1,0,0,0,745,746,1,0,0,0,746,113,1,0,0,0,747,748,5,128,0,0,748,754,
        5,259,0,0,749,750,5,129,0,0,750,754,5,259,0,0,751,752,5,130,0,0,
        752,754,3,110,55,0,753,747,1,0,0,0,753,749,1,0,0,0,753,751,1,0,0,
        0,754,115,1,0,0,0,755,756,5,131,0,0,756,759,3,58,29,0,757,760,3,
        118,59,0,758,760,3,62,31,0,759,757,1,0,0,0,759,758,1,0,0,0,760,761,
        1,0,0,0,761,759,1,0,0,0,761,762,1,0,0,0,762,117,1,0,0,0,763,774,
        5,132,0,0,764,765,5,133,0,0,765,775,5,259,0,0,766,767,5,134,0,0,
        767,771,5,259,0,0,768,770,3,120,60,0,769,768,1,0,0,0,770,773,1,0,
        0,0,771,769,1,0,0,0,771,772,1,0,0,0,772,775,1,0,0,0,773,771,1,0,
        0,0,774,764,1,0,0,0,774,766,1,0,0,0,775,815,1,0,0,0,776,777,5,135,
        0,0,777,815,7,15,0,0,778,779,5,137,0,0,779,815,7,16,0,0,780,781,
        5,138,0,0,781,782,5,84,0,0,782,815,3,30,15,0,783,784,5,138,0,0,784,
        785,5,139,0,0,785,815,5,140,0,0,786,787,5,141,0,0,787,815,3,124,
        62,0,788,789,5,142,0,0,789,790,5,84,0,0,790,815,3,124,62,0,791,792,
        5,143,0,0,792,797,3,60,30,0,793,794,5,6,0,0,794,796,3,60,30,0,795,
        793,1,0,0,0,796,799,1,0,0,0,797,795,1,0,0,0,797,798,1,0,0,0,798,
        815,1,0,0,0,799,797,1,0,0,0,800,806,5,144,0,0,801,802,5,259,0,0,
        802,803,5,11,0,0,803,807,3,24,12,0,804,807,3,110,55,0,805,807,5,
        57,0,0,806,801,1,0,0,0,806,804,1,0,0,0,806,805,1,0,0,0,807,815,1,
        0,0,0,808,809,5,145,0,0,809,812,5,101,0,0,810,811,5,146,0,0,811,
        813,5,147,0,0,812,810,1,0,0,0,812,813,1,0,0,0,813,815,1,0,0,0,814,
        763,1,0,0,0,814,776,1,0,0,0,814,778,1,0,0,0,814,780,1,0,0,0,814,
        783,1,0,0,0,814,786,1,0,0,0,814,788,1,0,0,0,814,791,1,0,0,0,814,
        800,1,0,0,0,814,808,1,0,0,0,815,119,1,0,0,0,816,817,5,148,0,0,817,
        823,3,122,61,0,818,819,5,149,0,0,819,823,5,259,0,0,820,821,5,150,
        0,0,821,823,5,259,0,0,822,816,1,0,0,0,822,818,1,0,0,0,822,820,1,
        0,0,0,823,121,1,0,0,0,824,833,3,38,19,0,825,826,5,29,0,0,826,827,
        5,30,0,0,827,828,3,38,19,0,828,829,5,6,0,0,829,830,3,38,19,0,830,
        831,5,31,0,0,831,833,1,0,0,0,832,824,1,0,0,0,832,825,1,0,0,0,833,
        123,1,0,0,0,834,847,5,57,0,0,835,836,5,120,0,0,836,837,5,151,0,0,
        837,847,3,60,30,0,838,843,3,30,15,0,839,840,5,6,0,0,840,842,3,30,
        15,0,841,839,1,0,0,0,842,845,1,0,0,0,843,841,1,0,0,0,843,844,1,0,
        0,0,844,847,1,0,0,0,845,843,1,0,0,0,846,834,1,0,0,0,846,835,1,0,
        0,0,846,838,1,0,0,0,847,125,1,0,0,0,848,849,5,152,0,0,849,850,3,
        58,29,0,850,851,5,84,0,0,851,855,3,30,15,0,852,854,3,62,31,0,853,
        852,1,0,0,0,854,857,1,0,0,0,855,853,1,0,0,0,855,856,1,0,0,0,856,
        858,1,0,0,0,857,855,1,0,0,0,858,862,5,8,0,0,859,861,3,130,65,0,860,
        859,1,0,0,0,861,864,1,0,0,0,862,860,1,0,0,0,862,863,1,0,0,0,863,
        865,1,0,0,0,864,862,1,0,0,0,865,866,5,9,0,0,866,127,1,0,0,0,867,
        868,5,153,0,0,868,872,3,58,29,0,869,871,3,62,31,0,870,869,1,0,0,
        0,871,874,1,0,0,0,872,870,1,0,0,0,872,873,1,0,0,0,873,875,1,0,0,
        0,874,872,1,0,0,0,875,880,5,8,0,0,876,879,3,126,63,0,877,879,3,128,
        64,0,878,876,1,0,0,0,878,877,1,0,0,0,879,882,1,0,0,0,880,878,1,0,
        0,0,880,881,1,0,0,0,881,883,1,0,0,0,882,880,1,0,0,0,883,884,5,9,
        0,0,884,129,1,0,0,0,885,886,5,154,0,0,886,887,3,58,29,0,887,888,
        5,84,0,0,888,892,3,30,15,0,889,891,3,62,31,0,890,889,1,0,0,0,891,
        894,1,0,0,0,892,890,1,0,0,0,892,893,1,0,0,0,893,895,1,0,0,0,894,
        892,1,0,0,0,895,899,5,8,0,0,896,898,3,130,65,0,897,896,1,0,0,0,898,
        901,1,0,0,0,899,897,1,0,0,0,899,900,1,0,0,0,900,902,1,0,0,0,901,
        899,1,0,0,0,902,903,5,9,0,0,903,952,1,0,0,0,904,905,5,155,0,0,905,
        906,3,58,29,0,906,907,5,69,0,0,907,911,5,4,0,0,908,910,3,62,31,0,
        909,908,1,0,0,0,910,913,1,0,0,0,911,909,1,0,0,0,911,912,1,0,0,0,
        912,914,1,0,0,0,913,911,1,0,0,0,914,918,5,8,0,0,915,917,3,132,66,
        0,916,915,1,0,0,0,917,920,1,0,0,0,918,916,1,0,0,0,918,919,1,0,0,
        0,919,921,1,0,0,0,920,918,1,0,0,0,921,922,5,9,0,0,922,952,1,0,0,
        0,923,924,5,153,0,0,924,928,3,58,29,0,925,927,3,62,31,0,926,925,
        1,0,0,0,927,930,1,0,0,0,928,926,1,0,0,0,928,929,1,0,0,0,929,931,
        1,0,0,0,930,928,1,0,0,0,931,935,5,8,0,0,932,934,3,130,65,0,933,932,
        1,0,0,0,934,937,1,0,0,0,935,933,1,0,0,0,935,936,1,0,0,0,936,938,
        1,0,0,0,937,935,1,0,0,0,938,939,5,9,0,0,939,952,1,0,0,0,940,941,
        5,156,0,0,941,942,5,84,0,0,942,946,3,30,15,0,943,945,3,62,31,0,944,
        943,1,0,0,0,945,948,1,0,0,0,946,944,1,0,0,0,946,947,1,0,0,0,947,
        952,1,0,0,0,948,946,1,0,0,0,949,950,5,157,0,0,950,952,3,60,30,0,
        951,885,1,0,0,0,951,904,1,0,0,0,951,923,1,0,0,0,951,940,1,0,0,0,
        951,949,1,0,0,0,952,131,1,0,0,0,953,954,5,158,0,0,954,955,3,58,29,
        0,955,956,5,84,0,0,956,960,3,30,15,0,957,959,3,62,31,0,958,957,1,
        0,0,0,959,962,1,0,0,0,960,958,1,0,0,0,960,961,1,0,0,0,961,963,1,
        0,0,0,962,960,1,0,0,0,963,967,5,8,0,0,964,966,3,130,65,0,965,964,
        1,0,0,0,966,969,1,0,0,0,967,965,1,0,0,0,967,968,1,0,0,0,968,970,
        1,0,0,0,969,967,1,0,0,0,970,971,5,9,0,0,971,133,1,0,0,0,972,973,
        5,159,0,0,973,974,3,58,29,0,974,975,5,15,0,0,975,976,3,60,30,0,976,
        977,7,7,0,0,977,978,3,60,30,0,978,135,1,0,0,0,979,980,5,160,0,0,
        980,986,3,58,29,0,981,982,5,15,0,0,982,983,3,60,30,0,983,984,5,78,
        0,0,984,985,3,60,30,0,985,987,1,0,0,0,986,981,1,0,0,0,986,987,1,
        0,0,0,987,992,1,0,0,0,988,991,3,138,69,0,989,991,3,62,31,0,990,988,
        1,0,0,0,990,989,1,0,0,0,991,994,1,0,0,0,992,990,1,0,0,0,992,993,
        1,0,0,0,993,137,1,0,0,0,994,992,1,0,0,0,995,1021,3,88,44,0,996,997,
        5,161,0,0,997,998,3,40,20,0,998,999,5,154,0,0,999,1000,3,38,19,0,
        1000,1021,1,0,0,0,1001,1002,5,48,0,0,1002,1021,3,58,29,0,1003,1004,
        5,162,0,0,1004,1007,5,163,0,0,1005,1006,5,164,0,0,1006,1008,3,60,
        30,0,1007,1005,1,0,0,0,1007,1008,1,0,0,0,1008,1021,1,0,0,0,1009,
        1010,5,165,0,0,1010,1011,3,38,19,0,1011,1012,5,73,0,0,1012,1015,
        3,58,29,0,1013,1014,5,164,0,0,1014,1016,3,60,30,0,1015,1013,1,0,
        0,0,1015,1016,1,0,0,0,1016,1021,1,0,0,0,1017,1018,7,17,0,0,1018,
        1019,5,84,0,0,1019,1021,3,98,49,0,1020,995,1,0,0,0,1020,996,1,0,
        0,0,1020,1001,1,0,0,0,1020,1003,1,0,0,0,1020,1009,1,0,0,0,1020,1017,
        1,0,0,0,1021,139,1,0,0,0,1022,1023,5,166,0,0,1023,1028,3,58,29,0,
        1024,1027,3,142,71,0,1025,1027,3,62,31,0,1026,1024,1,0,0,0,1026,
        1025,1,0,0,0,1027,1030,1,0,0,0,1028,1026,1,0,0,0,1028,1029,1,0,0,
        0,1029,141,1,0,0,0,1030,1028,1,0,0,0,1031,1041,3,88,44,0,1032,1033,
        5,167,0,0,1033,1034,5,139,0,0,1034,1041,3,58,29,0,1035,1036,5,49,
        0,0,1036,1041,7,18,0,0,1037,1038,7,17,0,0,1038,1039,5,84,0,0,1039,
        1041,3,98,49,0,1040,1031,1,0,0,0,1040,1032,1,0,0,0,1040,1035,1,0,
        0,0,1040,1037,1,0,0,0,1041,143,1,0,0,0,1042,1043,5,168,0,0,1043,
        1044,3,58,29,0,1044,1045,5,15,0,0,1045,1046,3,60,30,0,1046,1047,
        5,51,0,0,1047,1048,5,84,0,0,1048,1053,3,102,51,0,1049,1050,5,6,0,
        0,1050,1052,3,102,51,0,1051,1049,1,0,0,0,1052,1055,1,0,0,0,1053,
        1051,1,0,0,0,1053,1054,1,0,0,0,1054,145,1,0,0,0,1055,1053,1,0,0,
        0,1056,1057,5,99,0,0,1057,1058,5,69,0,0,1058,1059,3,58,29,0,1059,
        1060,5,15,0,0,1060,1065,3,60,30,0,1061,1062,5,6,0,0,1062,1064,3,
        60,30,0,1063,1061,1,0,0,0,1064,1067,1,0,0,0,1065,1063,1,0,0,0,1065,
        1066,1,0,0,0,1066,147,1,0,0,0,1067,1065,1,0,0,0,1068,1070,3,150,
        75,0,1069,1068,1,0,0,0,1070,1073,1,0,0,0,1071,1069,1,0,0,0,1071,
        1072,1,0,0,0,1072,1074,1,0,0,0,1073,1071,1,0,0,0,1074,1075,5,0,0,
        1,1075,149,1,0,0,0,1076,1077,5,169,0,0,1077,1081,3,58,29,0,1078,
        1080,3,152,76,0,1079,1078,1,0,0,0,1080,1083,1,0,0,0,1081,1079,1,
        0,0,0,1081,1082,1,0,0,0,1082,151,1,0,0,0,1083,1081,1,0,0,0,1084,
        1085,5,256,0,0,1085,1086,3,52,26,0,1086,1087,5,11,0,0,1087,1088,
        3,24,12,0,1088,1100,1,0,0,0,1089,1090,5,256,0,0,1090,1100,5,259,
        0,0,1091,1092,5,256,0,0,1092,1100,7,19,0,0,1093,1094,7,20,0,0,1094,
        1100,3,154,77,0,1095,1096,5,256,0,0,1096,1100,3,156,78,0,1097,1098,
        5,256,0,0,1098,1100,5,57,0,0,1099,1084,1,0,0,0,1099,1089,1,0,0,0,
        1099,1091,1,0,0,0,1099,1093,1,0,0,0,1099,1095,1,0,0,0,1099,1097,
        1,0,0,0,1100,153,1,0,0,0,1101,1113,5,259,0,0,1102,1103,5,256,0,0,
        1103,1104,5,256,0,0,1104,1109,5,256,0,0,1105,1106,5,6,0,0,1106,1108,
        5,256,0,0,1107,1105,1,0,0,0,1108,1111,1,0,0,0,1109,1107,1,0,0,0,
        1109,1110,1,0,0,0,1110,1113,1,0,0,0,1111,1109,1,0,0,0,1112,1101,
        1,0,0,0,1112,1102,1,0,0,0,1113,155,1,0,0,0,1114,1115,5,170,0,0,1115,
        1124,5,8,0,0,1116,1121,3,158,79,0,1117,1118,5,6,0,0,1118,1120,3,
        158,79,0,1119,1117,1,0,0,0,1120,1123,1,0,0,0,1121,1119,1,0,0,0,1121,
        1122,1,0,0,0,1122,1125,1,0,0,0,1123,1121,1,0,0,0,1124,1116,1,0,0,
        0,1124,1125,1,0,0,0,1125,1126,1,0,0,0,1126,1127,5,9,0,0,1127,157,
        1,0,0,0,1128,1129,8,21,0,0,1129,1130,5,15,0,0,1130,1131,3,160,80,
        0,1131,159,1,0,0,0,1132,1134,5,256,0,0,1133,1135,7,22,0,0,1134,1133,
        1,0,0,0,1134,1135,1,0,0,0,1135,1137,1,0,0,0,1136,1138,5,259,0,0,
        1137,1136,1,0,0,0,1137,1138,1,0,0,0,1138,1160,1,0,0,0,1139,1160,
        5,259,0,0,1140,1160,7,19,0,0,1141,1143,5,172,0,0,1142,1141,1,0,0,
        0,1142,1143,1,0,0,0,1143,1144,1,0,0,0,1144,1160,3,38,19,0,1145,1160,
        3,156,78,0,1146,1155,5,8,0,0,1147,1152,3,160,80,0,1148,1149,5,6,
        0,0,1149,1151,3,160,80,0,1150,1148,1,0,0,0,1151,1154,1,0,0,0,1152,
        1150,1,0,0,0,1152,1153,1,0,0,0,1153,1156,1,0,0,0,1154,1152,1,0,0,
        0,1155,1147,1,0,0,0,1155,1156,1,0,0,0,1156,1157,1,0,0,0,1157,1160,
        5,9,0,0,1158,1160,7,23,0,0,1159,1132,1,0,0,0,1159,1139,1,0,0,0,1159,
        1140,1,0,0,0,1159,1142,1,0,0,0,1159,1145,1,0,0,0,1159,1146,1,0,0,
        0,1159,1158,1,0,0,0,1160,161,1,0,0,0,1161,1162,7,24,0,0,1162,163,
        1,0,0,0,1163,1164,7,25,0,0,1164,165,1,0,0,0,1165,1166,7,26,0,0,1166,
        167,1,0,0,0,121,172,175,178,184,186,202,210,219,226,233,243,250,
        263,272,279,282,288,294,298,308,316,336,350,352,363,373,384,389,
        398,404,411,425,431,439,453,464,467,470,485,502,504,519,525,527,
        542,554,560,564,566,576,592,608,620,628,639,642,653,657,666,668,
        691,694,696,703,711,728,730,743,745,753,759,761,771,774,797,806,
        812,814,822,832,843,846,855,862,872,878,880,892,899,911,918,928,
        935,946,951,960,967,986,990,992,1007,1015,1020,1026,1028,1040,1053,
        1065,1071,1081,1099,1109,1112,1121,1124,1134,1137,1142,1152,1155,
        1159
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
