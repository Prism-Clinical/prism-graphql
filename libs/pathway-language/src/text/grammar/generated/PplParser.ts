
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
    public static readonly IDENTIFIER = 242;
    public static readonly DELIMITEDIDENTIFIER = 243;
    public static readonly QUOTEDIDENTIFIER = 244;
    public static readonly STRING = 245;
    public static readonly NUMBER = 246;
    public static readonly DATE = 247;
    public static readonly DATETIME = 248;
    public static readonly TIME = 249;
    public static readonly WS = 250;
    public static readonly COMMENT = 251;
    public static readonly LINE_COMMENT = 252;
    public static readonly RULE_program = 0;
    public static readonly RULE_statement = 1;
    public static readonly RULE_libraryDefinition = 2;
    public static readonly RULE_codesystemDefinition = 3;
    public static readonly RULE_valuesetDefinition = 4;
    public static readonly RULE_codesystemId = 5;
    public static readonly RULE_valuesetId = 6;
    public static readonly RULE_versionSpecifier = 7;
    public static readonly RULE_codeId = 8;
    public static readonly RULE_expressionDefinition = 9;
    public static readonly RULE_expression = 10;
    public static readonly RULE_expressionTerm = 11;
    public static readonly RULE_term = 12;
    public static readonly RULE_intervalSelector = 13;
    public static readonly RULE_quantity = 14;
    public static readonly RULE_unit = 15;
    public static readonly RULE_dateTimePrecision = 16;
    public static readonly RULE_pluralDateTimePrecision = 17;
    public static readonly RULE_qualifiedInvocation = 18;
    public static readonly RULE_invocation = 19;
    public static readonly RULE_literal = 20;
    public static readonly RULE_qualifiedIdentifier = 21;
    public static readonly RULE_qualifier = 22;
    public static readonly RULE_referentialIdentifier = 23;
    public static readonly RULE_identifier = 24;
    public static readonly RULE_annotation = 25;
    public static readonly RULE_citesClause = 26;
    public static readonly RULE_rationaleClause = 27;
    public static readonly RULE_expansionDeclaration = 28;
    public static readonly RULE_expansionCode = 29;
    public static readonly RULE_coversDeclaration = 30;
    public static readonly RULE_notARule = 31;
    public static readonly RULE_citationDeclaration = 32;
    public static readonly RULE_citationClause = 33;
    public static readonly RULE_evidenceDeclaration = 34;
    public static readonly RULE_evidenceClause = 35;
    public static readonly RULE_selectionClause = 36;
    public static readonly RULE_countsWhenMissing = 37;
    public static readonly RULE_usePair = 38;
    public static readonly RULE_useClass = 39;
    public static readonly RULE_admitRule = 40;
    public static readonly RULE_criterion = 41;
    public static readonly RULE_settlesClause = 42;
    public static readonly RULE_settledCause = 43;
    public static readonly RULE_applicabilityDeclaration = 44;
    public static readonly RULE_undecidedDeclaration = 45;
    public static readonly RULE_undecidedType = 46;
    public static readonly RULE_undecidedReference = 47;
    public static readonly RULE_findingDeclaration = 48;
    public static readonly RULE_findingClause = 49;
    public static readonly RULE_recommendationDeclaration = 50;
    public static readonly RULE_recommendationClause = 51;
    public static readonly RULE_conditionList = 52;
    public static readonly RULE_rootDeclaration = 53;
    public static readonly RULE_rootGroup = 54;
    public static readonly RULE_nodeItem = 55;
    public static readonly RULE_optionDeclaration = 56;
    public static readonly RULE_sequenceDeclaration = 57;
    public static readonly RULE_readingDeclaration = 58;
    public static readonly RULE_readingClause = 59;
    public static readonly RULE_eventDeclaration = 60;
    public static readonly RULE_eventClause = 61;
    public static readonly RULE_knownDeclaration = 62;
    public static readonly RULE_onlyOneDeclaration = 63;
    public static readonly RULE_reservedWord = 64;
    public static readonly RULE_keywordIdentifier = 65;
    public static readonly RULE_rejectedSymbol = 66;

    public static readonly literalNames = [
        null, "'ppl'", "'nonclinical'", "'library'", "'version'", "'codesystem'", 
        "':'", "'valueset'", "'define'", "'not'", "'<='", "'<'", "'>'", 
        "'>='", "'in'", "'and'", "'or'", "'.'", "'('", "')'", "'Interval'", 
        "'['", "','", "']'", "'year'", "'month'", "'week'", "'day'", "'hour'", 
        "'minute'", "'second'", "'millisecond'", "'years'", "'months'", 
        "'weeks'", "'days'", "'hours'", "'minutes'", "'seconds'", "'milliseconds'", 
        "'value'", "'elapsed'", "'true'", "'false'", "'cites'", "'rationale'", 
        "'expansion'", "'covers'", "'codes'", "'none'", "'{'", "'}'", "'from'", 
        "'lines'", "'to'", "'a'", "'rule'", "'citation'", "'file'", "'sha256'", 
        "'quote'", "'line'", "'evidence'", "'established'", "'when'", "'refuted'", 
        "'policy'", "'records'", "'sources'", "'concept'", "'corrections'", 
        "'admit'", "'current'", "'within'", "'counts'", "'after'", "'use'", 
        "'agreed'", "'latest'", "'first'", "'only'", "'ask'", "'clinician'", 
        "'answers'", "'missing'", "'follows'", "'indeterminate'", "'episode'", 
        "'same'", "'any'", "'earlier'", "'encounter'", "'kind'", "'='", 
        "'settles'", "'conflicting'", "'invalid'", "'inadmissible'", "'applicability'", 
        "'undecided'", "'explains'", "'Boolean'", "'Conditions'", "'Evidence'", 
        "'Urgency'", "'Safety'", "'finding'", "'label'", "'heading'", "'urgency'", 
        "'recommendation'", "'action'", "'education'", "'direction'", "'for'", 
        "'against'", "'strength'", "'indicated'", "'by'", "'routes'", "'requires'", 
        "'excluded'", "'overrides'", "'safety'", "'review'", "'with'", "'patient'", 
        "'list'", "'root'", "'group'", "'step'", "'choice'", "'one'", "'of'", 
        "'stop'", "'recommend'", "'option'", "'sequence'", "'before'", "'reading'", 
        "'at'", "'unit'", "'advances'", "'daily'", "'while'", "'reaches'", 
        "'on'", "'event'", "'dated'", "'known'", "'aggregate'", "'all'", 
        "'as'", "'between'", "'case'", "'cast'", "'Code'", "'collapse'", 
        "'Concept'", "'convert'", "'difference'", "'distinct'", "'duration'", 
        "'during'", "'else'", "'exists'", "'expand'", "'flatten'", "'if'", 
        "'included in'", "'is'", "'let'", "'List'", "'maximum'", "'minimum'", 
        "'null'", "'occurs'", "'on or'", "'or on'", "'per'", "'point'", 
        "'properly'", "'return'", "'singleton'", "'sort'", "'such that'", 
        "'then'", "'Tuple'", "'without'", "'asc'", "'ascending'", "'called'", 
        "'code'", "'codesystems'", "'contains'", "'context'", "'date'", 
        "'default'", "'desc'", "'descending'", "'display'", "'div'", "'end'", 
        "'ends'", "'except'", "'fluent'", "'function'", "'implies'", "'include'", 
        "'includes'", "'intersect'", "'meets'", "'mod'", "'or after'", "'or before'", 
        "'or less'", "'or more'", "'overlaps'", "'parameter'", "'predecessor'", 
        "'private'", "'public'", "'start'", "'starting'", "'starts'", "'successor'", 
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
        "IDENTIFIER", "DELIMITEDIDENTIFIER", "QUOTEDIDENTIFIER", "STRING", 
        "NUMBER", "DATE", "DATETIME", "TIME", "WS", "COMMENT", "LINE_COMMENT"
    ];
    public static readonly ruleNames = [
        "program", "statement", "libraryDefinition", "codesystemDefinition", 
        "valuesetDefinition", "codesystemId", "valuesetId", "versionSpecifier", 
        "codeId", "expressionDefinition", "expression", "expressionTerm", 
        "term", "intervalSelector", "quantity", "unit", "dateTimePrecision", 
        "pluralDateTimePrecision", "qualifiedInvocation", "invocation", 
        "literal", "qualifiedIdentifier", "qualifier", "referentialIdentifier", 
        "identifier", "annotation", "citesClause", "rationaleClause", "expansionDeclaration", 
        "expansionCode", "coversDeclaration", "notARule", "citationDeclaration", 
        "citationClause", "evidenceDeclaration", "evidenceClause", "selectionClause", 
        "countsWhenMissing", "usePair", "useClass", "admitRule", "criterion", 
        "settlesClause", "settledCause", "applicabilityDeclaration", "undecidedDeclaration", 
        "undecidedType", "undecidedReference", "findingDeclaration", "findingClause", 
        "recommendationDeclaration", "recommendationClause", "conditionList", 
        "rootDeclaration", "rootGroup", "nodeItem", "optionDeclaration", 
        "sequenceDeclaration", "readingDeclaration", "readingClause", "eventDeclaration", 
        "eventClause", "knownDeclaration", "onlyOneDeclaration", "reservedWord", 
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
            this.state = 134;
            this.match(PplParser.T__0);
            this.state = 135;
            this.match(PplParser.NUMBER);
            this.state = 136;
            this.libraryDefinition();
            this.state = 138;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 2) {
                {
                this.state = 137;
                this.match(PplParser.T__1);
                }
            }

            this.state = 141;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 45) {
                {
                this.state = 140;
                this.rationaleClause();
                }
            }

            this.state = 146;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 416) !== 0) || ((((_la - 46)) & ~0x1F) === 0 && ((1 << (_la - 46)) & 67587) !== 0) || ((((_la - 80)) & ~0x1F) === 0 && ((1 << (_la - 80)) & 1141637121) !== 0) || ((((_la - 128)) & ~0x1F) === 0 && ((1 << (_la - 128)) & 2624003) !== 0)) {
                {
                {
                this.state = 143;
                this.statement();
                }
                }
                this.state = 148;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 149;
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
    public statement(): StatementContext {
        let localContext = new StatementContext(this.context, this.state);
        this.enterRule(localContext, 2, PplParser.RULE_statement);
        let _la: number;
        try {
            this.state = 217;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__4:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 151;
                this.codesystemDefinition();
                this.state = 155;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 44 || _la === 45) {
                    {
                    {
                    this.state = 152;
                    this.annotation();
                    }
                    }
                    this.state = 157;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__6:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 158;
                this.valuesetDefinition();
                this.state = 162;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 44 || _la === 45) {
                    {
                    {
                    this.state = 159;
                    this.annotation();
                    }
                    }
                    this.state = 164;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__45:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 165;
                this.expansionDeclaration();
                this.state = 169;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 44 || _la === 45) {
                    {
                    {
                    this.state = 166;
                    this.annotation();
                    }
                    }
                    this.state = 171;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__56:
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 172;
                this.citationDeclaration();
                }
                break;
            case PplParser.T__61:
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 173;
                this.evidenceDeclaration();
                }
                break;
            case PplParser.T__97:
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 174;
                this.applicabilityDeclaration();
                this.state = 178;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 44 || _la === 45) {
                    {
                    {
                    this.state = 175;
                    this.annotation();
                    }
                    }
                    this.state = 180;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__7:
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 181;
                this.expressionDefinition();
                this.state = 185;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 44 || _la === 45) {
                    {
                    {
                    this.state = 182;
                    this.annotation();
                    }
                    }
                    this.state = 187;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__98:
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 188;
                this.undecidedDeclaration();
                }
                break;
            case PplParser.T__105:
                this.enterOuterAlt(localContext, 9);
                {
                this.state = 189;
                this.findingDeclaration();
                }
                break;
            case PplParser.T__109:
                this.enterOuterAlt(localContext, 10);
                {
                this.state = 190;
                this.recommendationDeclaration();
                }
                break;
            case PplParser.T__46:
                this.enterOuterAlt(localContext, 11);
                {
                this.state = 191;
                this.coversDeclaration();
                }
                break;
            case PplParser.T__127:
                this.enterOuterAlt(localContext, 12);
                {
                this.state = 192;
                this.rootDeclaration();
                }
                break;
            case PplParser.T__128:
                this.enterOuterAlt(localContext, 13);
                {
                this.state = 193;
                this.rootGroup();
                }
                break;
            case PplParser.T__136:
                this.enterOuterAlt(localContext, 14);
                {
                this.state = 194;
                this.sequenceDeclaration();
                this.state = 198;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 44 || _la === 45) {
                    {
                    {
                    this.state = 195;
                    this.annotation();
                    }
                    }
                    this.state = 200;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__138:
                this.enterOuterAlt(localContext, 15);
                {
                this.state = 201;
                this.readingDeclaration();
                }
                break;
            case PplParser.T__146:
                this.enterOuterAlt(localContext, 16);
                {
                this.state = 202;
                this.eventDeclaration();
                }
                break;
            case PplParser.T__148:
                this.enterOuterAlt(localContext, 17);
                {
                this.state = 203;
                this.knownDeclaration();
                this.state = 207;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 44 || _la === 45) {
                    {
                    {
                    this.state = 204;
                    this.annotation();
                    }
                    }
                    this.state = 209;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__79:
                this.enterOuterAlt(localContext, 18);
                {
                this.state = 210;
                this.onlyOneDeclaration();
                this.state = 214;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 44 || _la === 45) {
                    {
                    {
                    this.state = 211;
                    this.annotation();
                    }
                    }
                    this.state = 216;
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
        this.enterRule(localContext, 4, PplParser.RULE_libraryDefinition);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 219;
            this.match(PplParser.T__2);
            this.state = 220;
            this.qualifiedIdentifier();
            this.state = 223;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 4) {
                {
                this.state = 221;
                this.match(PplParser.T__3);
                this.state = 222;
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
        this.enterRule(localContext, 6, PplParser.RULE_codesystemDefinition);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 225;
            this.match(PplParser.T__4);
            this.state = 226;
            this.identifier();
            this.state = 227;
            this.match(PplParser.T__5);
            this.state = 228;
            this.codesystemId();
            this.state = 231;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 4) {
                {
                this.state = 229;
                this.match(PplParser.T__3);
                this.state = 230;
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
        this.enterRule(localContext, 8, PplParser.RULE_valuesetDefinition);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 233;
            this.match(PplParser.T__6);
            this.state = 234;
            this.identifier();
            this.state = 235;
            this.match(PplParser.T__5);
            this.state = 236;
            this.valuesetId();
            this.state = 239;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 4) {
                {
                this.state = 237;
                this.match(PplParser.T__3);
                this.state = 238;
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
        this.enterRule(localContext, 10, PplParser.RULE_codesystemId);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 241;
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
        this.enterRule(localContext, 12, PplParser.RULE_valuesetId);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 243;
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
        this.enterRule(localContext, 14, PplParser.RULE_versionSpecifier);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 245;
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
        this.enterRule(localContext, 16, PplParser.RULE_codeId);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 247;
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
        this.enterRule(localContext, 18, PplParser.RULE_expressionDefinition);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 249;
            this.match(PplParser.T__7);
            this.state = 250;
            this.identifier();
            this.state = 251;
            this.match(PplParser.T__5);
            this.state = 252;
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
        let _startState = 20;
        this.enterRecursionRule(localContext, 20, PplParser.RULE_expression, _p);
        let _la: number;
        try {
            let alternative: number;
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 259;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__17:
            case PplParser.T__19:
            case PplParser.T__41:
            case PplParser.T__42:
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
            case PplParser.NUMBER:
                {
                localContext = new TermExpressionContext(localContext);
                this.context = localContext;
                previousContext = localContext;

                this.state = 255;
                this.expressionTerm(0);
                }
                break;
            case PplParser.T__8:
                {
                localContext = new NotExpressionContext(localContext);
                this.context = localContext;
                previousContext = localContext;
                this.state = 256;
                this.match(PplParser.T__8);
                this.state = 257;
                this.expression(6);
                }
                break;
            case PplParser.T__98:
                {
                localContext = new UndecidedExpressionContext(localContext);
                this.context = localContext;
                previousContext = localContext;
                this.state = 258;
                this.undecidedReference();
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
            this.context!.stop = this.tokenStream.LT(-1);
            this.state = 275;
            this.errorHandler.sync(this);
            alternative = this.interpreter.adaptivePredict(this.tokenStream, 17, this.context);
            while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                if (alternative === 1) {
                    if (this.parseListeners != null) {
                        this.triggerExitRuleEvent();
                    }
                    previousContext = localContext;
                    {
                    this.state = 273;
                    this.errorHandler.sync(this);
                    switch (this.interpreter.adaptivePredict(this.tokenStream, 16, this.context) ) {
                    case 1:
                        {
                        localContext = new InequalityExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 261;
                        if (!(this.precpred(this.context, 5))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 5)");
                        }
                        this.state = 262;
                        _la = this.tokenStream.LA(1);
                        if(!((((_la) & ~0x1F) === 0 && ((1 << _la) & 15360) !== 0))) {
                        this.errorHandler.recoverInline(this);
                        }
                        else {
                            this.errorHandler.reportMatch(this);
                            this.consume();
                        }
                        this.state = 263;
                        this.expression(6);
                        }
                        break;
                    case 2:
                        {
                        localContext = new MembershipExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 264;
                        if (!(this.precpred(this.context, 4))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 4)");
                        }
                        this.state = 265;
                        this.match(PplParser.T__13);
                        this.state = 266;
                        this.expression(5);
                        }
                        break;
                    case 3:
                        {
                        localContext = new AndExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 267;
                        if (!(this.precpred(this.context, 3))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 3)");
                        }
                        this.state = 268;
                        this.match(PplParser.T__14);
                        this.state = 269;
                        this.expression(4);
                        }
                        break;
                    case 4:
                        {
                        localContext = new OrExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 270;
                        if (!(this.precpred(this.context, 2))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 2)");
                        }
                        this.state = 271;
                        this.match(PplParser.T__15);
                        this.state = 272;
                        this.expression(3);
                        }
                        break;
                    }
                    }
                }
                this.state = 277;
                this.errorHandler.sync(this);
                alternative = this.interpreter.adaptivePredict(this.tokenStream, 17, this.context);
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
        let _startState = 22;
        this.enterRecursionRule(localContext, 22, PplParser.RULE_expressionTerm, _p);
        try {
            let alternative: number;
            this.enterOuterAlt(localContext, 1);
            {
            {
            localContext = new TermExpressionTermContext(localContext);
            this.context = localContext;
            previousContext = localContext;

            this.state = 279;
            this.term();
            }
            this.context!.stop = this.tokenStream.LT(-1);
            this.state = 286;
            this.errorHandler.sync(this);
            alternative = this.interpreter.adaptivePredict(this.tokenStream, 18, this.context);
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
                    this.state = 281;
                    if (!(this.precpred(this.context, 1))) {
                        throw this.createFailedPredicateException("this.precpred(this.context, 1)");
                    }
                    this.state = 282;
                    this.match(PplParser.T__16);
                    this.state = 283;
                    this.qualifiedInvocation();
                    }
                    }
                }
                this.state = 288;
                this.errorHandler.sync(this);
                alternative = this.interpreter.adaptivePredict(this.tokenStream, 18, this.context);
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
        this.enterRule(localContext, 24, PplParser.RULE_term);
        try {
            this.state = 296;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
                localContext = new InvocationTermContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 289;
                this.invocation();
                }
                break;
            case PplParser.T__41:
            case PplParser.T__42:
            case PplParser.NUMBER:
                localContext = new LiteralTermContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 290;
                this.literal();
                }
                break;
            case PplParser.T__19:
                localContext = new IntervalSelectorTermContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 291;
                this.intervalSelector();
                }
                break;
            case PplParser.T__17:
                localContext = new ParenthesizedTermContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 292;
                this.match(PplParser.T__17);
                this.state = 293;
                this.expression(0);
                this.state = 294;
                this.match(PplParser.T__18);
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
        this.enterRule(localContext, 26, PplParser.RULE_intervalSelector);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 298;
            this.match(PplParser.T__19);
            this.state = 299;
            _la = this.tokenStream.LA(1);
            if(!(_la === 18 || _la === 21)) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            this.state = 300;
            this.expression(0);
            this.state = 301;
            this.match(PplParser.T__21);
            this.state = 302;
            this.expression(0);
            this.state = 303;
            _la = this.tokenStream.LA(1);
            if(!(_la === 19 || _la === 23)) {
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
        this.enterRule(localContext, 28, PplParser.RULE_quantity);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 305;
            this.match(PplParser.NUMBER);
            this.state = 307;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 20, this.context) ) {
            case 1:
                {
                this.state = 306;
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
        this.enterRule(localContext, 30, PplParser.RULE_unit);
        try {
            this.state = 312;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__23:
            case PplParser.T__24:
            case PplParser.T__25:
            case PplParser.T__26:
            case PplParser.T__27:
            case PplParser.T__28:
            case PplParser.T__29:
            case PplParser.T__30:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 309;
                this.dateTimePrecision();
                }
                break;
            case PplParser.T__31:
            case PplParser.T__32:
            case PplParser.T__33:
            case PplParser.T__34:
            case PplParser.T__35:
            case PplParser.T__36:
            case PplParser.T__37:
            case PplParser.T__38:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 310;
                this.pluralDateTimePrecision();
                }
                break;
            case PplParser.STRING:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 311;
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
        this.enterRule(localContext, 32, PplParser.RULE_dateTimePrecision);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 314;
            _la = this.tokenStream.LA(1);
            if(!((((_la) & ~0x1F) === 0 && ((1 << _la) & 4278190080) !== 0))) {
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
        this.enterRule(localContext, 34, PplParser.RULE_pluralDateTimePrecision);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 316;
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
    public qualifiedInvocation(): QualifiedInvocationContext {
        let localContext = new QualifiedInvocationContext(this.context, this.state);
        this.enterRule(localContext, 36, PplParser.RULE_qualifiedInvocation);
        try {
            localContext = new QualifiedMemberInvocationContext(localContext);
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 321;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
                {
                this.state = 318;
                this.referentialIdentifier();
                }
                break;
            case PplParser.T__39:
                {
                this.state = 319;
                this.match(PplParser.T__39);
                }
                break;
            case PplParser.T__40:
                {
                this.state = 320;
                this.match(PplParser.T__40);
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
        this.enterRule(localContext, 38, PplParser.RULE_invocation);
        try {
            localContext = new MemberInvocationContext(localContext);
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 323;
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
        this.enterRule(localContext, 40, PplParser.RULE_literal);
        let _la: number;
        try {
            this.state = 327;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__41:
            case PplParser.T__42:
                localContext = new BooleanLiteralContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 325;
                _la = this.tokenStream.LA(1);
                if(!(_la === 42 || _la === 43)) {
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
                this.state = 326;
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
        this.enterRule(localContext, 42, PplParser.RULE_qualifiedIdentifier);
        try {
            let alternative: number;
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 334;
            this.errorHandler.sync(this);
            alternative = this.interpreter.adaptivePredict(this.tokenStream, 24, this.context);
            while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                if (alternative === 1) {
                    {
                    {
                    this.state = 329;
                    this.qualifier();
                    this.state = 330;
                    this.match(PplParser.T__16);
                    }
                    }
                }
                this.state = 336;
                this.errorHandler.sync(this);
                alternative = this.interpreter.adaptivePredict(this.tokenStream, 24, this.context);
            }
            this.state = 337;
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
        this.enterRule(localContext, 44, PplParser.RULE_qualifier);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 339;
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
        this.enterRule(localContext, 46, PplParser.RULE_referentialIdentifier);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 341;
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
        this.enterRule(localContext, 48, PplParser.RULE_identifier);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 343;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 242)) & ~0x1F) === 0 && ((1 << (_la - 242)) & 7) !== 0))) {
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
        this.enterRule(localContext, 50, PplParser.RULE_annotation);
        try {
            this.state = 347;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__43:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 345;
                this.citesClause();
                }
                break;
            case PplParser.T__44:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 346;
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
        this.enterRule(localContext, 52, PplParser.RULE_citesClause);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 349;
            this.match(PplParser.T__43);
            this.state = 350;
            this.identifier();
            this.state = 355;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 22) {
                {
                {
                this.state = 351;
                this.match(PplParser.T__21);
                this.state = 352;
                this.identifier();
                }
                }
                this.state = 357;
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
        this.enterRule(localContext, 54, PplParser.RULE_rationaleClause);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 358;
            this.match(PplParser.T__44);
            this.state = 359;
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
        this.enterRule(localContext, 56, PplParser.RULE_expansionDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 361;
            this.match(PplParser.T__45);
            this.state = 362;
            this.identifier();
            this.state = 363;
            this.match(PplParser.T__46);
            this.state = 364;
            this.identifier();
            this.state = 369;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 22) {
                {
                {
                this.state = 365;
                this.match(PplParser.T__21);
                this.state = 366;
                this.identifier();
                }
                }
                this.state = 371;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 372;
            this.match(PplParser.T__47);
            this.state = 386;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__48:
                {
                this.state = 373;
                this.match(PplParser.T__48);
                }
                break;
            case PplParser.T__49:
                {
                this.state = 374;
                this.match(PplParser.T__49);
                this.state = 383;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 245) {
                    {
                    this.state = 375;
                    this.expansionCode();
                    this.state = 380;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                    while (_la === 22) {
                        {
                        {
                        this.state = 376;
                        this.match(PplParser.T__21);
                        this.state = 377;
                        this.expansionCode();
                        }
                        }
                        this.state = 382;
                        this.errorHandler.sync(this);
                        _la = this.tokenStream.LA(1);
                    }
                    }
                }

                this.state = 385;
                this.match(PplParser.T__50);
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
        this.enterRule(localContext, 58, PplParser.RULE_expansionCode);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 388;
            this.codeId();
            this.state = 389;
            this.match(PplParser.T__51);
            this.state = 390;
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
        this.enterRule(localContext, 60, PplParser.RULE_coversDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 392;
            this.match(PplParser.T__46);
            this.state = 393;
            this.match(PplParser.STRING);
            this.state = 394;
            this.match(PplParser.T__52);
            this.state = 395;
            this.match(PplParser.NUMBER);
            this.state = 396;
            this.match(PplParser.T__53);
            this.state = 397;
            this.match(PplParser.NUMBER);
            this.state = 401;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 9) {
                {
                {
                this.state = 398;
                this.notARule();
                }
                }
                this.state = 403;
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
        this.enterRule(localContext, 62, PplParser.RULE_notARule);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 404;
            this.match(PplParser.T__8);
            this.state = 405;
            this.match(PplParser.T__54);
            this.state = 406;
            this.match(PplParser.T__55);
            this.state = 407;
            this.match(PplParser.T__52);
            this.state = 408;
            this.match(PplParser.NUMBER);
            this.state = 409;
            this.match(PplParser.T__53);
            this.state = 410;
            this.match(PplParser.NUMBER);
            this.state = 411;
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
        this.enterRule(localContext, 64, PplParser.RULE_citationDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 413;
            this.match(PplParser.T__56);
            this.state = 414;
            this.identifier();
            this.state = 415;
            this.citationClause();
            this.state = 420;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 44)) & ~0x1F) === 0 && ((1 << (_la - 44)) & 115203) !== 0)) {
                {
                this.state = 418;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__52:
                case PplParser.T__57:
                case PplParser.T__58:
                case PplParser.T__59:
                    {
                    this.state = 416;
                    this.citationClause();
                    }
                    break;
                case PplParser.T__43:
                case PplParser.T__44:
                    {
                    this.state = 417;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 422;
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
        this.enterRule(localContext, 66, PplParser.RULE_citationClause);
        try {
            this.state = 435;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__57:
                localContext = new CitationFileContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 423;
                this.match(PplParser.T__57);
                this.state = 424;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__58:
                localContext = new CitationSha256Context(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 425;
                this.match(PplParser.T__58);
                this.state = 426;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__52:
                localContext = new CitationLinesContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 427;
                this.match(PplParser.T__52);
                this.state = 428;
                this.match(PplParser.NUMBER);
                this.state = 429;
                this.match(PplParser.T__53);
                this.state = 430;
                this.match(PplParser.NUMBER);
                }
                break;
            case PplParser.T__59:
                localContext = new CitationQuoteContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 431;
                this.match(PplParser.T__59);
                this.state = 432;
                this.match(PplParser.T__60);
                this.state = 433;
                this.match(PplParser.NUMBER);
                this.state = 434;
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
    public evidenceDeclaration(): EvidenceDeclarationContext {
        let localContext = new EvidenceDeclarationContext(this.context, this.state);
        this.enterRule(localContext, 68, PplParser.RULE_evidenceDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 437;
            this.match(PplParser.T__61);
            this.state = 438;
            this.identifier();
            this.state = 441;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 6) {
                {
                this.state = 439;
                this.match(PplParser.T__5);
                this.state = 440;
                this.undecidedReference();
                }
            }

            this.state = 447;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 9 || ((((_la - 44)) & ~0x1F) === 0 && ((1 << (_la - 44)) & 1609039875) !== 0) || _la === 76 || _la === 81) {
                {
                this.state = 445;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__8:
                case PplParser.T__62:
                case PplParser.T__64:
                case PplParser.T__65:
                case PplParser.T__66:
                case PplParser.T__67:
                case PplParser.T__68:
                case PplParser.T__69:
                case PplParser.T__70:
                case PplParser.T__71:
                case PplParser.T__73:
                case PplParser.T__75:
                case PplParser.T__80:
                    {
                    this.state = 443;
                    this.evidenceClause();
                    }
                    break;
                case PplParser.T__43:
                case PplParser.T__44:
                    {
                    this.state = 444;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 449;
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
        this.enterRule(localContext, 70, PplParser.RULE_evidenceClause);
        try {
            this.state = 457;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__8:
            case PplParser.T__65:
            case PplParser.T__66:
            case PplParser.T__67:
            case PplParser.T__68:
            case PplParser.T__69:
            case PplParser.T__70:
            case PplParser.T__71:
            case PplParser.T__73:
            case PplParser.T__75:
            case PplParser.T__80:
                localContext = new EvidenceSelectionContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 450;
                this.selectionClause();
                }
                break;
            case PplParser.T__62:
                localContext = new EvidenceEstablishedContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 451;
                this.match(PplParser.T__62);
                this.state = 452;
                this.match(PplParser.T__63);
                this.state = 453;
                this.criterion();
                }
                break;
            case PplParser.T__64:
                localContext = new EvidenceRefutedContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 454;
                this.match(PplParser.T__64);
                this.state = 455;
                this.match(PplParser.T__63);
                this.state = 456;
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
        this.enterRule(localContext, 72, PplParser.RULE_selectionClause);
        let _la: number;
        try {
            this.state = 540;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__65:
                localContext = new SelectPolicyContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 459;
                this.match(PplParser.T__65);
                this.state = 460;
                this.match(PplParser.STRING);
                this.state = 461;
                this.match(PplParser.T__3);
                this.state = 462;
                this.versionSpecifier();
                }
                break;
            case PplParser.T__66:
                localContext = new SelectRecordsContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 463;
                this.match(PplParser.T__66);
                this.state = 464;
                this.match(PplParser.STRING);
                this.state = 465;
                this.match(PplParser.T__3);
                this.state = 466;
                this.versionSpecifier();
                }
                break;
            case PplParser.T__67:
                localContext = new SelectSourcesContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 467;
                this.match(PplParser.T__67);
                this.state = 468;
                this.match(PplParser.STRING);
                this.state = 473;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 22) {
                    {
                    {
                    this.state = 469;
                    this.match(PplParser.T__21);
                    this.state = 470;
                    this.match(PplParser.STRING);
                    }
                    }
                    this.state = 475;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__68:
                localContext = new SelectConceptContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 476;
                this.match(PplParser.T__68);
                this.state = 477;
                this.match(PplParser.T__13);
                this.state = 478;
                this.identifier();
                }
                break;
            case PplParser.T__69:
                localContext = new SelectCorrectionsContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 479;
                this.match(PplParser.T__69);
                this.state = 480;
                this.match(PplParser.STRING);
                this.state = 481;
                this.match(PplParser.T__3);
                this.state = 482;
                this.versionSpecifier();
                }
                break;
            case PplParser.T__70:
                localContext = new SelectAdmitContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 483;
                this.match(PplParser.T__70);
                this.state = 484;
                this.admitRule();
                this.state = 489;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 22) {
                    {
                    {
                    this.state = 485;
                    this.match(PplParser.T__21);
                    this.state = 486;
                    this.admitRule();
                    }
                    }
                    this.state = 491;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__71:
                localContext = new SelectCurrentContext(localContext);
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 492;
                this.match(PplParser.T__71);
                this.state = 493;
                this.match(PplParser.T__72);
                this.state = 494;
                this.quantity();
                }
                break;
            case PplParser.T__73:
                localContext = new SelectCountsFromContext(localContext);
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 495;
                this.match(PplParser.T__73);
                this.state = 496;
                this.match(PplParser.T__51);
                this.state = 497;
                this.quantity();
                this.state = 498;
                this.match(PplParser.T__74);
                this.state = 499;
                this.identifier();
                this.state = 501;
                this.errorHandler.sync(this);
                switch (this.interpreter.adaptivePredict(this.tokenStream, 41, this.context) ) {
                case 1:
                    {
                    this.state = 500;
                    this.countsWhenMissing();
                    }
                    break;
                }
                }
                break;
            case PplParser.T__8:
                localContext = new SelectNotWithinContext(localContext);
                this.enterOuterAlt(localContext, 9);
                {
                this.state = 503;
                this.match(PplParser.T__8);
                this.state = 504;
                this.match(PplParser.T__72);
                this.state = 505;
                this.quantity();
                this.state = 506;
                this.match(PplParser.T__74);
                this.state = 507;
                this.identifier();
                this.state = 509;
                this.errorHandler.sync(this);
                switch (this.interpreter.adaptivePredict(this.tokenStream, 42, this.context) ) {
                case 1:
                    {
                    this.state = 508;
                    this.countsWhenMissing();
                    }
                    break;
                }
                }
                break;
            case PplParser.T__75:
                localContext = new SelectUseContext(localContext);
                this.enterOuterAlt(localContext, 10);
                {
                this.state = 511;
                this.match(PplParser.T__75);
                this.state = 512;
                _la = this.tokenStream.LA(1);
                if(!(((((_la - 77)) & ~0x1F) === 0 && ((1 << (_la - 77)) & 7) !== 0))) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 523;
                this.errorHandler.sync(this);
                switch (this.interpreter.adaptivePredict(this.tokenStream, 44, this.context) ) {
                case 1:
                    {
                    this.state = 513;
                    this.match(PplParser.T__79);
                    this.state = 514;
                    this.match(PplParser.T__63);
                    this.state = 515;
                    this.usePair();
                    this.state = 520;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                    while (_la === 22) {
                        {
                        {
                        this.state = 516;
                        this.match(PplParser.T__21);
                        this.state = 517;
                        this.usePair();
                        }
                        }
                        this.state = 522;
                        this.errorHandler.sync(this);
                        _la = this.tokenStream.LA(1);
                    }
                    }
                    break;
                }
                }
                break;
            case PplParser.T__80:
                localContext = new SelectAskContext(localContext);
                this.enterOuterAlt(localContext, 11);
                {
                this.state = 525;
                this.match(PplParser.T__80);
                this.state = 526;
                this.match(PplParser.T__81);
                this.state = 527;
                this.match(PplParser.STRING);
                this.state = 528;
                this.match(PplParser.T__82);
                this.state = 529;
                this.match(PplParser.STRING);
                this.state = 534;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 22) {
                    {
                    {
                    this.state = 530;
                    this.match(PplParser.T__21);
                    this.state = 531;
                    this.match(PplParser.STRING);
                    }
                    }
                    this.state = 536;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 538;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 94) {
                    {
                    this.state = 537;
                    this.settlesClause();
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
        this.enterRule(localContext, 74, PplParser.RULE_countsWhenMissing);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 542;
            this.match(PplParser.T__73);
            this.state = 543;
            this.match(PplParser.T__63);
            this.state = 544;
            this.match(PplParser.T__83);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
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
        this.enterRule(localContext, 76, PplParser.RULE_usePair);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 546;
            this.useClass();
            this.state = 547;
            this.match(PplParser.T__84);
            this.state = 548;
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
        this.enterRule(localContext, 78, PplParser.RULE_useClass);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 550;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 63)) & ~0x1F) === 0 && ((1 << (_la - 63)) & 8388613) !== 0))) {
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
        this.enterRule(localContext, 80, PplParser.RULE_admitRule);
        let _la: number;
        try {
            let alternative: number;
            this.state = 568;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__86:
                localContext = new AdmitEpisodeContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 552;
                this.match(PplParser.T__86);
                this.state = 553;
                _la = this.tokenStream.LA(1);
                if(!(((((_la - 88)) & ~0x1F) === 0 && ((1 << (_la - 88)) & 7) !== 0))) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                break;
            case PplParser.T__90:
                localContext = new AdmitEncounterContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 554;
                this.match(PplParser.T__90);
                this.state = 555;
                _la = this.tokenStream.LA(1);
                if(!(_la === 88 || _la === 89)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                break;
            case PplParser.T__91:
                localContext = new AdmitKindContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 556;
                this.match(PplParser.T__91);
                this.state = 566;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__48:
                    {
                    this.state = 557;
                    this.match(PplParser.T__48);
                    }
                    break;
                case PplParser.STRING:
                    {
                    this.state = 558;
                    this.match(PplParser.STRING);
                    this.state = 563;
                    this.errorHandler.sync(this);
                    alternative = this.interpreter.adaptivePredict(this.tokenStream, 48, this.context);
                    while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                        if (alternative === 1) {
                            {
                            {
                            this.state = 559;
                            this.match(PplParser.T__21);
                            this.state = 560;
                            this.match(PplParser.STRING);
                            }
                            }
                        }
                        this.state = 565;
                        this.errorHandler.sync(this);
                        alternative = this.interpreter.adaptivePredict(this.tokenStream, 48, this.context);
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
        this.enterRule(localContext, 82, PplParser.RULE_criterion);
        try {
            this.state = 575;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 570;
                this.identifier();
                this.state = 571;
                this.match(PplParser.T__92);
                this.state = 572;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__98:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 574;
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
        this.enterRule(localContext, 84, PplParser.RULE_settlesClause);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 577;
            this.match(PplParser.T__93);
            this.state = 578;
            this.settledCause();
            this.state = 583;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 22) {
                {
                {
                this.state = 579;
                this.match(PplParser.T__21);
                this.state = 580;
                this.settledCause();
                }
                }
                this.state = 585;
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
        this.enterRule(localContext, 86, PplParser.RULE_settledCause);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 586;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 84)) & ~0x1F) === 0 && ((1 << (_la - 84)) & 14341) !== 0))) {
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
        this.enterRule(localContext, 88, PplParser.RULE_applicabilityDeclaration);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 588;
            this.match(PplParser.T__97);
            this.state = 589;
            this.identifier();
            this.state = 590;
            this.match(PplParser.T__5);
            this.state = 591;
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
        this.enterRule(localContext, 90, PplParser.RULE_undecidedDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 593;
            this.match(PplParser.T__98);
            this.state = 594;
            this.identifier();
            this.state = 595;
            this.match(PplParser.T__5);
            this.state = 596;
            this.undecidedType();
            this.state = 600;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                this.state = 600;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__99:
                    {
                    this.state = 597;
                    this.match(PplParser.T__99);
                    this.state = 598;
                    this.match(PplParser.STRING);
                    }
                    break;
                case PplParser.T__43:
                case PplParser.T__44:
                    {
                    this.state = 599;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 602;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            } while (_la === 44 || _la === 45 || _la === 100);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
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
        this.enterRule(localContext, 92, PplParser.RULE_undecidedType);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 604;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 101)) & ~0x1F) === 0 && ((1 << (_la - 101)) & 31) !== 0))) {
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
        this.enterRule(localContext, 94, PplParser.RULE_undecidedReference);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 606;
            this.match(PplParser.T__98);
            this.state = 607;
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
        this.enterRule(localContext, 96, PplParser.RULE_findingDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 609;
            this.match(PplParser.T__105);
            this.state = 610;
            this.identifier();
            this.state = 611;
            this.match(PplParser.T__5);
            this.state = 612;
            this.expression(0);
            this.state = 615;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                this.state = 615;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__106:
                case PplParser.T__107:
                case PplParser.T__108:
                    {
                    this.state = 613;
                    this.findingClause();
                    }
                    break;
                case PplParser.T__43:
                case PplParser.T__44:
                    {
                    this.state = 614;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 617;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            } while (_la === 44 || _la === 45 || ((((_la - 107)) & ~0x1F) === 0 && ((1 << (_la - 107)) & 7) !== 0));
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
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
        this.enterRule(localContext, 98, PplParser.RULE_findingClause);
        try {
            this.state = 625;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__106:
                localContext = new FindingLabelContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 619;
                this.match(PplParser.T__106);
                this.state = 620;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__107:
                localContext = new FindingHeadingContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 621;
                this.match(PplParser.T__107);
                this.state = 622;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__108:
                localContext = new FindingUrgencyContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 623;
                this.match(PplParser.T__108);
                this.state = 624;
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
        this.enterRule(localContext, 100, PplParser.RULE_recommendationDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 627;
            this.match(PplParser.T__109);
            this.state = 628;
            this.identifier();
            this.state = 631;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                this.state = 631;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__110:
                case PplParser.T__112:
                case PplParser.T__115:
                case PplParser.T__116:
                case PplParser.T__119:
                case PplParser.T__120:
                case PplParser.T__121:
                case PplParser.T__122:
                case PplParser.T__123:
                    {
                    this.state = 629;
                    this.recommendationClause();
                    }
                    break;
                case PplParser.T__43:
                case PplParser.T__44:
                    {
                    this.state = 630;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 633;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            } while (_la === 44 || _la === 45 || ((((_la - 111)) & ~0x1F) === 0 && ((1 << (_la - 111)) & 15973) !== 0));
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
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
        this.enterRule(localContext, 102, PplParser.RULE_recommendationClause);
        let _la: number;
        try {
            this.state = 676;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 63, this.context) ) {
            case 1:
                localContext = new RecommendationActionContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 635;
                this.match(PplParser.T__110);
                this.state = 636;
                this.match(PplParser.T__111);
                this.state = 637;
                this.match(PplParser.STRING);
                }
                break;
            case 2:
                localContext = new RecommendationDirectionContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 638;
                this.match(PplParser.T__112);
                this.state = 639;
                _la = this.tokenStream.LA(1);
                if(!(_la === 114 || _la === 115)) {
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
                this.state = 640;
                this.match(PplParser.T__115);
                this.state = 641;
                _la = this.tokenStream.LA(1);
                if(!(_la === 49 || _la === 245)) {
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
                this.state = 642;
                this.match(PplParser.T__116);
                this.state = 643;
                this.match(PplParser.T__63);
                this.state = 644;
                this.expression(0);
                }
                break;
            case 5:
                localContext = new RecommendationByRoutesContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 645;
                this.match(PplParser.T__116);
                this.state = 646;
                this.match(PplParser.T__117);
                this.state = 647;
                this.match(PplParser.T__118);
                }
                break;
            case 6:
                localContext = new RecommendationRequiresContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 648;
                this.match(PplParser.T__119);
                this.state = 649;
                this.conditionList();
                }
                break;
            case 7:
                localContext = new RecommendationExcludedContext(localContext);
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 650;
                this.match(PplParser.T__120);
                this.state = 651;
                this.match(PplParser.T__63);
                this.state = 652;
                this.conditionList();
                }
                break;
            case 8:
                localContext = new RecommendationOverridesContext(localContext);
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 653;
                this.match(PplParser.T__121);
                this.state = 654;
                this.identifier();
                this.state = 659;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 22) {
                    {
                    {
                    this.state = 655;
                    this.match(PplParser.T__21);
                    this.state = 656;
                    this.identifier();
                    }
                    }
                    this.state = 661;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case 9:
                localContext = new RecommendationSafetyContext(localContext);
                this.enterOuterAlt(localContext, 9);
                {
                this.state = 662;
                this.match(PplParser.T__122);
                this.state = 668;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.STRING:
                    {
                    this.state = 663;
                    this.match(PplParser.STRING);
                    this.state = 664;
                    this.match(PplParser.T__3);
                    this.state = 665;
                    this.versionSpecifier();
                    }
                    break;
                case PplParser.T__98:
                    {
                    this.state = 666;
                    this.undecidedReference();
                    }
                    break;
                case PplParser.T__48:
                    {
                    this.state = 667;
                    this.match(PplParser.T__48);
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
                this.state = 670;
                this.match(PplParser.T__123);
                this.state = 671;
                this.match(PplParser.T__81);
                this.state = 674;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 125) {
                    {
                    this.state = 672;
                    this.match(PplParser.T__124);
                    this.state = 673;
                    this.match(PplParser.T__125);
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
        this.enterRule(localContext, 104, PplParser.RULE_conditionList);
        let _la: number;
        try {
            this.state = 690;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 65, this.context) ) {
            case 1:
                localContext = new NoConditionsContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 678;
                this.match(PplParser.T__48);
                }
                break;
            case 2:
                localContext = new UndecidedConditionsContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 679;
                this.match(PplParser.T__98);
                this.state = 680;
                this.match(PplParser.T__126);
                this.state = 681;
                this.identifier();
                }
                break;
            case 3:
                localContext = new SomeConditionsContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 682;
                this.expression(0);
                this.state = 687;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 22) {
                    {
                    {
                    this.state = 683;
                    this.match(PplParser.T__21);
                    this.state = 684;
                    this.expression(0);
                    }
                    }
                    this.state = 689;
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
        this.enterRule(localContext, 106, PplParser.RULE_rootDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 692;
            this.match(PplParser.T__127);
            this.state = 693;
            this.identifier();
            this.state = 694;
            this.match(PplParser.T__63);
            this.state = 695;
            this.expression(0);
            this.state = 699;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 44 || _la === 45) {
                {
                {
                this.state = 696;
                this.annotation();
                }
                }
                this.state = 701;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 702;
            this.match(PplParser.T__49);
            this.state = 706;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 129)) & ~0x1F) === 0 && ((1 << (_la - 129)) & 103) !== 0)) {
                {
                {
                this.state = 703;
                this.nodeItem();
                }
                }
                this.state = 708;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 709;
            this.match(PplParser.T__50);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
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
        this.enterRule(localContext, 108, PplParser.RULE_rootGroup);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 711;
            this.match(PplParser.T__128);
            this.state = 712;
            this.identifier();
            this.state = 716;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 44 || _la === 45) {
                {
                {
                this.state = 713;
                this.annotation();
                }
                }
                this.state = 718;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 719;
            this.match(PplParser.T__49);
            this.state = 724;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 128 || _la === 129) {
                {
                this.state = 722;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__127:
                    {
                    this.state = 720;
                    this.rootDeclaration();
                    }
                    break;
                case PplParser.T__128:
                    {
                    this.state = 721;
                    this.rootGroup();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 726;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 727;
            this.match(PplParser.T__50);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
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
        this.enterRule(localContext, 110, PplParser.RULE_nodeItem);
        let _la: number;
        try {
            this.state = 795;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__129:
                localContext = new StepItemContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 729;
                this.match(PplParser.T__129);
                this.state = 730;
                this.identifier();
                this.state = 731;
                this.match(PplParser.T__63);
                this.state = 732;
                this.expression(0);
                this.state = 736;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 44 || _la === 45) {
                    {
                    {
                    this.state = 733;
                    this.annotation();
                    }
                    }
                    this.state = 738;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 739;
                this.match(PplParser.T__49);
                this.state = 743;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (((((_la - 129)) & ~0x1F) === 0 && ((1 << (_la - 129)) & 103) !== 0)) {
                    {
                    {
                    this.state = 740;
                    this.nodeItem();
                    }
                    }
                    this.state = 745;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 746;
                this.match(PplParser.T__50);
                }
                break;
            case PplParser.T__130:
                localContext = new ChoiceItemContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 748;
                this.match(PplParser.T__130);
                this.state = 749;
                this.identifier();
                this.state = 750;
                this.match(PplParser.T__131);
                this.state = 751;
                this.match(PplParser.T__132);
                this.state = 755;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 44 || _la === 45) {
                    {
                    {
                    this.state = 752;
                    this.annotation();
                    }
                    }
                    this.state = 757;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 758;
                this.match(PplParser.T__49);
                this.state = 762;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 136) {
                    {
                    {
                    this.state = 759;
                    this.optionDeclaration();
                    }
                    }
                    this.state = 764;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 765;
                this.match(PplParser.T__50);
                }
                break;
            case PplParser.T__128:
                localContext = new GroupItemContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 767;
                this.match(PplParser.T__128);
                this.state = 768;
                this.identifier();
                this.state = 772;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 44 || _la === 45) {
                    {
                    {
                    this.state = 769;
                    this.annotation();
                    }
                    }
                    this.state = 774;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 775;
                this.match(PplParser.T__49);
                this.state = 779;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (((((_la - 129)) & ~0x1F) === 0 && ((1 << (_la - 129)) & 103) !== 0)) {
                    {
                    {
                    this.state = 776;
                    this.nodeItem();
                    }
                    }
                    this.state = 781;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 782;
                this.match(PplParser.T__50);
                }
                break;
            case PplParser.T__133:
                localContext = new StopItemContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 784;
                this.match(PplParser.T__133);
                this.state = 785;
                this.match(PplParser.T__63);
                this.state = 786;
                this.expression(0);
                this.state = 790;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 44 || _la === 45) {
                    {
                    {
                    this.state = 787;
                    this.annotation();
                    }
                    }
                    this.state = 792;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__134:
                localContext = new RecommendItemContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 793;
                this.match(PplParser.T__134);
                this.state = 794;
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
        this.enterRule(localContext, 112, PplParser.RULE_optionDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 797;
            this.match(PplParser.T__135);
            this.state = 798;
            this.identifier();
            this.state = 799;
            this.match(PplParser.T__63);
            this.state = 800;
            this.expression(0);
            this.state = 804;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 44 || _la === 45) {
                {
                {
                this.state = 801;
                this.annotation();
                }
                }
                this.state = 806;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 807;
            this.match(PplParser.T__49);
            this.state = 811;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 129)) & ~0x1F) === 0 && ((1 << (_la - 129)) & 103) !== 0)) {
                {
                {
                this.state = 808;
                this.nodeItem();
                }
                }
                this.state = 813;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 814;
            this.match(PplParser.T__50);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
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
        this.enterRule(localContext, 114, PplParser.RULE_sequenceDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 816;
            this.match(PplParser.T__136);
            this.state = 817;
            this.identifier();
            this.state = 818;
            this.match(PplParser.T__5);
            this.state = 819;
            this.identifier();
            this.state = 820;
            _la = this.tokenStream.LA(1);
            if(!(_la === 75 || _la === 138)) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            this.state = 821;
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
        this.enterRule(localContext, 116, PplParser.RULE_readingDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 823;
            this.match(PplParser.T__138);
            this.state = 824;
            this.identifier();
            this.state = 830;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 6) {
                {
                this.state = 825;
                this.match(PplParser.T__5);
                this.state = 826;
                this.identifier();
                this.state = 827;
                this.match(PplParser.T__139);
                this.state = 828;
                this.identifier();
                }
            }

            this.state = 836;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 9 || ((((_la - 40)) & ~0x1F) === 0 && ((1 << (_la - 40)) & 4269801521) !== 0) || ((((_la - 72)) & ~0x1F) === 0 && ((1 << (_la - 72)) & 533) !== 0) || ((((_la - 141)) & ~0x1F) === 0 && ((1 << (_la - 141)) & 19) !== 0)) {
                {
                this.state = 834;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__8:
                case PplParser.T__39:
                case PplParser.T__62:
                case PplParser.T__64:
                case PplParser.T__65:
                case PplParser.T__66:
                case PplParser.T__67:
                case PplParser.T__68:
                case PplParser.T__69:
                case PplParser.T__70:
                case PplParser.T__71:
                case PplParser.T__73:
                case PplParser.T__75:
                case PplParser.T__80:
                case PplParser.T__140:
                case PplParser.T__141:
                case PplParser.T__144:
                    {
                    this.state = 832;
                    this.readingClause();
                    }
                    break;
                case PplParser.T__43:
                case PplParser.T__44:
                    {
                    this.state = 833;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 838;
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
        this.enterRule(localContext, 118, PplParser.RULE_readingClause);
        let _la: number;
        try {
            this.state = 864;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__8:
            case PplParser.T__65:
            case PplParser.T__66:
            case PplParser.T__67:
            case PplParser.T__68:
            case PplParser.T__69:
            case PplParser.T__70:
            case PplParser.T__71:
            case PplParser.T__73:
            case PplParser.T__75:
            case PplParser.T__80:
                localContext = new ReadingSelectionContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 839;
                this.selectionClause();
                }
                break;
            case PplParser.T__140:
                localContext = new ReadingUnitContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 840;
                this.match(PplParser.T__140);
                this.state = 841;
                this.unit();
                this.state = 842;
                this.match(PplParser.T__129);
                this.state = 843;
                this.quantity();
                }
                break;
            case PplParser.T__39:
                localContext = new ReadingValueContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 845;
                this.match(PplParser.T__39);
                this.state = 846;
                this.identifier();
                }
                break;
            case PplParser.T__141:
                localContext = new ReadingAdvancesContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 847;
                this.match(PplParser.T__141);
                this.state = 848;
                this.match(PplParser.T__142);
                this.state = 851;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 144) {
                    {
                    this.state = 849;
                    this.match(PplParser.T__143);
                    this.state = 850;
                    this.identifier();
                    }
                }

                }
                break;
            case PplParser.T__144:
                localContext = new ReadingReachesContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 853;
                this.match(PplParser.T__144);
                this.state = 854;
                this.quantity();
                this.state = 855;
                this.match(PplParser.T__145);
                this.state = 856;
                this.identifier();
                this.state = 859;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 144) {
                    {
                    this.state = 857;
                    this.match(PplParser.T__143);
                    this.state = 858;
                    this.identifier();
                    }
                }

                }
                break;
            case PplParser.T__62:
            case PplParser.T__64:
                localContext = new ReadingCriterionContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 861;
                _la = this.tokenStream.LA(1);
                if(!(_la === 63 || _la === 65)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 862;
                this.match(PplParser.T__63);
                this.state = 863;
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
        this.enterRule(localContext, 120, PplParser.RULE_eventDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 866;
            this.match(PplParser.T__146);
            this.state = 867;
            this.identifier();
            this.state = 872;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 9 || ((((_la - 41)) & ~0x1F) === 0 && ((1 << (_la - 41)) & 4282384409) !== 0) || ((((_la - 74)) & ~0x1F) === 0 && ((1 << (_la - 74)) & 133) !== 0) || _la === 148) {
                {
                this.state = 870;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__8:
                case PplParser.T__40:
                case PplParser.T__62:
                case PplParser.T__64:
                case PplParser.T__65:
                case PplParser.T__66:
                case PplParser.T__67:
                case PplParser.T__68:
                case PplParser.T__69:
                case PplParser.T__70:
                case PplParser.T__71:
                case PplParser.T__73:
                case PplParser.T__75:
                case PplParser.T__80:
                case PplParser.T__147:
                    {
                    this.state = 868;
                    this.eventClause();
                    }
                    break;
                case PplParser.T__43:
                case PplParser.T__44:
                    {
                    this.state = 869;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 874;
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
        this.enterRule(localContext, 122, PplParser.RULE_eventClause);
        let _la: number;
        try {
            this.state = 884;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__8:
            case PplParser.T__65:
            case PplParser.T__66:
            case PplParser.T__67:
            case PplParser.T__68:
            case PplParser.T__69:
            case PplParser.T__70:
            case PplParser.T__71:
            case PplParser.T__73:
            case PplParser.T__75:
            case PplParser.T__80:
                localContext = new EventSelectionContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 875;
                this.selectionClause();
                }
                break;
            case PplParser.T__147:
                localContext = new EventDatedByContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 876;
                this.match(PplParser.T__147);
                this.state = 877;
                this.match(PplParser.T__117);
                this.state = 878;
                this.identifier();
                }
                break;
            case PplParser.T__40:
                localContext = new EventElapsedContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 879;
                this.match(PplParser.T__40);
                this.state = 880;
                _la = this.tokenStream.LA(1);
                if(!(_la === 35 || _la === 36)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                break;
            case PplParser.T__62:
            case PplParser.T__64:
                localContext = new EventCriterionContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 881;
                _la = this.tokenStream.LA(1);
                if(!(_la === 63 || _la === 65)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 882;
                this.match(PplParser.T__63);
                this.state = 883;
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
        this.enterRule(localContext, 124, PplParser.RULE_knownDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 886;
            this.match(PplParser.T__148);
            this.state = 887;
            this.identifier();
            this.state = 888;
            this.match(PplParser.T__5);
            this.state = 889;
            this.identifier();
            this.state = 890;
            this.match(PplParser.T__42);
            this.state = 891;
            this.match(PplParser.T__63);
            this.state = 892;
            this.settledCause();
            this.state = 897;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 22) {
                {
                {
                this.state = 893;
                this.match(PplParser.T__21);
                this.state = 894;
                this.settledCause();
                }
                }
                this.state = 899;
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
        this.enterRule(localContext, 126, PplParser.RULE_onlyOneDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 900;
            this.match(PplParser.T__79);
            this.state = 901;
            this.match(PplParser.T__131);
            this.state = 902;
            this.identifier();
            this.state = 903;
            this.match(PplParser.T__5);
            this.state = 904;
            this.identifier();
            this.state = 909;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 22) {
                {
                {
                this.state = 905;
                this.match(PplParser.T__21);
                this.state = 906;
                this.identifier();
                }
                }
                this.state = 911;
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
    public reservedWord(): ReservedWordContext {
        let localContext = new ReservedWordContext(this.context, this.state);
        this.enterRule(localContext, 128, PplParser.RULE_reservedWord);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 912;
            _la = this.tokenStream.LA(1);
            if(!((((_la) & ~0x1F) === 0 && ((1 << _la) & 4279353856) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 5246207) !== 0) || ((((_la - 64)) & ~0x1F) === 0 && ((1 << (_la - 64)) & 16779777) !== 0) || ((((_la - 125)) & ~0x1F) === 0 && ((1 << (_la - 125)) & 4261421313) !== 0) || ((((_la - 157)) & ~0x1F) === 0 && ((1 << (_la - 157)) & 4294967295) !== 0))) {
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
        this.enterRule(localContext, 130, PplParser.RULE_keywordIdentifier);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 914;
            _la = this.tokenStream.LA(1);
            if(!((((_la) & ~0x1F) === 0 && ((1 << _la) & 440) !== 0) || _la === 69 || _la === 118 || ((((_la - 189)) & ~0x1F) === 0 && ((1 << (_la - 189)) & 4294967295) !== 0) || ((((_la - 221)) & ~0x1F) === 0 && ((1 << (_la - 221)) & 8191) !== 0))) {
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
        this.enterRule(localContext, 132, PplParser.RULE_rejectedSymbol);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 916;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 234)) & ~0x1F) === 0 && ((1 << (_la - 234)) & 255) !== 0))) {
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
        case 10:
            return this.expression_sempred(localContext as ExpressionContext, predIndex);
        case 11:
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
        4,1,252,919,2,0,7,0,2,1,7,1,2,2,7,2,2,3,7,3,2,4,7,4,2,5,7,5,2,6,
        7,6,2,7,7,7,2,8,7,8,2,9,7,9,2,10,7,10,2,11,7,11,2,12,7,12,2,13,7,
        13,2,14,7,14,2,15,7,15,2,16,7,16,2,17,7,17,2,18,7,18,2,19,7,19,2,
        20,7,20,2,21,7,21,2,22,7,22,2,23,7,23,2,24,7,24,2,25,7,25,2,26,7,
        26,2,27,7,27,2,28,7,28,2,29,7,29,2,30,7,30,2,31,7,31,2,32,7,32,2,
        33,7,33,2,34,7,34,2,35,7,35,2,36,7,36,2,37,7,37,2,38,7,38,2,39,7,
        39,2,40,7,40,2,41,7,41,2,42,7,42,2,43,7,43,2,44,7,44,2,45,7,45,2,
        46,7,46,2,47,7,47,2,48,7,48,2,49,7,49,2,50,7,50,2,51,7,51,2,52,7,
        52,2,53,7,53,2,54,7,54,2,55,7,55,2,56,7,56,2,57,7,57,2,58,7,58,2,
        59,7,59,2,60,7,60,2,61,7,61,2,62,7,62,2,63,7,63,2,64,7,64,2,65,7,
        65,2,66,7,66,1,0,1,0,1,0,1,0,3,0,139,8,0,1,0,3,0,142,8,0,1,0,5,0,
        145,8,0,10,0,12,0,148,9,0,1,0,1,0,1,1,1,1,5,1,154,8,1,10,1,12,1,
        157,9,1,1,1,1,1,5,1,161,8,1,10,1,12,1,164,9,1,1,1,1,1,5,1,168,8,
        1,10,1,12,1,171,9,1,1,1,1,1,1,1,1,1,5,1,177,8,1,10,1,12,1,180,9,
        1,1,1,1,1,5,1,184,8,1,10,1,12,1,187,9,1,1,1,1,1,1,1,1,1,1,1,1,1,
        1,1,1,1,5,1,197,8,1,10,1,12,1,200,9,1,1,1,1,1,1,1,1,1,5,1,206,8,
        1,10,1,12,1,209,9,1,1,1,1,1,5,1,213,8,1,10,1,12,1,216,9,1,3,1,218,
        8,1,1,2,1,2,1,2,1,2,3,2,224,8,2,1,3,1,3,1,3,1,3,1,3,1,3,3,3,232,
        8,3,1,4,1,4,1,4,1,4,1,4,1,4,3,4,240,8,4,1,5,1,5,1,6,1,6,1,7,1,7,
        1,8,1,8,1,9,1,9,1,9,1,9,1,9,1,10,1,10,1,10,1,10,1,10,3,10,260,8,
        10,1,10,1,10,1,10,1,10,1,10,1,10,1,10,1,10,1,10,1,10,1,10,1,10,5,
        10,274,8,10,10,10,12,10,277,9,10,1,11,1,11,1,11,1,11,1,11,1,11,5,
        11,285,8,11,10,11,12,11,288,9,11,1,12,1,12,1,12,1,12,1,12,1,12,1,
        12,3,12,297,8,12,1,13,1,13,1,13,1,13,1,13,1,13,1,13,1,14,1,14,3,
        14,308,8,14,1,15,1,15,1,15,3,15,313,8,15,1,16,1,16,1,17,1,17,1,18,
        1,18,1,18,3,18,322,8,18,1,19,1,19,1,20,1,20,3,20,328,8,20,1,21,1,
        21,1,21,5,21,333,8,21,10,21,12,21,336,9,21,1,21,1,21,1,22,1,22,1,
        23,1,23,1,24,1,24,1,25,1,25,3,25,348,8,25,1,26,1,26,1,26,1,26,5,
        26,354,8,26,10,26,12,26,357,9,26,1,27,1,27,1,27,1,28,1,28,1,28,1,
        28,1,28,1,28,5,28,368,8,28,10,28,12,28,371,9,28,1,28,1,28,1,28,1,
        28,1,28,1,28,5,28,379,8,28,10,28,12,28,382,9,28,3,28,384,8,28,1,
        28,3,28,387,8,28,1,29,1,29,1,29,1,29,1,30,1,30,1,30,1,30,1,30,1,
        30,1,30,5,30,400,8,30,10,30,12,30,403,9,30,1,31,1,31,1,31,1,31,1,
        31,1,31,1,31,1,31,1,31,1,32,1,32,1,32,1,32,1,32,5,32,419,8,32,10,
        32,12,32,422,9,32,1,33,1,33,1,33,1,33,1,33,1,33,1,33,1,33,1,33,1,
        33,1,33,1,33,3,33,436,8,33,1,34,1,34,1,34,1,34,3,34,442,8,34,1,34,
        1,34,5,34,446,8,34,10,34,12,34,449,9,34,1,35,1,35,1,35,1,35,1,35,
        1,35,1,35,3,35,458,8,35,1,36,1,36,1,36,1,36,1,36,1,36,1,36,1,36,
        1,36,1,36,1,36,1,36,5,36,472,8,36,10,36,12,36,475,9,36,1,36,1,36,
        1,36,1,36,1,36,1,36,1,36,1,36,1,36,1,36,1,36,5,36,488,8,36,10,36,
        12,36,491,9,36,1,36,1,36,1,36,1,36,1,36,1,36,1,36,1,36,1,36,3,36,
        502,8,36,1,36,1,36,1,36,1,36,1,36,1,36,3,36,510,8,36,1,36,1,36,1,
        36,1,36,1,36,1,36,1,36,5,36,519,8,36,10,36,12,36,522,9,36,3,36,524,
        8,36,1,36,1,36,1,36,1,36,1,36,1,36,1,36,5,36,533,8,36,10,36,12,36,
        536,9,36,1,36,3,36,539,8,36,3,36,541,8,36,1,37,1,37,1,37,1,37,1,
        38,1,38,1,38,1,38,1,39,1,39,1,40,1,40,1,40,1,40,1,40,1,40,1,40,1,
        40,1,40,5,40,562,8,40,10,40,12,40,565,9,40,3,40,567,8,40,3,40,569,
        8,40,1,41,1,41,1,41,1,41,1,41,3,41,576,8,41,1,42,1,42,1,42,1,42,
        5,42,582,8,42,10,42,12,42,585,9,42,1,43,1,43,1,44,1,44,1,44,1,44,
        1,44,1,45,1,45,1,45,1,45,1,45,1,45,1,45,4,45,601,8,45,11,45,12,45,
        602,1,46,1,46,1,47,1,47,1,47,1,48,1,48,1,48,1,48,1,48,1,48,4,48,
        616,8,48,11,48,12,48,617,1,49,1,49,1,49,1,49,1,49,1,49,3,49,626,
        8,49,1,50,1,50,1,50,1,50,4,50,632,8,50,11,50,12,50,633,1,51,1,51,
        1,51,1,51,1,51,1,51,1,51,1,51,1,51,1,51,1,51,1,51,1,51,1,51,1,51,
        1,51,1,51,1,51,1,51,1,51,1,51,1,51,5,51,658,8,51,10,51,12,51,661,
        9,51,1,51,1,51,1,51,1,51,1,51,1,51,3,51,669,8,51,1,51,1,51,1,51,
        1,51,3,51,675,8,51,3,51,677,8,51,1,52,1,52,1,52,1,52,1,52,1,52,1,
        52,5,52,686,8,52,10,52,12,52,689,9,52,3,52,691,8,52,1,53,1,53,1,
        53,1,53,1,53,5,53,698,8,53,10,53,12,53,701,9,53,1,53,1,53,5,53,705,
        8,53,10,53,12,53,708,9,53,1,53,1,53,1,54,1,54,1,54,5,54,715,8,54,
        10,54,12,54,718,9,54,1,54,1,54,1,54,5,54,723,8,54,10,54,12,54,726,
        9,54,1,54,1,54,1,55,1,55,1,55,1,55,1,55,5,55,735,8,55,10,55,12,55,
        738,9,55,1,55,1,55,5,55,742,8,55,10,55,12,55,745,9,55,1,55,1,55,
        1,55,1,55,1,55,1,55,1,55,5,55,754,8,55,10,55,12,55,757,9,55,1,55,
        1,55,5,55,761,8,55,10,55,12,55,764,9,55,1,55,1,55,1,55,1,55,1,55,
        5,55,771,8,55,10,55,12,55,774,9,55,1,55,1,55,5,55,778,8,55,10,55,
        12,55,781,9,55,1,55,1,55,1,55,1,55,1,55,1,55,5,55,789,8,55,10,55,
        12,55,792,9,55,1,55,1,55,3,55,796,8,55,1,56,1,56,1,56,1,56,1,56,
        5,56,803,8,56,10,56,12,56,806,9,56,1,56,1,56,5,56,810,8,56,10,56,
        12,56,813,9,56,1,56,1,56,1,57,1,57,1,57,1,57,1,57,1,57,1,57,1,58,
        1,58,1,58,1,58,1,58,1,58,1,58,3,58,831,8,58,1,58,1,58,5,58,835,8,
        58,10,58,12,58,838,9,58,1,59,1,59,1,59,1,59,1,59,1,59,1,59,1,59,
        1,59,1,59,1,59,1,59,3,59,852,8,59,1,59,1,59,1,59,1,59,1,59,1,59,
        3,59,860,8,59,1,59,1,59,1,59,3,59,865,8,59,1,60,1,60,1,60,1,60,5,
        60,871,8,60,10,60,12,60,874,9,60,1,61,1,61,1,61,1,61,1,61,1,61,1,
        61,1,61,1,61,3,61,885,8,61,1,62,1,62,1,62,1,62,1,62,1,62,1,62,1,
        62,1,62,5,62,896,8,62,10,62,12,62,899,9,62,1,63,1,63,1,63,1,63,1,
        63,1,63,1,63,5,63,908,8,63,10,63,12,63,911,9,63,1,64,1,64,1,65,1,
        65,1,66,1,66,1,66,0,2,20,22,67,0,2,4,6,8,10,12,14,16,18,20,22,24,
        26,28,30,32,34,36,38,40,42,44,46,48,50,52,54,56,58,60,62,64,66,68,
        70,72,74,76,78,80,82,84,86,88,90,92,94,96,98,100,102,104,106,108,
        110,112,114,116,118,120,122,124,126,128,130,132,0,21,1,0,10,13,2,
        0,18,18,21,21,2,0,19,19,23,23,1,0,24,31,1,0,32,39,1,0,42,43,1,0,
        242,244,1,0,77,79,3,0,63,63,65,65,86,86,1,0,88,90,1,0,88,89,3,0,
        84,84,86,86,95,97,1,0,101,105,1,0,114,115,2,0,49,49,245,245,2,0,
        75,75,138,138,2,0,63,63,65,65,1,0,35,36,15,0,9,9,14,16,20,20,24,
        39,42,43,52,52,54,54,64,64,73,73,75,75,88,88,125,125,133,133,138,
        138,150,188,5,0,3,5,7,8,69,69,118,118,189,233,1,0,234,241,999,0,
        134,1,0,0,0,2,217,1,0,0,0,4,219,1,0,0,0,6,225,1,0,0,0,8,233,1,0,
        0,0,10,241,1,0,0,0,12,243,1,0,0,0,14,245,1,0,0,0,16,247,1,0,0,0,
        18,249,1,0,0,0,20,259,1,0,0,0,22,278,1,0,0,0,24,296,1,0,0,0,26,298,
        1,0,0,0,28,305,1,0,0,0,30,312,1,0,0,0,32,314,1,0,0,0,34,316,1,0,
        0,0,36,321,1,0,0,0,38,323,1,0,0,0,40,327,1,0,0,0,42,334,1,0,0,0,
        44,339,1,0,0,0,46,341,1,0,0,0,48,343,1,0,0,0,50,347,1,0,0,0,52,349,
        1,0,0,0,54,358,1,0,0,0,56,361,1,0,0,0,58,388,1,0,0,0,60,392,1,0,
        0,0,62,404,1,0,0,0,64,413,1,0,0,0,66,435,1,0,0,0,68,437,1,0,0,0,
        70,457,1,0,0,0,72,540,1,0,0,0,74,542,1,0,0,0,76,546,1,0,0,0,78,550,
        1,0,0,0,80,568,1,0,0,0,82,575,1,0,0,0,84,577,1,0,0,0,86,586,1,0,
        0,0,88,588,1,0,0,0,90,593,1,0,0,0,92,604,1,0,0,0,94,606,1,0,0,0,
        96,609,1,0,0,0,98,625,1,0,0,0,100,627,1,0,0,0,102,676,1,0,0,0,104,
        690,1,0,0,0,106,692,1,0,0,0,108,711,1,0,0,0,110,795,1,0,0,0,112,
        797,1,0,0,0,114,816,1,0,0,0,116,823,1,0,0,0,118,864,1,0,0,0,120,
        866,1,0,0,0,122,884,1,0,0,0,124,886,1,0,0,0,126,900,1,0,0,0,128,
        912,1,0,0,0,130,914,1,0,0,0,132,916,1,0,0,0,134,135,5,1,0,0,135,
        136,5,246,0,0,136,138,3,4,2,0,137,139,5,2,0,0,138,137,1,0,0,0,138,
        139,1,0,0,0,139,141,1,0,0,0,140,142,3,54,27,0,141,140,1,0,0,0,141,
        142,1,0,0,0,142,146,1,0,0,0,143,145,3,2,1,0,144,143,1,0,0,0,145,
        148,1,0,0,0,146,144,1,0,0,0,146,147,1,0,0,0,147,149,1,0,0,0,148,
        146,1,0,0,0,149,150,5,0,0,1,150,1,1,0,0,0,151,155,3,6,3,0,152,154,
        3,50,25,0,153,152,1,0,0,0,154,157,1,0,0,0,155,153,1,0,0,0,155,156,
        1,0,0,0,156,218,1,0,0,0,157,155,1,0,0,0,158,162,3,8,4,0,159,161,
        3,50,25,0,160,159,1,0,0,0,161,164,1,0,0,0,162,160,1,0,0,0,162,163,
        1,0,0,0,163,218,1,0,0,0,164,162,1,0,0,0,165,169,3,56,28,0,166,168,
        3,50,25,0,167,166,1,0,0,0,168,171,1,0,0,0,169,167,1,0,0,0,169,170,
        1,0,0,0,170,218,1,0,0,0,171,169,1,0,0,0,172,218,3,64,32,0,173,218,
        3,68,34,0,174,178,3,88,44,0,175,177,3,50,25,0,176,175,1,0,0,0,177,
        180,1,0,0,0,178,176,1,0,0,0,178,179,1,0,0,0,179,218,1,0,0,0,180,
        178,1,0,0,0,181,185,3,18,9,0,182,184,3,50,25,0,183,182,1,0,0,0,184,
        187,1,0,0,0,185,183,1,0,0,0,185,186,1,0,0,0,186,218,1,0,0,0,187,
        185,1,0,0,0,188,218,3,90,45,0,189,218,3,96,48,0,190,218,3,100,50,
        0,191,218,3,60,30,0,192,218,3,106,53,0,193,218,3,108,54,0,194,198,
        3,114,57,0,195,197,3,50,25,0,196,195,1,0,0,0,197,200,1,0,0,0,198,
        196,1,0,0,0,198,199,1,0,0,0,199,218,1,0,0,0,200,198,1,0,0,0,201,
        218,3,116,58,0,202,218,3,120,60,0,203,207,3,124,62,0,204,206,3,50,
        25,0,205,204,1,0,0,0,206,209,1,0,0,0,207,205,1,0,0,0,207,208,1,0,
        0,0,208,218,1,0,0,0,209,207,1,0,0,0,210,214,3,126,63,0,211,213,3,
        50,25,0,212,211,1,0,0,0,213,216,1,0,0,0,214,212,1,0,0,0,214,215,
        1,0,0,0,215,218,1,0,0,0,216,214,1,0,0,0,217,151,1,0,0,0,217,158,
        1,0,0,0,217,165,1,0,0,0,217,172,1,0,0,0,217,173,1,0,0,0,217,174,
        1,0,0,0,217,181,1,0,0,0,217,188,1,0,0,0,217,189,1,0,0,0,217,190,
        1,0,0,0,217,191,1,0,0,0,217,192,1,0,0,0,217,193,1,0,0,0,217,194,
        1,0,0,0,217,201,1,0,0,0,217,202,1,0,0,0,217,203,1,0,0,0,217,210,
        1,0,0,0,218,3,1,0,0,0,219,220,5,3,0,0,220,223,3,42,21,0,221,222,
        5,4,0,0,222,224,3,14,7,0,223,221,1,0,0,0,223,224,1,0,0,0,224,5,1,
        0,0,0,225,226,5,5,0,0,226,227,3,48,24,0,227,228,5,6,0,0,228,231,
        3,10,5,0,229,230,5,4,0,0,230,232,3,14,7,0,231,229,1,0,0,0,231,232,
        1,0,0,0,232,7,1,0,0,0,233,234,5,7,0,0,234,235,3,48,24,0,235,236,
        5,6,0,0,236,239,3,12,6,0,237,238,5,4,0,0,238,240,3,14,7,0,239,237,
        1,0,0,0,239,240,1,0,0,0,240,9,1,0,0,0,241,242,5,245,0,0,242,11,1,
        0,0,0,243,244,5,245,0,0,244,13,1,0,0,0,245,246,5,245,0,0,246,15,
        1,0,0,0,247,248,5,245,0,0,248,17,1,0,0,0,249,250,5,8,0,0,250,251,
        3,48,24,0,251,252,5,6,0,0,252,253,3,20,10,0,253,19,1,0,0,0,254,255,
        6,10,-1,0,255,260,3,22,11,0,256,257,5,9,0,0,257,260,3,20,10,6,258,
        260,3,94,47,0,259,254,1,0,0,0,259,256,1,0,0,0,259,258,1,0,0,0,260,
        275,1,0,0,0,261,262,10,5,0,0,262,263,7,0,0,0,263,274,3,20,10,6,264,
        265,10,4,0,0,265,266,5,14,0,0,266,274,3,20,10,5,267,268,10,3,0,0,
        268,269,5,15,0,0,269,274,3,20,10,4,270,271,10,2,0,0,271,272,5,16,
        0,0,272,274,3,20,10,3,273,261,1,0,0,0,273,264,1,0,0,0,273,267,1,
        0,0,0,273,270,1,0,0,0,274,277,1,0,0,0,275,273,1,0,0,0,275,276,1,
        0,0,0,276,21,1,0,0,0,277,275,1,0,0,0,278,279,6,11,-1,0,279,280,3,
        24,12,0,280,286,1,0,0,0,281,282,10,1,0,0,282,283,5,17,0,0,283,285,
        3,36,18,0,284,281,1,0,0,0,285,288,1,0,0,0,286,284,1,0,0,0,286,287,
        1,0,0,0,287,23,1,0,0,0,288,286,1,0,0,0,289,297,3,38,19,0,290,297,
        3,40,20,0,291,297,3,26,13,0,292,293,5,18,0,0,293,294,3,20,10,0,294,
        295,5,19,0,0,295,297,1,0,0,0,296,289,1,0,0,0,296,290,1,0,0,0,296,
        291,1,0,0,0,296,292,1,0,0,0,297,25,1,0,0,0,298,299,5,20,0,0,299,
        300,7,1,0,0,300,301,3,20,10,0,301,302,5,22,0,0,302,303,3,20,10,0,
        303,304,7,2,0,0,304,27,1,0,0,0,305,307,5,246,0,0,306,308,3,30,15,
        0,307,306,1,0,0,0,307,308,1,0,0,0,308,29,1,0,0,0,309,313,3,32,16,
        0,310,313,3,34,17,0,311,313,5,245,0,0,312,309,1,0,0,0,312,310,1,
        0,0,0,312,311,1,0,0,0,313,31,1,0,0,0,314,315,7,3,0,0,315,33,1,0,
        0,0,316,317,7,4,0,0,317,35,1,0,0,0,318,322,3,46,23,0,319,322,5,40,
        0,0,320,322,5,41,0,0,321,318,1,0,0,0,321,319,1,0,0,0,321,320,1,0,
        0,0,322,37,1,0,0,0,323,324,3,46,23,0,324,39,1,0,0,0,325,328,7,5,
        0,0,326,328,3,28,14,0,327,325,1,0,0,0,327,326,1,0,0,0,328,41,1,0,
        0,0,329,330,3,44,22,0,330,331,5,17,0,0,331,333,1,0,0,0,332,329,1,
        0,0,0,333,336,1,0,0,0,334,332,1,0,0,0,334,335,1,0,0,0,335,337,1,
        0,0,0,336,334,1,0,0,0,337,338,3,48,24,0,338,43,1,0,0,0,339,340,3,
        48,24,0,340,45,1,0,0,0,341,342,3,48,24,0,342,47,1,0,0,0,343,344,
        7,6,0,0,344,49,1,0,0,0,345,348,3,52,26,0,346,348,3,54,27,0,347,345,
        1,0,0,0,347,346,1,0,0,0,348,51,1,0,0,0,349,350,5,44,0,0,350,355,
        3,48,24,0,351,352,5,22,0,0,352,354,3,48,24,0,353,351,1,0,0,0,354,
        357,1,0,0,0,355,353,1,0,0,0,355,356,1,0,0,0,356,53,1,0,0,0,357,355,
        1,0,0,0,358,359,5,45,0,0,359,360,5,245,0,0,360,55,1,0,0,0,361,362,
        5,46,0,0,362,363,3,48,24,0,363,364,5,47,0,0,364,369,3,48,24,0,365,
        366,5,22,0,0,366,368,3,48,24,0,367,365,1,0,0,0,368,371,1,0,0,0,369,
        367,1,0,0,0,369,370,1,0,0,0,370,372,1,0,0,0,371,369,1,0,0,0,372,
        386,5,48,0,0,373,387,5,49,0,0,374,383,5,50,0,0,375,380,3,58,29,0,
        376,377,5,22,0,0,377,379,3,58,29,0,378,376,1,0,0,0,379,382,1,0,0,
        0,380,378,1,0,0,0,380,381,1,0,0,0,381,384,1,0,0,0,382,380,1,0,0,
        0,383,375,1,0,0,0,383,384,1,0,0,0,384,385,1,0,0,0,385,387,5,51,0,
        0,386,373,1,0,0,0,386,374,1,0,0,0,387,57,1,0,0,0,388,389,3,16,8,
        0,389,390,5,52,0,0,390,391,3,48,24,0,391,59,1,0,0,0,392,393,5,47,
        0,0,393,394,5,245,0,0,394,395,5,53,0,0,395,396,5,246,0,0,396,397,
        5,54,0,0,397,401,5,246,0,0,398,400,3,62,31,0,399,398,1,0,0,0,400,
        403,1,0,0,0,401,399,1,0,0,0,401,402,1,0,0,0,402,61,1,0,0,0,403,401,
        1,0,0,0,404,405,5,9,0,0,405,406,5,55,0,0,406,407,5,56,0,0,407,408,
        5,53,0,0,408,409,5,246,0,0,409,410,5,54,0,0,410,411,5,246,0,0,411,
        412,5,245,0,0,412,63,1,0,0,0,413,414,5,57,0,0,414,415,3,48,24,0,
        415,420,3,66,33,0,416,419,3,66,33,0,417,419,3,50,25,0,418,416,1,
        0,0,0,418,417,1,0,0,0,419,422,1,0,0,0,420,418,1,0,0,0,420,421,1,
        0,0,0,421,65,1,0,0,0,422,420,1,0,0,0,423,424,5,58,0,0,424,436,5,
        245,0,0,425,426,5,59,0,0,426,436,5,245,0,0,427,428,5,53,0,0,428,
        429,5,246,0,0,429,430,5,54,0,0,430,436,5,246,0,0,431,432,5,60,0,
        0,432,433,5,61,0,0,433,434,5,246,0,0,434,436,5,245,0,0,435,423,1,
        0,0,0,435,425,1,0,0,0,435,427,1,0,0,0,435,431,1,0,0,0,436,67,1,0,
        0,0,437,438,5,62,0,0,438,441,3,48,24,0,439,440,5,6,0,0,440,442,3,
        94,47,0,441,439,1,0,0,0,441,442,1,0,0,0,442,447,1,0,0,0,443,446,
        3,70,35,0,444,446,3,50,25,0,445,443,1,0,0,0,445,444,1,0,0,0,446,
        449,1,0,0,0,447,445,1,0,0,0,447,448,1,0,0,0,448,69,1,0,0,0,449,447,
        1,0,0,0,450,458,3,72,36,0,451,452,5,63,0,0,452,453,5,64,0,0,453,
        458,3,82,41,0,454,455,5,65,0,0,455,456,5,64,0,0,456,458,3,82,41,
        0,457,450,1,0,0,0,457,451,1,0,0,0,457,454,1,0,0,0,458,71,1,0,0,0,
        459,460,5,66,0,0,460,461,5,245,0,0,461,462,5,4,0,0,462,541,3,14,
        7,0,463,464,5,67,0,0,464,465,5,245,0,0,465,466,5,4,0,0,466,541,3,
        14,7,0,467,468,5,68,0,0,468,473,5,245,0,0,469,470,5,22,0,0,470,472,
        5,245,0,0,471,469,1,0,0,0,472,475,1,0,0,0,473,471,1,0,0,0,473,474,
        1,0,0,0,474,541,1,0,0,0,475,473,1,0,0,0,476,477,5,69,0,0,477,478,
        5,14,0,0,478,541,3,48,24,0,479,480,5,70,0,0,480,481,5,245,0,0,481,
        482,5,4,0,0,482,541,3,14,7,0,483,484,5,71,0,0,484,489,3,80,40,0,
        485,486,5,22,0,0,486,488,3,80,40,0,487,485,1,0,0,0,488,491,1,0,0,
        0,489,487,1,0,0,0,489,490,1,0,0,0,490,541,1,0,0,0,491,489,1,0,0,
        0,492,493,5,72,0,0,493,494,5,73,0,0,494,541,3,28,14,0,495,496,5,
        74,0,0,496,497,5,52,0,0,497,498,3,28,14,0,498,499,5,75,0,0,499,501,
        3,48,24,0,500,502,3,74,37,0,501,500,1,0,0,0,501,502,1,0,0,0,502,
        541,1,0,0,0,503,504,5,9,0,0,504,505,5,73,0,0,505,506,3,28,14,0,506,
        507,5,75,0,0,507,509,3,48,24,0,508,510,3,74,37,0,509,508,1,0,0,0,
        509,510,1,0,0,0,510,541,1,0,0,0,511,512,5,76,0,0,512,523,7,7,0,0,
        513,514,5,80,0,0,514,515,5,64,0,0,515,520,3,76,38,0,516,517,5,22,
        0,0,517,519,3,76,38,0,518,516,1,0,0,0,519,522,1,0,0,0,520,518,1,
        0,0,0,520,521,1,0,0,0,521,524,1,0,0,0,522,520,1,0,0,0,523,513,1,
        0,0,0,523,524,1,0,0,0,524,541,1,0,0,0,525,526,5,81,0,0,526,527,5,
        82,0,0,527,528,5,245,0,0,528,529,5,83,0,0,529,534,5,245,0,0,530,
        531,5,22,0,0,531,533,5,245,0,0,532,530,1,0,0,0,533,536,1,0,0,0,534,
        532,1,0,0,0,534,535,1,0,0,0,535,538,1,0,0,0,536,534,1,0,0,0,537,
        539,3,84,42,0,538,537,1,0,0,0,538,539,1,0,0,0,539,541,1,0,0,0,540,
        459,1,0,0,0,540,463,1,0,0,0,540,467,1,0,0,0,540,476,1,0,0,0,540,
        479,1,0,0,0,540,483,1,0,0,0,540,492,1,0,0,0,540,495,1,0,0,0,540,
        503,1,0,0,0,540,511,1,0,0,0,540,525,1,0,0,0,541,73,1,0,0,0,542,543,
        5,74,0,0,543,544,5,64,0,0,544,545,5,84,0,0,545,75,1,0,0,0,546,547,
        3,78,39,0,547,548,5,85,0,0,548,549,3,78,39,0,549,77,1,0,0,0,550,
        551,7,8,0,0,551,79,1,0,0,0,552,553,5,87,0,0,553,569,7,9,0,0,554,
        555,5,91,0,0,555,569,7,10,0,0,556,566,5,92,0,0,557,567,5,49,0,0,
        558,563,5,245,0,0,559,560,5,22,0,0,560,562,5,245,0,0,561,559,1,0,
        0,0,562,565,1,0,0,0,563,561,1,0,0,0,563,564,1,0,0,0,564,567,1,0,
        0,0,565,563,1,0,0,0,566,557,1,0,0,0,566,558,1,0,0,0,567,569,1,0,
        0,0,568,552,1,0,0,0,568,554,1,0,0,0,568,556,1,0,0,0,569,81,1,0,0,
        0,570,571,3,48,24,0,571,572,5,93,0,0,572,573,5,245,0,0,573,576,1,
        0,0,0,574,576,3,94,47,0,575,570,1,0,0,0,575,574,1,0,0,0,576,83,1,
        0,0,0,577,578,5,94,0,0,578,583,3,86,43,0,579,580,5,22,0,0,580,582,
        3,86,43,0,581,579,1,0,0,0,582,585,1,0,0,0,583,581,1,0,0,0,583,584,
        1,0,0,0,584,85,1,0,0,0,585,583,1,0,0,0,586,587,7,11,0,0,587,87,1,
        0,0,0,588,589,5,98,0,0,589,590,3,48,24,0,590,591,5,6,0,0,591,592,
        3,20,10,0,592,89,1,0,0,0,593,594,5,99,0,0,594,595,3,48,24,0,595,
        596,5,6,0,0,596,600,3,92,46,0,597,598,5,100,0,0,598,601,5,245,0,
        0,599,601,3,50,25,0,600,597,1,0,0,0,600,599,1,0,0,0,601,602,1,0,
        0,0,602,600,1,0,0,0,602,603,1,0,0,0,603,91,1,0,0,0,604,605,7,12,
        0,0,605,93,1,0,0,0,606,607,5,99,0,0,607,608,3,48,24,0,608,95,1,0,
        0,0,609,610,5,106,0,0,610,611,3,48,24,0,611,612,5,6,0,0,612,615,
        3,20,10,0,613,616,3,98,49,0,614,616,3,50,25,0,615,613,1,0,0,0,615,
        614,1,0,0,0,616,617,1,0,0,0,617,615,1,0,0,0,617,618,1,0,0,0,618,
        97,1,0,0,0,619,620,5,107,0,0,620,626,5,245,0,0,621,622,5,108,0,0,
        622,626,5,245,0,0,623,624,5,109,0,0,624,626,3,94,47,0,625,619,1,
        0,0,0,625,621,1,0,0,0,625,623,1,0,0,0,626,99,1,0,0,0,627,628,5,110,
        0,0,628,631,3,48,24,0,629,632,3,102,51,0,630,632,3,50,25,0,631,629,
        1,0,0,0,631,630,1,0,0,0,632,633,1,0,0,0,633,631,1,0,0,0,633,634,
        1,0,0,0,634,101,1,0,0,0,635,636,5,111,0,0,636,637,5,112,0,0,637,
        677,5,245,0,0,638,639,5,113,0,0,639,677,7,13,0,0,640,641,5,116,0,
        0,641,677,7,14,0,0,642,643,5,117,0,0,643,644,5,64,0,0,644,677,3,
        20,10,0,645,646,5,117,0,0,646,647,5,118,0,0,647,677,5,119,0,0,648,
        649,5,120,0,0,649,677,3,104,52,0,650,651,5,121,0,0,651,652,5,64,
        0,0,652,677,3,104,52,0,653,654,5,122,0,0,654,659,3,48,24,0,655,656,
        5,22,0,0,656,658,3,48,24,0,657,655,1,0,0,0,658,661,1,0,0,0,659,657,
        1,0,0,0,659,660,1,0,0,0,660,677,1,0,0,0,661,659,1,0,0,0,662,668,
        5,123,0,0,663,664,5,245,0,0,664,665,5,4,0,0,665,669,3,14,7,0,666,
        669,3,94,47,0,667,669,5,49,0,0,668,663,1,0,0,0,668,666,1,0,0,0,668,
        667,1,0,0,0,669,677,1,0,0,0,670,671,5,124,0,0,671,674,5,82,0,0,672,
        673,5,125,0,0,673,675,5,126,0,0,674,672,1,0,0,0,674,675,1,0,0,0,
        675,677,1,0,0,0,676,635,1,0,0,0,676,638,1,0,0,0,676,640,1,0,0,0,
        676,642,1,0,0,0,676,645,1,0,0,0,676,648,1,0,0,0,676,650,1,0,0,0,
        676,653,1,0,0,0,676,662,1,0,0,0,676,670,1,0,0,0,677,103,1,0,0,0,
        678,691,5,49,0,0,679,680,5,99,0,0,680,681,5,127,0,0,681,691,3,48,
        24,0,682,687,3,20,10,0,683,684,5,22,0,0,684,686,3,20,10,0,685,683,
        1,0,0,0,686,689,1,0,0,0,687,685,1,0,0,0,687,688,1,0,0,0,688,691,
        1,0,0,0,689,687,1,0,0,0,690,678,1,0,0,0,690,679,1,0,0,0,690,682,
        1,0,0,0,691,105,1,0,0,0,692,693,5,128,0,0,693,694,3,48,24,0,694,
        695,5,64,0,0,695,699,3,20,10,0,696,698,3,50,25,0,697,696,1,0,0,0,
        698,701,1,0,0,0,699,697,1,0,0,0,699,700,1,0,0,0,700,702,1,0,0,0,
        701,699,1,0,0,0,702,706,5,50,0,0,703,705,3,110,55,0,704,703,1,0,
        0,0,705,708,1,0,0,0,706,704,1,0,0,0,706,707,1,0,0,0,707,709,1,0,
        0,0,708,706,1,0,0,0,709,710,5,51,0,0,710,107,1,0,0,0,711,712,5,129,
        0,0,712,716,3,48,24,0,713,715,3,50,25,0,714,713,1,0,0,0,715,718,
        1,0,0,0,716,714,1,0,0,0,716,717,1,0,0,0,717,719,1,0,0,0,718,716,
        1,0,0,0,719,724,5,50,0,0,720,723,3,106,53,0,721,723,3,108,54,0,722,
        720,1,0,0,0,722,721,1,0,0,0,723,726,1,0,0,0,724,722,1,0,0,0,724,
        725,1,0,0,0,725,727,1,0,0,0,726,724,1,0,0,0,727,728,5,51,0,0,728,
        109,1,0,0,0,729,730,5,130,0,0,730,731,3,48,24,0,731,732,5,64,0,0,
        732,736,3,20,10,0,733,735,3,50,25,0,734,733,1,0,0,0,735,738,1,0,
        0,0,736,734,1,0,0,0,736,737,1,0,0,0,737,739,1,0,0,0,738,736,1,0,
        0,0,739,743,5,50,0,0,740,742,3,110,55,0,741,740,1,0,0,0,742,745,
        1,0,0,0,743,741,1,0,0,0,743,744,1,0,0,0,744,746,1,0,0,0,745,743,
        1,0,0,0,746,747,5,51,0,0,747,796,1,0,0,0,748,749,5,131,0,0,749,750,
        3,48,24,0,750,751,5,132,0,0,751,755,5,133,0,0,752,754,3,50,25,0,
        753,752,1,0,0,0,754,757,1,0,0,0,755,753,1,0,0,0,755,756,1,0,0,0,
        756,758,1,0,0,0,757,755,1,0,0,0,758,762,5,50,0,0,759,761,3,112,56,
        0,760,759,1,0,0,0,761,764,1,0,0,0,762,760,1,0,0,0,762,763,1,0,0,
        0,763,765,1,0,0,0,764,762,1,0,0,0,765,766,5,51,0,0,766,796,1,0,0,
        0,767,768,5,129,0,0,768,772,3,48,24,0,769,771,3,50,25,0,770,769,
        1,0,0,0,771,774,1,0,0,0,772,770,1,0,0,0,772,773,1,0,0,0,773,775,
        1,0,0,0,774,772,1,0,0,0,775,779,5,50,0,0,776,778,3,110,55,0,777,
        776,1,0,0,0,778,781,1,0,0,0,779,777,1,0,0,0,779,780,1,0,0,0,780,
        782,1,0,0,0,781,779,1,0,0,0,782,783,5,51,0,0,783,796,1,0,0,0,784,
        785,5,134,0,0,785,786,5,64,0,0,786,790,3,20,10,0,787,789,3,50,25,
        0,788,787,1,0,0,0,789,792,1,0,0,0,790,788,1,0,0,0,790,791,1,0,0,
        0,791,796,1,0,0,0,792,790,1,0,0,0,793,794,5,135,0,0,794,796,3,48,
        24,0,795,729,1,0,0,0,795,748,1,0,0,0,795,767,1,0,0,0,795,784,1,0,
        0,0,795,793,1,0,0,0,796,111,1,0,0,0,797,798,5,136,0,0,798,799,3,
        48,24,0,799,800,5,64,0,0,800,804,3,20,10,0,801,803,3,50,25,0,802,
        801,1,0,0,0,803,806,1,0,0,0,804,802,1,0,0,0,804,805,1,0,0,0,805,
        807,1,0,0,0,806,804,1,0,0,0,807,811,5,50,0,0,808,810,3,110,55,0,
        809,808,1,0,0,0,810,813,1,0,0,0,811,809,1,0,0,0,811,812,1,0,0,0,
        812,814,1,0,0,0,813,811,1,0,0,0,814,815,5,51,0,0,815,113,1,0,0,0,
        816,817,5,137,0,0,817,818,3,48,24,0,818,819,5,6,0,0,819,820,3,48,
        24,0,820,821,7,15,0,0,821,822,3,48,24,0,822,115,1,0,0,0,823,824,
        5,139,0,0,824,830,3,48,24,0,825,826,5,6,0,0,826,827,3,48,24,0,827,
        828,5,140,0,0,828,829,3,48,24,0,829,831,1,0,0,0,830,825,1,0,0,0,
        830,831,1,0,0,0,831,836,1,0,0,0,832,835,3,118,59,0,833,835,3,50,
        25,0,834,832,1,0,0,0,834,833,1,0,0,0,835,838,1,0,0,0,836,834,1,0,
        0,0,836,837,1,0,0,0,837,117,1,0,0,0,838,836,1,0,0,0,839,865,3,72,
        36,0,840,841,5,141,0,0,841,842,3,30,15,0,842,843,5,130,0,0,843,844,
        3,28,14,0,844,865,1,0,0,0,845,846,5,40,0,0,846,865,3,48,24,0,847,
        848,5,142,0,0,848,851,5,143,0,0,849,850,5,144,0,0,850,852,3,48,24,
        0,851,849,1,0,0,0,851,852,1,0,0,0,852,865,1,0,0,0,853,854,5,145,
        0,0,854,855,3,28,14,0,855,856,5,146,0,0,856,859,3,48,24,0,857,858,
        5,144,0,0,858,860,3,48,24,0,859,857,1,0,0,0,859,860,1,0,0,0,860,
        865,1,0,0,0,861,862,7,16,0,0,862,863,5,64,0,0,863,865,3,82,41,0,
        864,839,1,0,0,0,864,840,1,0,0,0,864,845,1,0,0,0,864,847,1,0,0,0,
        864,853,1,0,0,0,864,861,1,0,0,0,865,119,1,0,0,0,866,867,5,147,0,
        0,867,872,3,48,24,0,868,871,3,122,61,0,869,871,3,50,25,0,870,868,
        1,0,0,0,870,869,1,0,0,0,871,874,1,0,0,0,872,870,1,0,0,0,872,873,
        1,0,0,0,873,121,1,0,0,0,874,872,1,0,0,0,875,885,3,72,36,0,876,877,
        5,148,0,0,877,878,5,118,0,0,878,885,3,48,24,0,879,880,5,41,0,0,880,
        885,7,17,0,0,881,882,7,16,0,0,882,883,5,64,0,0,883,885,3,82,41,0,
        884,875,1,0,0,0,884,876,1,0,0,0,884,879,1,0,0,0,884,881,1,0,0,0,
        885,123,1,0,0,0,886,887,5,149,0,0,887,888,3,48,24,0,888,889,5,6,
        0,0,889,890,3,48,24,0,890,891,5,43,0,0,891,892,5,64,0,0,892,897,
        3,86,43,0,893,894,5,22,0,0,894,896,3,86,43,0,895,893,1,0,0,0,896,
        899,1,0,0,0,897,895,1,0,0,0,897,898,1,0,0,0,898,125,1,0,0,0,899,
        897,1,0,0,0,900,901,5,80,0,0,901,902,5,132,0,0,902,903,3,48,24,0,
        903,904,5,6,0,0,904,909,3,48,24,0,905,906,5,22,0,0,906,908,3,48,
        24,0,907,905,1,0,0,0,908,911,1,0,0,0,909,907,1,0,0,0,909,910,1,0,
        0,0,910,127,1,0,0,0,911,909,1,0,0,0,912,913,7,18,0,0,913,129,1,0,
        0,0,914,915,7,19,0,0,915,131,1,0,0,0,916,917,7,20,0,0,917,133,1,
        0,0,0,92,138,141,146,155,162,169,178,185,198,207,214,217,223,231,
        239,259,273,275,286,296,307,312,321,327,334,347,355,369,380,383,
        386,401,418,420,435,441,445,447,457,473,489,501,509,520,523,534,
        538,540,563,566,568,575,583,600,602,615,617,625,631,633,659,668,
        674,676,687,690,699,706,716,722,724,736,743,755,762,772,779,790,
        795,804,811,830,834,836,851,859,864,870,872,884,897,909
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
    public override get ruleIndex(): number {
        return PplParser.RULE_program;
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
