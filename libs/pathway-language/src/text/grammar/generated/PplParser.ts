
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
    public static readonly IDENTIFIER = 220;
    public static readonly DELIMITEDIDENTIFIER = 221;
    public static readonly QUOTEDIDENTIFIER = 222;
    public static readonly STRING = 223;
    public static readonly NUMBER = 224;
    public static readonly DATE = 225;
    public static readonly DATETIME = 226;
    public static readonly TIME = 227;
    public static readonly WS = 228;
    public static readonly COMMENT = 229;
    public static readonly LINE_COMMENT = 230;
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
    public static readonly RULE_reservedWord = 53;
    public static readonly RULE_keywordIdentifier = 54;
    public static readonly RULE_rejectedSymbol = 55;

    public static readonly literalNames = [
        null, "'ppl'", "'nonclinical'", "'library'", "'version'", "'codesystem'", 
        "':'", "'valueset'", "'define'", "'not'", "'<='", "'<'", "'>'", 
        "'>='", "'in'", "'and'", "'or'", "'.'", "'('", "')'", "'Interval'", 
        "'['", "','", "']'", "'year'", "'month'", "'week'", "'day'", "'hour'", 
        "'minute'", "'second'", "'millisecond'", "'years'", "'months'", 
        "'weeks'", "'days'", "'hours'", "'minutes'", "'seconds'", "'milliseconds'", 
        "'true'", "'false'", "'cites'", "'rationale'", "'expansion'", "'covers'", 
        "'codes'", "'none'", "'{'", "'}'", "'from'", "'lines'", "'to'", 
        "'a'", "'rule'", "'citation'", "'file'", "'sha256'", "'quote'", 
        "'line'", "'evidence'", "'established'", "'when'", "'refuted'", 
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
        "'list'", "'aggregate'", "'all'", "'as'", "'before'", "'between'", 
        "'case'", "'cast'", "'Code'", "'collapse'", "'Concept'", "'convert'", 
        "'difference'", "'distinct'", "'duration'", "'during'", "'else'", 
        "'exists'", "'expand'", "'flatten'", "'if'", "'included in'", "'is'", 
        "'let'", "'List'", "'maximum'", "'minimum'", "'null'", "'occurs'", 
        "'of'", "'on or'", "'or on'", "'per'", "'point'", "'properly'", 
        "'return'", "'singleton'", "'sort'", "'such that'", "'then'", "'Tuple'", 
        "'without'", "'asc'", "'ascending'", "'called'", "'code'", "'codesystems'", 
        "'contains'", "'context'", "'date'", "'default'", "'desc'", "'descending'", 
        "'display'", "'div'", "'end'", "'ends'", "'except'", "'fluent'", 
        "'function'", "'implies'", "'include'", "'includes'", "'intersect'", 
        "'meets'", "'mod'", "'or after'", "'or before'", "'or less'", "'or more'", 
        "'overlaps'", "'parameter'", "'predecessor'", "'private'", "'public'", 
        "'start'", "'starting'", "'starts'", "'successor'", "'time'", "'timezone'", 
        "'timezoneoffset'", "'union'", "'using'", "'where'", "'width'", 
        "'xor'", "'!='", "'~'", "'!~'", "'+'", "'-'", "'*'", "'/'", "'^'"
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
            this.state = 112;
            this.match(PplParser.T__0);
            this.state = 113;
            this.match(PplParser.NUMBER);
            this.state = 114;
            this.libraryDefinition();
            this.state = 116;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 2) {
                {
                this.state = 115;
                this.match(PplParser.T__1);
                }
            }

            this.state = 119;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 43) {
                {
                this.state = 118;
                this.rationaleClause();
                }
            }

            this.state = 124;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 416) !== 0) || ((((_la - 44)) & ~0x1F) === 0 && ((1 << (_la - 44)) & 67587) !== 0) || ((((_la - 96)) & ~0x1F) === 0 && ((1 << (_la - 96)) & 4355) !== 0)) {
                {
                {
                this.state = 121;
                this.statement();
                }
                }
                this.state = 126;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 127;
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
            this.state = 176;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__4:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 129;
                this.codesystemDefinition();
                this.state = 133;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 42 || _la === 43) {
                    {
                    {
                    this.state = 130;
                    this.annotation();
                    }
                    }
                    this.state = 135;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__6:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 136;
                this.valuesetDefinition();
                this.state = 140;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 42 || _la === 43) {
                    {
                    {
                    this.state = 137;
                    this.annotation();
                    }
                    }
                    this.state = 142;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__43:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 143;
                this.expansionDeclaration();
                this.state = 147;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 42 || _la === 43) {
                    {
                    {
                    this.state = 144;
                    this.annotation();
                    }
                    }
                    this.state = 149;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__54:
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 150;
                this.citationDeclaration();
                this.state = 154;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 42 || _la === 43) {
                    {
                    {
                    this.state = 151;
                    this.annotation();
                    }
                    }
                    this.state = 156;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__59:
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 157;
                this.evidenceDeclaration();
                }
                break;
            case PplParser.T__95:
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 158;
                this.applicabilityDeclaration();
                this.state = 162;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 42 || _la === 43) {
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
            case PplParser.T__7:
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 165;
                this.expressionDefinition();
                this.state = 169;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 42 || _la === 43) {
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
            case PplParser.T__96:
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 172;
                this.undecidedDeclaration();
                }
                break;
            case PplParser.T__103:
                this.enterOuterAlt(localContext, 9);
                {
                this.state = 173;
                this.findingDeclaration();
                }
                break;
            case PplParser.T__107:
                this.enterOuterAlt(localContext, 10);
                {
                this.state = 174;
                this.recommendationDeclaration();
                }
                break;
            case PplParser.T__44:
                this.enterOuterAlt(localContext, 11);
                {
                this.state = 175;
                this.coversDeclaration();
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
            this.state = 178;
            this.match(PplParser.T__2);
            this.state = 179;
            this.qualifiedIdentifier();
            this.state = 182;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 4) {
                {
                this.state = 180;
                this.match(PplParser.T__3);
                this.state = 181;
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
            this.state = 184;
            this.match(PplParser.T__4);
            this.state = 185;
            this.identifier();
            this.state = 186;
            this.match(PplParser.T__5);
            this.state = 187;
            this.codesystemId();
            this.state = 190;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 4) {
                {
                this.state = 188;
                this.match(PplParser.T__3);
                this.state = 189;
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
            this.state = 192;
            this.match(PplParser.T__6);
            this.state = 193;
            this.identifier();
            this.state = 194;
            this.match(PplParser.T__5);
            this.state = 195;
            this.valuesetId();
            this.state = 198;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 4) {
                {
                this.state = 196;
                this.match(PplParser.T__3);
                this.state = 197;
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
            this.state = 200;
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
            this.state = 202;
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
            this.state = 204;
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
            this.state = 206;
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
            this.state = 208;
            this.match(PplParser.T__7);
            this.state = 209;
            this.identifier();
            this.state = 210;
            this.match(PplParser.T__5);
            this.state = 211;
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
            this.state = 218;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__17:
            case PplParser.T__19:
            case PplParser.T__39:
            case PplParser.T__40:
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
            case PplParser.NUMBER:
                {
                localContext = new TermExpressionContext(localContext);
                this.context = localContext;
                previousContext = localContext;

                this.state = 214;
                this.expressionTerm(0);
                }
                break;
            case PplParser.T__8:
                {
                localContext = new NotExpressionContext(localContext);
                this.context = localContext;
                previousContext = localContext;
                this.state = 215;
                this.match(PplParser.T__8);
                this.state = 216;
                this.expression(6);
                }
                break;
            case PplParser.T__96:
                {
                localContext = new UndecidedExpressionContext(localContext);
                this.context = localContext;
                previousContext = localContext;
                this.state = 217;
                this.undecidedReference();
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
            this.context!.stop = this.tokenStream.LT(-1);
            this.state = 234;
            this.errorHandler.sync(this);
            alternative = this.interpreter.adaptivePredict(this.tokenStream, 15, this.context);
            while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                if (alternative === 1) {
                    if (this.parseListeners != null) {
                        this.triggerExitRuleEvent();
                    }
                    previousContext = localContext;
                    {
                    this.state = 232;
                    this.errorHandler.sync(this);
                    switch (this.interpreter.adaptivePredict(this.tokenStream, 14, this.context) ) {
                    case 1:
                        {
                        localContext = new InequalityExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 220;
                        if (!(this.precpred(this.context, 5))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 5)");
                        }
                        this.state = 221;
                        _la = this.tokenStream.LA(1);
                        if(!((((_la) & ~0x1F) === 0 && ((1 << _la) & 15360) !== 0))) {
                        this.errorHandler.recoverInline(this);
                        }
                        else {
                            this.errorHandler.reportMatch(this);
                            this.consume();
                        }
                        this.state = 222;
                        this.expression(6);
                        }
                        break;
                    case 2:
                        {
                        localContext = new MembershipExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 223;
                        if (!(this.precpred(this.context, 4))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 4)");
                        }
                        this.state = 224;
                        this.match(PplParser.T__13);
                        this.state = 225;
                        this.expression(5);
                        }
                        break;
                    case 3:
                        {
                        localContext = new AndExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 226;
                        if (!(this.precpred(this.context, 3))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 3)");
                        }
                        this.state = 227;
                        this.match(PplParser.T__14);
                        this.state = 228;
                        this.expression(4);
                        }
                        break;
                    case 4:
                        {
                        localContext = new OrExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 229;
                        if (!(this.precpred(this.context, 2))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 2)");
                        }
                        this.state = 230;
                        this.match(PplParser.T__15);
                        this.state = 231;
                        this.expression(3);
                        }
                        break;
                    }
                    }
                }
                this.state = 236;
                this.errorHandler.sync(this);
                alternative = this.interpreter.adaptivePredict(this.tokenStream, 15, this.context);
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

            this.state = 238;
            this.term();
            }
            this.context!.stop = this.tokenStream.LT(-1);
            this.state = 245;
            this.errorHandler.sync(this);
            alternative = this.interpreter.adaptivePredict(this.tokenStream, 16, this.context);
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
                    this.state = 240;
                    if (!(this.precpred(this.context, 1))) {
                        throw this.createFailedPredicateException("this.precpred(this.context, 1)");
                    }
                    this.state = 241;
                    this.match(PplParser.T__16);
                    this.state = 242;
                    this.qualifiedInvocation();
                    }
                    }
                }
                this.state = 247;
                this.errorHandler.sync(this);
                alternative = this.interpreter.adaptivePredict(this.tokenStream, 16, this.context);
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
            this.state = 255;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
                localContext = new InvocationTermContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 248;
                this.invocation();
                }
                break;
            case PplParser.T__39:
            case PplParser.T__40:
            case PplParser.NUMBER:
                localContext = new LiteralTermContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 249;
                this.literal();
                }
                break;
            case PplParser.T__19:
                localContext = new IntervalSelectorTermContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 250;
                this.intervalSelector();
                }
                break;
            case PplParser.T__17:
                localContext = new ParenthesizedTermContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 251;
                this.match(PplParser.T__17);
                this.state = 252;
                this.expression(0);
                this.state = 253;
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
            this.state = 257;
            this.match(PplParser.T__19);
            this.state = 258;
            _la = this.tokenStream.LA(1);
            if(!(_la === 18 || _la === 21)) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            this.state = 259;
            this.expression(0);
            this.state = 260;
            this.match(PplParser.T__21);
            this.state = 261;
            this.expression(0);
            this.state = 262;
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
            this.state = 264;
            this.match(PplParser.NUMBER);
            this.state = 266;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 18, this.context) ) {
            case 1:
                {
                this.state = 265;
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
            this.state = 271;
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
                this.state = 268;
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
                this.state = 269;
                this.pluralDateTimePrecision();
                }
                break;
            case PplParser.STRING:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 270;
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
            this.state = 273;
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
            this.state = 275;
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
            this.state = 277;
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
    public invocation(): InvocationContext {
        let localContext = new InvocationContext(this.context, this.state);
        this.enterRule(localContext, 38, PplParser.RULE_invocation);
        try {
            localContext = new MemberInvocationContext(localContext);
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 279;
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
            this.state = 283;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__39:
            case PplParser.T__40:
                localContext = new BooleanLiteralContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 281;
                _la = this.tokenStream.LA(1);
                if(!(_la === 40 || _la === 41)) {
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
                this.state = 282;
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
            this.state = 290;
            this.errorHandler.sync(this);
            alternative = this.interpreter.adaptivePredict(this.tokenStream, 21, this.context);
            while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                if (alternative === 1) {
                    {
                    {
                    this.state = 285;
                    this.qualifier();
                    this.state = 286;
                    this.match(PplParser.T__16);
                    }
                    }
                }
                this.state = 292;
                this.errorHandler.sync(this);
                alternative = this.interpreter.adaptivePredict(this.tokenStream, 21, this.context);
            }
            this.state = 293;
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
            this.state = 295;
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
            this.state = 297;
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
            this.state = 299;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 220)) & ~0x1F) === 0 && ((1 << (_la - 220)) & 7) !== 0))) {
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
            this.state = 303;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__41:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 301;
                this.citesClause();
                }
                break;
            case PplParser.T__42:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 302;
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
            this.state = 305;
            this.match(PplParser.T__41);
            this.state = 306;
            this.identifier();
            this.state = 311;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 22) {
                {
                {
                this.state = 307;
                this.match(PplParser.T__21);
                this.state = 308;
                this.identifier();
                }
                }
                this.state = 313;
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
            this.state = 314;
            this.match(PplParser.T__42);
            this.state = 315;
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
            this.state = 317;
            this.match(PplParser.T__43);
            this.state = 318;
            this.identifier();
            this.state = 319;
            this.match(PplParser.T__44);
            this.state = 320;
            this.identifier();
            this.state = 325;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 22) {
                {
                {
                this.state = 321;
                this.match(PplParser.T__21);
                this.state = 322;
                this.identifier();
                }
                }
                this.state = 327;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 328;
            this.match(PplParser.T__45);
            this.state = 342;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__46:
                {
                this.state = 329;
                this.match(PplParser.T__46);
                }
                break;
            case PplParser.T__47:
                {
                this.state = 330;
                this.match(PplParser.T__47);
                this.state = 339;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 223) {
                    {
                    this.state = 331;
                    this.expansionCode();
                    this.state = 336;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                    while (_la === 22) {
                        {
                        {
                        this.state = 332;
                        this.match(PplParser.T__21);
                        this.state = 333;
                        this.expansionCode();
                        }
                        }
                        this.state = 338;
                        this.errorHandler.sync(this);
                        _la = this.tokenStream.LA(1);
                    }
                    }
                }

                this.state = 341;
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
    public expansionCode(): ExpansionCodeContext {
        let localContext = new ExpansionCodeContext(this.context, this.state);
        this.enterRule(localContext, 58, PplParser.RULE_expansionCode);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 344;
            this.codeId();
            this.state = 345;
            this.match(PplParser.T__49);
            this.state = 346;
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
            this.state = 348;
            this.match(PplParser.T__44);
            this.state = 349;
            this.match(PplParser.STRING);
            this.state = 350;
            this.match(PplParser.T__50);
            this.state = 351;
            this.match(PplParser.NUMBER);
            this.state = 352;
            this.match(PplParser.T__51);
            this.state = 353;
            this.match(PplParser.NUMBER);
            this.state = 357;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 9) {
                {
                {
                this.state = 354;
                this.notARule();
                }
                }
                this.state = 359;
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
            this.state = 360;
            this.match(PplParser.T__8);
            this.state = 361;
            this.match(PplParser.T__52);
            this.state = 362;
            this.match(PplParser.T__53);
            this.state = 363;
            this.match(PplParser.T__50);
            this.state = 364;
            this.match(PplParser.NUMBER);
            this.state = 365;
            this.match(PplParser.T__51);
            this.state = 366;
            this.match(PplParser.NUMBER);
            this.state = 367;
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
            this.state = 369;
            this.match(PplParser.T__54);
            this.state = 370;
            this.identifier();
            this.state = 372;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                {
                this.state = 371;
                this.citationClause();
                }
                }
                this.state = 374;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            } while (((((_la - 51)) & ~0x1F) === 0 && ((1 << (_la - 51)) & 225) !== 0));
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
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
            this.state = 388;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__55:
                localContext = new CitationFileContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 376;
                this.match(PplParser.T__55);
                this.state = 377;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__56:
                localContext = new CitationSha256Context(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 378;
                this.match(PplParser.T__56);
                this.state = 379;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__50:
                localContext = new CitationLinesContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 380;
                this.match(PplParser.T__50);
                this.state = 381;
                this.match(PplParser.NUMBER);
                this.state = 382;
                this.match(PplParser.T__51);
                this.state = 383;
                this.match(PplParser.NUMBER);
                }
                break;
            case PplParser.T__57:
                localContext = new CitationQuoteContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 384;
                this.match(PplParser.T__57);
                this.state = 385;
                this.match(PplParser.T__58);
                this.state = 386;
                this.match(PplParser.NUMBER);
                this.state = 387;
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
            this.state = 390;
            this.match(PplParser.T__59);
            this.state = 391;
            this.identifier();
            this.state = 394;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 6) {
                {
                this.state = 392;
                this.match(PplParser.T__5);
                this.state = 393;
                this.undecidedReference();
                }
            }

            this.state = 400;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 9 || ((((_la - 42)) & ~0x1F) === 0 && ((1 << (_la - 42)) & 1609039875) !== 0) || _la === 74 || _la === 79) {
                {
                this.state = 398;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__8:
                case PplParser.T__60:
                case PplParser.T__62:
                case PplParser.T__63:
                case PplParser.T__64:
                case PplParser.T__65:
                case PplParser.T__66:
                case PplParser.T__67:
                case PplParser.T__68:
                case PplParser.T__69:
                case PplParser.T__71:
                case PplParser.T__73:
                case PplParser.T__78:
                    {
                    this.state = 396;
                    this.evidenceClause();
                    }
                    break;
                case PplParser.T__41:
                case PplParser.T__42:
                    {
                    this.state = 397;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 402;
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
            this.state = 410;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__8:
            case PplParser.T__63:
            case PplParser.T__64:
            case PplParser.T__65:
            case PplParser.T__66:
            case PplParser.T__67:
            case PplParser.T__68:
            case PplParser.T__69:
            case PplParser.T__71:
            case PplParser.T__73:
            case PplParser.T__78:
                localContext = new EvidenceSelectionContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 403;
                this.selectionClause();
                }
                break;
            case PplParser.T__60:
                localContext = new EvidenceEstablishedContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 404;
                this.match(PplParser.T__60);
                this.state = 405;
                this.match(PplParser.T__61);
                this.state = 406;
                this.criterion();
                }
                break;
            case PplParser.T__62:
                localContext = new EvidenceRefutedContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 407;
                this.match(PplParser.T__62);
                this.state = 408;
                this.match(PplParser.T__61);
                this.state = 409;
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
            this.state = 493;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__63:
                localContext = new SelectPolicyContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 412;
                this.match(PplParser.T__63);
                this.state = 413;
                this.match(PplParser.STRING);
                this.state = 414;
                this.match(PplParser.T__3);
                this.state = 415;
                this.versionSpecifier();
                }
                break;
            case PplParser.T__64:
                localContext = new SelectRecordsContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 416;
                this.match(PplParser.T__64);
                this.state = 417;
                this.match(PplParser.STRING);
                this.state = 418;
                this.match(PplParser.T__3);
                this.state = 419;
                this.versionSpecifier();
                }
                break;
            case PplParser.T__65:
                localContext = new SelectSourcesContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 420;
                this.match(PplParser.T__65);
                this.state = 421;
                this.match(PplParser.STRING);
                this.state = 426;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 22) {
                    {
                    {
                    this.state = 422;
                    this.match(PplParser.T__21);
                    this.state = 423;
                    this.match(PplParser.STRING);
                    }
                    }
                    this.state = 428;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__66:
                localContext = new SelectConceptContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 429;
                this.match(PplParser.T__66);
                this.state = 430;
                this.match(PplParser.T__13);
                this.state = 431;
                this.identifier();
                }
                break;
            case PplParser.T__67:
                localContext = new SelectCorrectionsContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 432;
                this.match(PplParser.T__67);
                this.state = 433;
                this.match(PplParser.STRING);
                this.state = 434;
                this.match(PplParser.T__3);
                this.state = 435;
                this.versionSpecifier();
                }
                break;
            case PplParser.T__68:
                localContext = new SelectAdmitContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 436;
                this.match(PplParser.T__68);
                this.state = 437;
                this.admitRule();
                this.state = 442;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 22) {
                    {
                    {
                    this.state = 438;
                    this.match(PplParser.T__21);
                    this.state = 439;
                    this.admitRule();
                    }
                    }
                    this.state = 444;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__69:
                localContext = new SelectCurrentContext(localContext);
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 445;
                this.match(PplParser.T__69);
                this.state = 446;
                this.match(PplParser.T__70);
                this.state = 447;
                this.quantity();
                }
                break;
            case PplParser.T__71:
                localContext = new SelectCountsFromContext(localContext);
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 448;
                this.match(PplParser.T__71);
                this.state = 449;
                this.match(PplParser.T__49);
                this.state = 450;
                this.quantity();
                this.state = 451;
                this.match(PplParser.T__72);
                this.state = 452;
                this.identifier();
                this.state = 454;
                this.errorHandler.sync(this);
                switch (this.interpreter.adaptivePredict(this.tokenStream, 37, this.context) ) {
                case 1:
                    {
                    this.state = 453;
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
                this.state = 456;
                this.match(PplParser.T__8);
                this.state = 457;
                this.match(PplParser.T__70);
                this.state = 458;
                this.quantity();
                this.state = 459;
                this.match(PplParser.T__72);
                this.state = 460;
                this.identifier();
                this.state = 462;
                this.errorHandler.sync(this);
                switch (this.interpreter.adaptivePredict(this.tokenStream, 38, this.context) ) {
                case 1:
                    {
                    this.state = 461;
                    this.countsWhenMissing();
                    }
                    break;
                }
                }
                break;
            case PplParser.T__73:
                localContext = new SelectUseContext(localContext);
                this.enterOuterAlt(localContext, 10);
                {
                this.state = 464;
                this.match(PplParser.T__73);
                this.state = 465;
                _la = this.tokenStream.LA(1);
                if(!(((((_la - 75)) & ~0x1F) === 0 && ((1 << (_la - 75)) & 7) !== 0))) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 476;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 78) {
                    {
                    this.state = 466;
                    this.match(PplParser.T__77);
                    this.state = 467;
                    this.match(PplParser.T__61);
                    this.state = 468;
                    this.usePair();
                    this.state = 473;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                    while (_la === 22) {
                        {
                        {
                        this.state = 469;
                        this.match(PplParser.T__21);
                        this.state = 470;
                        this.usePair();
                        }
                        }
                        this.state = 475;
                        this.errorHandler.sync(this);
                        _la = this.tokenStream.LA(1);
                    }
                    }
                }

                }
                break;
            case PplParser.T__78:
                localContext = new SelectAskContext(localContext);
                this.enterOuterAlt(localContext, 11);
                {
                this.state = 478;
                this.match(PplParser.T__78);
                this.state = 479;
                this.match(PplParser.T__79);
                this.state = 480;
                this.match(PplParser.STRING);
                this.state = 481;
                this.match(PplParser.T__80);
                this.state = 482;
                this.match(PplParser.STRING);
                this.state = 487;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 22) {
                    {
                    {
                    this.state = 483;
                    this.match(PplParser.T__21);
                    this.state = 484;
                    this.match(PplParser.STRING);
                    }
                    }
                    this.state = 489;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 491;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 92) {
                    {
                    this.state = 490;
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
            this.state = 495;
            this.match(PplParser.T__71);
            this.state = 496;
            this.match(PplParser.T__61);
            this.state = 497;
            this.match(PplParser.T__81);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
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
            this.state = 499;
            this.useClass();
            this.state = 500;
            this.match(PplParser.T__82);
            this.state = 501;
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
            this.state = 503;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 61)) & ~0x1F) === 0 && ((1 << (_la - 61)) & 8388613) !== 0))) {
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
            this.state = 521;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__84:
                localContext = new AdmitEpisodeContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 505;
                this.match(PplParser.T__84);
                this.state = 506;
                _la = this.tokenStream.LA(1);
                if(!(((((_la - 86)) & ~0x1F) === 0 && ((1 << (_la - 86)) & 7) !== 0))) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                break;
            case PplParser.T__88:
                localContext = new AdmitEncounterContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 507;
                this.match(PplParser.T__88);
                this.state = 508;
                _la = this.tokenStream.LA(1);
                if(!(_la === 86 || _la === 87)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                break;
            case PplParser.T__89:
                localContext = new AdmitKindContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 509;
                this.match(PplParser.T__89);
                this.state = 519;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__46:
                    {
                    this.state = 510;
                    this.match(PplParser.T__46);
                    }
                    break;
                case PplParser.STRING:
                    {
                    this.state = 511;
                    this.match(PplParser.STRING);
                    this.state = 516;
                    this.errorHandler.sync(this);
                    alternative = this.interpreter.adaptivePredict(this.tokenStream, 44, this.context);
                    while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                        if (alternative === 1) {
                            {
                            {
                            this.state = 512;
                            this.match(PplParser.T__21);
                            this.state = 513;
                            this.match(PplParser.STRING);
                            }
                            }
                        }
                        this.state = 518;
                        this.errorHandler.sync(this);
                        alternative = this.interpreter.adaptivePredict(this.tokenStream, 44, this.context);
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
            this.state = 528;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 523;
                this.identifier();
                this.state = 524;
                this.match(PplParser.T__90);
                this.state = 525;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__96:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 527;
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
            this.state = 530;
            this.match(PplParser.T__91);
            this.state = 531;
            this.settledCause();
            this.state = 536;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 22) {
                {
                {
                this.state = 532;
                this.match(PplParser.T__21);
                this.state = 533;
                this.settledCause();
                }
                }
                this.state = 538;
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
            this.state = 539;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 82)) & ~0x1F) === 0 && ((1 << (_la - 82)) & 14341) !== 0))) {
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
            this.state = 541;
            this.match(PplParser.T__95);
            this.state = 542;
            this.identifier();
            this.state = 543;
            this.match(PplParser.T__5);
            this.state = 544;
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
            this.state = 546;
            this.match(PplParser.T__96);
            this.state = 547;
            this.identifier();
            this.state = 548;
            this.match(PplParser.T__5);
            this.state = 549;
            this.undecidedType();
            this.state = 553;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                this.state = 553;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__97:
                    {
                    this.state = 550;
                    this.match(PplParser.T__97);
                    this.state = 551;
                    this.match(PplParser.STRING);
                    }
                    break;
                case PplParser.T__41:
                case PplParser.T__42:
                    {
                    this.state = 552;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 555;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            } while (_la === 42 || _la === 43 || _la === 98);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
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
            this.state = 557;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 99)) & ~0x1F) === 0 && ((1 << (_la - 99)) & 31) !== 0))) {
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
            this.state = 559;
            this.match(PplParser.T__96);
            this.state = 560;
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
            this.state = 562;
            this.match(PplParser.T__103);
            this.state = 563;
            this.identifier();
            this.state = 564;
            this.match(PplParser.T__5);
            this.state = 565;
            this.expression(0);
            this.state = 568;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                this.state = 568;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__104:
                case PplParser.T__105:
                case PplParser.T__106:
                    {
                    this.state = 566;
                    this.findingClause();
                    }
                    break;
                case PplParser.T__41:
                case PplParser.T__42:
                    {
                    this.state = 567;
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
            } while (_la === 42 || _la === 43 || ((((_la - 105)) & ~0x1F) === 0 && ((1 << (_la - 105)) & 7) !== 0));
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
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
            this.state = 578;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__104:
                localContext = new FindingLabelContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 572;
                this.match(PplParser.T__104);
                this.state = 573;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__105:
                localContext = new FindingHeadingContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 574;
                this.match(PplParser.T__105);
                this.state = 575;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__106:
                localContext = new FindingUrgencyContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 576;
                this.match(PplParser.T__106);
                this.state = 577;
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
            this.state = 580;
            this.match(PplParser.T__107);
            this.state = 581;
            this.identifier();
            this.state = 584;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                this.state = 584;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__108:
                case PplParser.T__110:
                case PplParser.T__113:
                case PplParser.T__114:
                case PplParser.T__117:
                case PplParser.T__118:
                case PplParser.T__119:
                case PplParser.T__120:
                case PplParser.T__121:
                    {
                    this.state = 582;
                    this.recommendationClause();
                    }
                    break;
                case PplParser.T__41:
                case PplParser.T__42:
                    {
                    this.state = 583;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 586;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            } while (_la === 42 || _la === 43 || ((((_la - 109)) & ~0x1F) === 0 && ((1 << (_la - 109)) & 15973) !== 0));
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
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
            this.state = 629;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 59, this.context) ) {
            case 1:
                localContext = new RecommendationActionContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 588;
                this.match(PplParser.T__108);
                this.state = 589;
                this.match(PplParser.T__109);
                this.state = 590;
                this.match(PplParser.STRING);
                }
                break;
            case 2:
                localContext = new RecommendationDirectionContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 591;
                this.match(PplParser.T__110);
                this.state = 592;
                _la = this.tokenStream.LA(1);
                if(!(_la === 112 || _la === 113)) {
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
                this.state = 593;
                this.match(PplParser.T__113);
                this.state = 594;
                _la = this.tokenStream.LA(1);
                if(!(_la === 47 || _la === 223)) {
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
                this.state = 595;
                this.match(PplParser.T__114);
                this.state = 596;
                this.match(PplParser.T__61);
                this.state = 597;
                this.expression(0);
                }
                break;
            case 5:
                localContext = new RecommendationByRoutesContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 598;
                this.match(PplParser.T__114);
                this.state = 599;
                this.match(PplParser.T__115);
                this.state = 600;
                this.match(PplParser.T__116);
                }
                break;
            case 6:
                localContext = new RecommendationRequiresContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 601;
                this.match(PplParser.T__117);
                this.state = 602;
                this.conditionList();
                }
                break;
            case 7:
                localContext = new RecommendationExcludedContext(localContext);
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 603;
                this.match(PplParser.T__118);
                this.state = 604;
                this.match(PplParser.T__61);
                this.state = 605;
                this.conditionList();
                }
                break;
            case 8:
                localContext = new RecommendationOverridesContext(localContext);
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 606;
                this.match(PplParser.T__119);
                this.state = 607;
                this.identifier();
                this.state = 612;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 22) {
                    {
                    {
                    this.state = 608;
                    this.match(PplParser.T__21);
                    this.state = 609;
                    this.identifier();
                    }
                    }
                    this.state = 614;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case 9:
                localContext = new RecommendationSafetyContext(localContext);
                this.enterOuterAlt(localContext, 9);
                {
                this.state = 615;
                this.match(PplParser.T__120);
                this.state = 621;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.STRING:
                    {
                    this.state = 616;
                    this.match(PplParser.STRING);
                    this.state = 617;
                    this.match(PplParser.T__3);
                    this.state = 618;
                    this.versionSpecifier();
                    }
                    break;
                case PplParser.T__96:
                    {
                    this.state = 619;
                    this.undecidedReference();
                    }
                    break;
                case PplParser.T__46:
                    {
                    this.state = 620;
                    this.match(PplParser.T__46);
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
                this.state = 623;
                this.match(PplParser.T__121);
                this.state = 624;
                this.match(PplParser.T__79);
                this.state = 627;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 123) {
                    {
                    this.state = 625;
                    this.match(PplParser.T__122);
                    this.state = 626;
                    this.match(PplParser.T__123);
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
            this.state = 643;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 61, this.context) ) {
            case 1:
                localContext = new NoConditionsContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 631;
                this.match(PplParser.T__46);
                }
                break;
            case 2:
                localContext = new UndecidedConditionsContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 632;
                this.match(PplParser.T__96);
                this.state = 633;
                this.match(PplParser.T__124);
                this.state = 634;
                this.identifier();
                }
                break;
            case 3:
                localContext = new SomeConditionsContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 635;
                this.expression(0);
                this.state = 640;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 22) {
                    {
                    {
                    this.state = 636;
                    this.match(PplParser.T__21);
                    this.state = 637;
                    this.expression(0);
                    }
                    }
                    this.state = 642;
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
    public reservedWord(): ReservedWordContext {
        let localContext = new ReservedWordContext(this.context, this.state);
        this.enterRule(localContext, 106, PplParser.RULE_reservedWord);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 645;
            _la = this.tokenStream.LA(1);
            if(!((((_la) & ~0x1F) === 0 && ((1 << _la) & 4279353856) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 1075053567) !== 0) || ((((_la - 71)) & ~0x1F) === 0 && ((1 << (_la - 71)) & 32773) !== 0) || ((((_la - 123)) & ~0x1F) === 0 && ((1 << (_la - 123)) & 4294967289) !== 0) || ((((_la - 155)) & ~0x1F) === 0 && ((1 << (_la - 155)) & 4095) !== 0))) {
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
        this.enterRule(localContext, 108, PplParser.RULE_keywordIdentifier);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 647;
            _la = this.tokenStream.LA(1);
            if(!((((_la) & ~0x1F) === 0 && ((1 << _la) & 440) !== 0) || _la === 67 || _la === 116 || ((((_la - 167)) & ~0x1F) === 0 && ((1 << (_la - 167)) & 4294967295) !== 0) || ((((_la - 199)) & ~0x1F) === 0 && ((1 << (_la - 199)) & 8191) !== 0))) {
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
        this.enterRule(localContext, 110, PplParser.RULE_rejectedSymbol);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 649;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 212)) & ~0x1F) === 0 && ((1 << (_la - 212)) & 255) !== 0))) {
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
        4,1,230,652,2,0,7,0,2,1,7,1,2,2,7,2,2,3,7,3,2,4,7,4,2,5,7,5,2,6,
        7,6,2,7,7,7,2,8,7,8,2,9,7,9,2,10,7,10,2,11,7,11,2,12,7,12,2,13,7,
        13,2,14,7,14,2,15,7,15,2,16,7,16,2,17,7,17,2,18,7,18,2,19,7,19,2,
        20,7,20,2,21,7,21,2,22,7,22,2,23,7,23,2,24,7,24,2,25,7,25,2,26,7,
        26,2,27,7,27,2,28,7,28,2,29,7,29,2,30,7,30,2,31,7,31,2,32,7,32,2,
        33,7,33,2,34,7,34,2,35,7,35,2,36,7,36,2,37,7,37,2,38,7,38,2,39,7,
        39,2,40,7,40,2,41,7,41,2,42,7,42,2,43,7,43,2,44,7,44,2,45,7,45,2,
        46,7,46,2,47,7,47,2,48,7,48,2,49,7,49,2,50,7,50,2,51,7,51,2,52,7,
        52,2,53,7,53,2,54,7,54,2,55,7,55,1,0,1,0,1,0,1,0,3,0,117,8,0,1,0,
        3,0,120,8,0,1,0,5,0,123,8,0,10,0,12,0,126,9,0,1,0,1,0,1,1,1,1,5,
        1,132,8,1,10,1,12,1,135,9,1,1,1,1,1,5,1,139,8,1,10,1,12,1,142,9,
        1,1,1,1,1,5,1,146,8,1,10,1,12,1,149,9,1,1,1,1,1,5,1,153,8,1,10,1,
        12,1,156,9,1,1,1,1,1,1,1,5,1,161,8,1,10,1,12,1,164,9,1,1,1,1,1,5,
        1,168,8,1,10,1,12,1,171,9,1,1,1,1,1,1,1,1,1,3,1,177,8,1,1,2,1,2,
        1,2,1,2,3,2,183,8,2,1,3,1,3,1,3,1,3,1,3,1,3,3,3,191,8,3,1,4,1,4,
        1,4,1,4,1,4,1,4,3,4,199,8,4,1,5,1,5,1,6,1,6,1,7,1,7,1,8,1,8,1,9,
        1,9,1,9,1,9,1,9,1,10,1,10,1,10,1,10,1,10,3,10,219,8,10,1,10,1,10,
        1,10,1,10,1,10,1,10,1,10,1,10,1,10,1,10,1,10,1,10,5,10,233,8,10,
        10,10,12,10,236,9,10,1,11,1,11,1,11,1,11,1,11,1,11,5,11,244,8,11,
        10,11,12,11,247,9,11,1,12,1,12,1,12,1,12,1,12,1,12,1,12,3,12,256,
        8,12,1,13,1,13,1,13,1,13,1,13,1,13,1,13,1,14,1,14,3,14,267,8,14,
        1,15,1,15,1,15,3,15,272,8,15,1,16,1,16,1,17,1,17,1,18,1,18,1,19,
        1,19,1,20,1,20,3,20,284,8,20,1,21,1,21,1,21,5,21,289,8,21,10,21,
        12,21,292,9,21,1,21,1,21,1,22,1,22,1,23,1,23,1,24,1,24,1,25,1,25,
        3,25,304,8,25,1,26,1,26,1,26,1,26,5,26,310,8,26,10,26,12,26,313,
        9,26,1,27,1,27,1,27,1,28,1,28,1,28,1,28,1,28,1,28,5,28,324,8,28,
        10,28,12,28,327,9,28,1,28,1,28,1,28,1,28,1,28,1,28,5,28,335,8,28,
        10,28,12,28,338,9,28,3,28,340,8,28,1,28,3,28,343,8,28,1,29,1,29,
        1,29,1,29,1,30,1,30,1,30,1,30,1,30,1,30,1,30,5,30,356,8,30,10,30,
        12,30,359,9,30,1,31,1,31,1,31,1,31,1,31,1,31,1,31,1,31,1,31,1,32,
        1,32,1,32,4,32,373,8,32,11,32,12,32,374,1,33,1,33,1,33,1,33,1,33,
        1,33,1,33,1,33,1,33,1,33,1,33,1,33,3,33,389,8,33,1,34,1,34,1,34,
        1,34,3,34,395,8,34,1,34,1,34,5,34,399,8,34,10,34,12,34,402,9,34,
        1,35,1,35,1,35,1,35,1,35,1,35,1,35,3,35,411,8,35,1,36,1,36,1,36,
        1,36,1,36,1,36,1,36,1,36,1,36,1,36,1,36,1,36,5,36,425,8,36,10,36,
        12,36,428,9,36,1,36,1,36,1,36,1,36,1,36,1,36,1,36,1,36,1,36,1,36,
        1,36,5,36,441,8,36,10,36,12,36,444,9,36,1,36,1,36,1,36,1,36,1,36,
        1,36,1,36,1,36,1,36,3,36,455,8,36,1,36,1,36,1,36,1,36,1,36,1,36,
        3,36,463,8,36,1,36,1,36,1,36,1,36,1,36,1,36,1,36,5,36,472,8,36,10,
        36,12,36,475,9,36,3,36,477,8,36,1,36,1,36,1,36,1,36,1,36,1,36,1,
        36,5,36,486,8,36,10,36,12,36,489,9,36,1,36,3,36,492,8,36,3,36,494,
        8,36,1,37,1,37,1,37,1,37,1,38,1,38,1,38,1,38,1,39,1,39,1,40,1,40,
        1,40,1,40,1,40,1,40,1,40,1,40,1,40,5,40,515,8,40,10,40,12,40,518,
        9,40,3,40,520,8,40,3,40,522,8,40,1,41,1,41,1,41,1,41,1,41,3,41,529,
        8,41,1,42,1,42,1,42,1,42,5,42,535,8,42,10,42,12,42,538,9,42,1,43,
        1,43,1,44,1,44,1,44,1,44,1,44,1,45,1,45,1,45,1,45,1,45,1,45,1,45,
        4,45,554,8,45,11,45,12,45,555,1,46,1,46,1,47,1,47,1,47,1,48,1,48,
        1,48,1,48,1,48,1,48,4,48,569,8,48,11,48,12,48,570,1,49,1,49,1,49,
        1,49,1,49,1,49,3,49,579,8,49,1,50,1,50,1,50,1,50,4,50,585,8,50,11,
        50,12,50,586,1,51,1,51,1,51,1,51,1,51,1,51,1,51,1,51,1,51,1,51,1,
        51,1,51,1,51,1,51,1,51,1,51,1,51,1,51,1,51,1,51,1,51,1,51,5,51,611,
        8,51,10,51,12,51,614,9,51,1,51,1,51,1,51,1,51,1,51,1,51,3,51,622,
        8,51,1,51,1,51,1,51,1,51,3,51,628,8,51,3,51,630,8,51,1,52,1,52,1,
        52,1,52,1,52,1,52,1,52,5,52,639,8,52,10,52,12,52,642,9,52,3,52,644,
        8,52,1,53,1,53,1,54,1,54,1,55,1,55,1,55,0,2,20,22,56,0,2,4,6,8,10,
        12,14,16,18,20,22,24,26,28,30,32,34,36,38,40,42,44,46,48,50,52,54,
        56,58,60,62,64,66,68,70,72,74,76,78,80,82,84,86,88,90,92,94,96,98,
        100,102,104,106,108,110,0,18,1,0,10,13,2,0,18,18,21,21,2,0,19,19,
        23,23,1,0,24,31,1,0,32,39,1,0,40,41,1,0,220,222,1,0,75,77,3,0,61,
        61,63,63,84,84,1,0,86,88,1,0,86,87,3,0,82,82,84,84,93,95,1,0,99,
        103,1,0,112,113,2,0,47,47,223,223,12,0,9,9,14,16,20,20,24,41,50,
        50,52,52,62,62,71,71,73,73,86,86,123,123,126,166,5,0,3,5,7,8,67,
        67,116,116,167,211,1,0,212,219,696,0,112,1,0,0,0,2,176,1,0,0,0,4,
        178,1,0,0,0,6,184,1,0,0,0,8,192,1,0,0,0,10,200,1,0,0,0,12,202,1,
        0,0,0,14,204,1,0,0,0,16,206,1,0,0,0,18,208,1,0,0,0,20,218,1,0,0,
        0,22,237,1,0,0,0,24,255,1,0,0,0,26,257,1,0,0,0,28,264,1,0,0,0,30,
        271,1,0,0,0,32,273,1,0,0,0,34,275,1,0,0,0,36,277,1,0,0,0,38,279,
        1,0,0,0,40,283,1,0,0,0,42,290,1,0,0,0,44,295,1,0,0,0,46,297,1,0,
        0,0,48,299,1,0,0,0,50,303,1,0,0,0,52,305,1,0,0,0,54,314,1,0,0,0,
        56,317,1,0,0,0,58,344,1,0,0,0,60,348,1,0,0,0,62,360,1,0,0,0,64,369,
        1,0,0,0,66,388,1,0,0,0,68,390,1,0,0,0,70,410,1,0,0,0,72,493,1,0,
        0,0,74,495,1,0,0,0,76,499,1,0,0,0,78,503,1,0,0,0,80,521,1,0,0,0,
        82,528,1,0,0,0,84,530,1,0,0,0,86,539,1,0,0,0,88,541,1,0,0,0,90,546,
        1,0,0,0,92,557,1,0,0,0,94,559,1,0,0,0,96,562,1,0,0,0,98,578,1,0,
        0,0,100,580,1,0,0,0,102,629,1,0,0,0,104,643,1,0,0,0,106,645,1,0,
        0,0,108,647,1,0,0,0,110,649,1,0,0,0,112,113,5,1,0,0,113,114,5,224,
        0,0,114,116,3,4,2,0,115,117,5,2,0,0,116,115,1,0,0,0,116,117,1,0,
        0,0,117,119,1,0,0,0,118,120,3,54,27,0,119,118,1,0,0,0,119,120,1,
        0,0,0,120,124,1,0,0,0,121,123,3,2,1,0,122,121,1,0,0,0,123,126,1,
        0,0,0,124,122,1,0,0,0,124,125,1,0,0,0,125,127,1,0,0,0,126,124,1,
        0,0,0,127,128,5,0,0,1,128,1,1,0,0,0,129,133,3,6,3,0,130,132,3,50,
        25,0,131,130,1,0,0,0,132,135,1,0,0,0,133,131,1,0,0,0,133,134,1,0,
        0,0,134,177,1,0,0,0,135,133,1,0,0,0,136,140,3,8,4,0,137,139,3,50,
        25,0,138,137,1,0,0,0,139,142,1,0,0,0,140,138,1,0,0,0,140,141,1,0,
        0,0,141,177,1,0,0,0,142,140,1,0,0,0,143,147,3,56,28,0,144,146,3,
        50,25,0,145,144,1,0,0,0,146,149,1,0,0,0,147,145,1,0,0,0,147,148,
        1,0,0,0,148,177,1,0,0,0,149,147,1,0,0,0,150,154,3,64,32,0,151,153,
        3,50,25,0,152,151,1,0,0,0,153,156,1,0,0,0,154,152,1,0,0,0,154,155,
        1,0,0,0,155,177,1,0,0,0,156,154,1,0,0,0,157,177,3,68,34,0,158,162,
        3,88,44,0,159,161,3,50,25,0,160,159,1,0,0,0,161,164,1,0,0,0,162,
        160,1,0,0,0,162,163,1,0,0,0,163,177,1,0,0,0,164,162,1,0,0,0,165,
        169,3,18,9,0,166,168,3,50,25,0,167,166,1,0,0,0,168,171,1,0,0,0,169,
        167,1,0,0,0,169,170,1,0,0,0,170,177,1,0,0,0,171,169,1,0,0,0,172,
        177,3,90,45,0,173,177,3,96,48,0,174,177,3,100,50,0,175,177,3,60,
        30,0,176,129,1,0,0,0,176,136,1,0,0,0,176,143,1,0,0,0,176,150,1,0,
        0,0,176,157,1,0,0,0,176,158,1,0,0,0,176,165,1,0,0,0,176,172,1,0,
        0,0,176,173,1,0,0,0,176,174,1,0,0,0,176,175,1,0,0,0,177,3,1,0,0,
        0,178,179,5,3,0,0,179,182,3,42,21,0,180,181,5,4,0,0,181,183,3,14,
        7,0,182,180,1,0,0,0,182,183,1,0,0,0,183,5,1,0,0,0,184,185,5,5,0,
        0,185,186,3,48,24,0,186,187,5,6,0,0,187,190,3,10,5,0,188,189,5,4,
        0,0,189,191,3,14,7,0,190,188,1,0,0,0,190,191,1,0,0,0,191,7,1,0,0,
        0,192,193,5,7,0,0,193,194,3,48,24,0,194,195,5,6,0,0,195,198,3,12,
        6,0,196,197,5,4,0,0,197,199,3,14,7,0,198,196,1,0,0,0,198,199,1,0,
        0,0,199,9,1,0,0,0,200,201,5,223,0,0,201,11,1,0,0,0,202,203,5,223,
        0,0,203,13,1,0,0,0,204,205,5,223,0,0,205,15,1,0,0,0,206,207,5,223,
        0,0,207,17,1,0,0,0,208,209,5,8,0,0,209,210,3,48,24,0,210,211,5,6,
        0,0,211,212,3,20,10,0,212,19,1,0,0,0,213,214,6,10,-1,0,214,219,3,
        22,11,0,215,216,5,9,0,0,216,219,3,20,10,6,217,219,3,94,47,0,218,
        213,1,0,0,0,218,215,1,0,0,0,218,217,1,0,0,0,219,234,1,0,0,0,220,
        221,10,5,0,0,221,222,7,0,0,0,222,233,3,20,10,6,223,224,10,4,0,0,
        224,225,5,14,0,0,225,233,3,20,10,5,226,227,10,3,0,0,227,228,5,15,
        0,0,228,233,3,20,10,4,229,230,10,2,0,0,230,231,5,16,0,0,231,233,
        3,20,10,3,232,220,1,0,0,0,232,223,1,0,0,0,232,226,1,0,0,0,232,229,
        1,0,0,0,233,236,1,0,0,0,234,232,1,0,0,0,234,235,1,0,0,0,235,21,1,
        0,0,0,236,234,1,0,0,0,237,238,6,11,-1,0,238,239,3,24,12,0,239,245,
        1,0,0,0,240,241,10,1,0,0,241,242,5,17,0,0,242,244,3,36,18,0,243,
        240,1,0,0,0,244,247,1,0,0,0,245,243,1,0,0,0,245,246,1,0,0,0,246,
        23,1,0,0,0,247,245,1,0,0,0,248,256,3,38,19,0,249,256,3,40,20,0,250,
        256,3,26,13,0,251,252,5,18,0,0,252,253,3,20,10,0,253,254,5,19,0,
        0,254,256,1,0,0,0,255,248,1,0,0,0,255,249,1,0,0,0,255,250,1,0,0,
        0,255,251,1,0,0,0,256,25,1,0,0,0,257,258,5,20,0,0,258,259,7,1,0,
        0,259,260,3,20,10,0,260,261,5,22,0,0,261,262,3,20,10,0,262,263,7,
        2,0,0,263,27,1,0,0,0,264,266,5,224,0,0,265,267,3,30,15,0,266,265,
        1,0,0,0,266,267,1,0,0,0,267,29,1,0,0,0,268,272,3,32,16,0,269,272,
        3,34,17,0,270,272,5,223,0,0,271,268,1,0,0,0,271,269,1,0,0,0,271,
        270,1,0,0,0,272,31,1,0,0,0,273,274,7,3,0,0,274,33,1,0,0,0,275,276,
        7,4,0,0,276,35,1,0,0,0,277,278,3,46,23,0,278,37,1,0,0,0,279,280,
        3,46,23,0,280,39,1,0,0,0,281,284,7,5,0,0,282,284,3,28,14,0,283,281,
        1,0,0,0,283,282,1,0,0,0,284,41,1,0,0,0,285,286,3,44,22,0,286,287,
        5,17,0,0,287,289,1,0,0,0,288,285,1,0,0,0,289,292,1,0,0,0,290,288,
        1,0,0,0,290,291,1,0,0,0,291,293,1,0,0,0,292,290,1,0,0,0,293,294,
        3,48,24,0,294,43,1,0,0,0,295,296,3,48,24,0,296,45,1,0,0,0,297,298,
        3,48,24,0,298,47,1,0,0,0,299,300,7,6,0,0,300,49,1,0,0,0,301,304,
        3,52,26,0,302,304,3,54,27,0,303,301,1,0,0,0,303,302,1,0,0,0,304,
        51,1,0,0,0,305,306,5,42,0,0,306,311,3,48,24,0,307,308,5,22,0,0,308,
        310,3,48,24,0,309,307,1,0,0,0,310,313,1,0,0,0,311,309,1,0,0,0,311,
        312,1,0,0,0,312,53,1,0,0,0,313,311,1,0,0,0,314,315,5,43,0,0,315,
        316,5,223,0,0,316,55,1,0,0,0,317,318,5,44,0,0,318,319,3,48,24,0,
        319,320,5,45,0,0,320,325,3,48,24,0,321,322,5,22,0,0,322,324,3,48,
        24,0,323,321,1,0,0,0,324,327,1,0,0,0,325,323,1,0,0,0,325,326,1,0,
        0,0,326,328,1,0,0,0,327,325,1,0,0,0,328,342,5,46,0,0,329,343,5,47,
        0,0,330,339,5,48,0,0,331,336,3,58,29,0,332,333,5,22,0,0,333,335,
        3,58,29,0,334,332,1,0,0,0,335,338,1,0,0,0,336,334,1,0,0,0,336,337,
        1,0,0,0,337,340,1,0,0,0,338,336,1,0,0,0,339,331,1,0,0,0,339,340,
        1,0,0,0,340,341,1,0,0,0,341,343,5,49,0,0,342,329,1,0,0,0,342,330,
        1,0,0,0,343,57,1,0,0,0,344,345,3,16,8,0,345,346,5,50,0,0,346,347,
        3,48,24,0,347,59,1,0,0,0,348,349,5,45,0,0,349,350,5,223,0,0,350,
        351,5,51,0,0,351,352,5,224,0,0,352,353,5,52,0,0,353,357,5,224,0,
        0,354,356,3,62,31,0,355,354,1,0,0,0,356,359,1,0,0,0,357,355,1,0,
        0,0,357,358,1,0,0,0,358,61,1,0,0,0,359,357,1,0,0,0,360,361,5,9,0,
        0,361,362,5,53,0,0,362,363,5,54,0,0,363,364,5,51,0,0,364,365,5,224,
        0,0,365,366,5,52,0,0,366,367,5,224,0,0,367,368,5,223,0,0,368,63,
        1,0,0,0,369,370,5,55,0,0,370,372,3,48,24,0,371,373,3,66,33,0,372,
        371,1,0,0,0,373,374,1,0,0,0,374,372,1,0,0,0,374,375,1,0,0,0,375,
        65,1,0,0,0,376,377,5,56,0,0,377,389,5,223,0,0,378,379,5,57,0,0,379,
        389,5,223,0,0,380,381,5,51,0,0,381,382,5,224,0,0,382,383,5,52,0,
        0,383,389,5,224,0,0,384,385,5,58,0,0,385,386,5,59,0,0,386,387,5,
        224,0,0,387,389,5,223,0,0,388,376,1,0,0,0,388,378,1,0,0,0,388,380,
        1,0,0,0,388,384,1,0,0,0,389,67,1,0,0,0,390,391,5,60,0,0,391,394,
        3,48,24,0,392,393,5,6,0,0,393,395,3,94,47,0,394,392,1,0,0,0,394,
        395,1,0,0,0,395,400,1,0,0,0,396,399,3,70,35,0,397,399,3,50,25,0,
        398,396,1,0,0,0,398,397,1,0,0,0,399,402,1,0,0,0,400,398,1,0,0,0,
        400,401,1,0,0,0,401,69,1,0,0,0,402,400,1,0,0,0,403,411,3,72,36,0,
        404,405,5,61,0,0,405,406,5,62,0,0,406,411,3,82,41,0,407,408,5,63,
        0,0,408,409,5,62,0,0,409,411,3,82,41,0,410,403,1,0,0,0,410,404,1,
        0,0,0,410,407,1,0,0,0,411,71,1,0,0,0,412,413,5,64,0,0,413,414,5,
        223,0,0,414,415,5,4,0,0,415,494,3,14,7,0,416,417,5,65,0,0,417,418,
        5,223,0,0,418,419,5,4,0,0,419,494,3,14,7,0,420,421,5,66,0,0,421,
        426,5,223,0,0,422,423,5,22,0,0,423,425,5,223,0,0,424,422,1,0,0,0,
        425,428,1,0,0,0,426,424,1,0,0,0,426,427,1,0,0,0,427,494,1,0,0,0,
        428,426,1,0,0,0,429,430,5,67,0,0,430,431,5,14,0,0,431,494,3,48,24,
        0,432,433,5,68,0,0,433,434,5,223,0,0,434,435,5,4,0,0,435,494,3,14,
        7,0,436,437,5,69,0,0,437,442,3,80,40,0,438,439,5,22,0,0,439,441,
        3,80,40,0,440,438,1,0,0,0,441,444,1,0,0,0,442,440,1,0,0,0,442,443,
        1,0,0,0,443,494,1,0,0,0,444,442,1,0,0,0,445,446,5,70,0,0,446,447,
        5,71,0,0,447,494,3,28,14,0,448,449,5,72,0,0,449,450,5,50,0,0,450,
        451,3,28,14,0,451,452,5,73,0,0,452,454,3,48,24,0,453,455,3,74,37,
        0,454,453,1,0,0,0,454,455,1,0,0,0,455,494,1,0,0,0,456,457,5,9,0,
        0,457,458,5,71,0,0,458,459,3,28,14,0,459,460,5,73,0,0,460,462,3,
        48,24,0,461,463,3,74,37,0,462,461,1,0,0,0,462,463,1,0,0,0,463,494,
        1,0,0,0,464,465,5,74,0,0,465,476,7,7,0,0,466,467,5,78,0,0,467,468,
        5,62,0,0,468,473,3,76,38,0,469,470,5,22,0,0,470,472,3,76,38,0,471,
        469,1,0,0,0,472,475,1,0,0,0,473,471,1,0,0,0,473,474,1,0,0,0,474,
        477,1,0,0,0,475,473,1,0,0,0,476,466,1,0,0,0,476,477,1,0,0,0,477,
        494,1,0,0,0,478,479,5,79,0,0,479,480,5,80,0,0,480,481,5,223,0,0,
        481,482,5,81,0,0,482,487,5,223,0,0,483,484,5,22,0,0,484,486,5,223,
        0,0,485,483,1,0,0,0,486,489,1,0,0,0,487,485,1,0,0,0,487,488,1,0,
        0,0,488,491,1,0,0,0,489,487,1,0,0,0,490,492,3,84,42,0,491,490,1,
        0,0,0,491,492,1,0,0,0,492,494,1,0,0,0,493,412,1,0,0,0,493,416,1,
        0,0,0,493,420,1,0,0,0,493,429,1,0,0,0,493,432,1,0,0,0,493,436,1,
        0,0,0,493,445,1,0,0,0,493,448,1,0,0,0,493,456,1,0,0,0,493,464,1,
        0,0,0,493,478,1,0,0,0,494,73,1,0,0,0,495,496,5,72,0,0,496,497,5,
        62,0,0,497,498,5,82,0,0,498,75,1,0,0,0,499,500,3,78,39,0,500,501,
        5,83,0,0,501,502,3,78,39,0,502,77,1,0,0,0,503,504,7,8,0,0,504,79,
        1,0,0,0,505,506,5,85,0,0,506,522,7,9,0,0,507,508,5,89,0,0,508,522,
        7,10,0,0,509,519,5,90,0,0,510,520,5,47,0,0,511,516,5,223,0,0,512,
        513,5,22,0,0,513,515,5,223,0,0,514,512,1,0,0,0,515,518,1,0,0,0,516,
        514,1,0,0,0,516,517,1,0,0,0,517,520,1,0,0,0,518,516,1,0,0,0,519,
        510,1,0,0,0,519,511,1,0,0,0,520,522,1,0,0,0,521,505,1,0,0,0,521,
        507,1,0,0,0,521,509,1,0,0,0,522,81,1,0,0,0,523,524,3,48,24,0,524,
        525,5,91,0,0,525,526,5,223,0,0,526,529,1,0,0,0,527,529,3,94,47,0,
        528,523,1,0,0,0,528,527,1,0,0,0,529,83,1,0,0,0,530,531,5,92,0,0,
        531,536,3,86,43,0,532,533,5,22,0,0,533,535,3,86,43,0,534,532,1,0,
        0,0,535,538,1,0,0,0,536,534,1,0,0,0,536,537,1,0,0,0,537,85,1,0,0,
        0,538,536,1,0,0,0,539,540,7,11,0,0,540,87,1,0,0,0,541,542,5,96,0,
        0,542,543,3,48,24,0,543,544,5,6,0,0,544,545,3,20,10,0,545,89,1,0,
        0,0,546,547,5,97,0,0,547,548,3,48,24,0,548,549,5,6,0,0,549,553,3,
        92,46,0,550,551,5,98,0,0,551,554,5,223,0,0,552,554,3,50,25,0,553,
        550,1,0,0,0,553,552,1,0,0,0,554,555,1,0,0,0,555,553,1,0,0,0,555,
        556,1,0,0,0,556,91,1,0,0,0,557,558,7,12,0,0,558,93,1,0,0,0,559,560,
        5,97,0,0,560,561,3,48,24,0,561,95,1,0,0,0,562,563,5,104,0,0,563,
        564,3,48,24,0,564,565,5,6,0,0,565,568,3,20,10,0,566,569,3,98,49,
        0,567,569,3,50,25,0,568,566,1,0,0,0,568,567,1,0,0,0,569,570,1,0,
        0,0,570,568,1,0,0,0,570,571,1,0,0,0,571,97,1,0,0,0,572,573,5,105,
        0,0,573,579,5,223,0,0,574,575,5,106,0,0,575,579,5,223,0,0,576,577,
        5,107,0,0,577,579,3,94,47,0,578,572,1,0,0,0,578,574,1,0,0,0,578,
        576,1,0,0,0,579,99,1,0,0,0,580,581,5,108,0,0,581,584,3,48,24,0,582,
        585,3,102,51,0,583,585,3,50,25,0,584,582,1,0,0,0,584,583,1,0,0,0,
        585,586,1,0,0,0,586,584,1,0,0,0,586,587,1,0,0,0,587,101,1,0,0,0,
        588,589,5,109,0,0,589,590,5,110,0,0,590,630,5,223,0,0,591,592,5,
        111,0,0,592,630,7,13,0,0,593,594,5,114,0,0,594,630,7,14,0,0,595,
        596,5,115,0,0,596,597,5,62,0,0,597,630,3,20,10,0,598,599,5,115,0,
        0,599,600,5,116,0,0,600,630,5,117,0,0,601,602,5,118,0,0,602,630,
        3,104,52,0,603,604,5,119,0,0,604,605,5,62,0,0,605,630,3,104,52,0,
        606,607,5,120,0,0,607,612,3,48,24,0,608,609,5,22,0,0,609,611,3,48,
        24,0,610,608,1,0,0,0,611,614,1,0,0,0,612,610,1,0,0,0,612,613,1,0,
        0,0,613,630,1,0,0,0,614,612,1,0,0,0,615,621,5,121,0,0,616,617,5,
        223,0,0,617,618,5,4,0,0,618,622,3,14,7,0,619,622,3,94,47,0,620,622,
        5,47,0,0,621,616,1,0,0,0,621,619,1,0,0,0,621,620,1,0,0,0,622,630,
        1,0,0,0,623,624,5,122,0,0,624,627,5,80,0,0,625,626,5,123,0,0,626,
        628,5,124,0,0,627,625,1,0,0,0,627,628,1,0,0,0,628,630,1,0,0,0,629,
        588,1,0,0,0,629,591,1,0,0,0,629,593,1,0,0,0,629,595,1,0,0,0,629,
        598,1,0,0,0,629,601,1,0,0,0,629,603,1,0,0,0,629,606,1,0,0,0,629,
        615,1,0,0,0,629,623,1,0,0,0,630,103,1,0,0,0,631,644,5,47,0,0,632,
        633,5,97,0,0,633,634,5,125,0,0,634,644,3,48,24,0,635,640,3,20,10,
        0,636,637,5,22,0,0,637,639,3,20,10,0,638,636,1,0,0,0,639,642,1,0,
        0,0,640,638,1,0,0,0,640,641,1,0,0,0,641,644,1,0,0,0,642,640,1,0,
        0,0,643,631,1,0,0,0,643,632,1,0,0,0,643,635,1,0,0,0,644,105,1,0,
        0,0,645,646,7,15,0,0,646,107,1,0,0,0,647,648,7,16,0,0,648,109,1,
        0,0,0,649,650,7,17,0,0,650,111,1,0,0,0,62,116,119,124,133,140,147,
        154,162,169,176,182,190,198,218,232,234,245,255,266,271,283,290,
        303,311,325,336,339,342,357,374,388,394,398,400,410,426,442,454,
        462,473,476,487,491,493,516,519,521,528,536,553,555,568,570,578,
        584,586,612,621,627,629,640,643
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
    public referentialIdentifier(): ReferentialIdentifierContext {
        return this.getRuleContext(0, ReferentialIdentifierContext)!;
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
