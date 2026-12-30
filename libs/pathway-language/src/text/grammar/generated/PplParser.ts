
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
    public static readonly IDENTIFIER = 196;
    public static readonly DELIMITEDIDENTIFIER = 197;
    public static readonly QUOTEDIDENTIFIER = 198;
    public static readonly STRING = 199;
    public static readonly NUMBER = 200;
    public static readonly WS = 201;
    public static readonly COMMENT = 202;
    public static readonly LINE_COMMENT = 203;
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
    public static readonly RULE_admitRule = 36;
    public static readonly RULE_criterion = 37;
    public static readonly RULE_settlesClause = 38;
    public static readonly RULE_settledCause = 39;
    public static readonly RULE_applicabilityDeclaration = 40;
    public static readonly RULE_undecidedDeclaration = 41;
    public static readonly RULE_undecidedType = 42;
    public static readonly RULE_undecidedReference = 43;
    public static readonly RULE_findingDeclaration = 44;
    public static readonly RULE_findingClause = 45;
    public static readonly RULE_recommendationDeclaration = 46;
    public static readonly RULE_recommendationClause = 47;
    public static readonly RULE_conditionList = 48;
    public static readonly RULE_reservedWord = 49;
    public static readonly RULE_keywordIdentifier = 50;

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
        "'line'", "'evidence'", "'policy'", "'records'", "'sources'", "'concept'", 
        "'corrections'", "'admit'", "'established'", "'when'", "'refuted'", 
        "'ask'", "'clinician'", "'answers'", "'episode'", "'same'", "'encounter'", 
        "'any'", "'kind'", "'='", "'settles'", "'missing'", "'conflicting'", 
        "'invalid'", "'inadmissible'", "'indeterminate'", "'applicability'", 
        "'undecided'", "'explains'", "'Boolean'", "'Conditions'", "'Evidence'", 
        "'Urgency'", "'Safety'", "'finding'", "'label'", "'heading'", "'urgency'", 
        "'recommendation'", "'action'", "'education'", "'indicated'", "'requires'", 
        "'excluded'", "'safety'", "'review'", "'list'", "'aggregate'", "'all'", 
        "'as'", "'after'", "'before'", "'between'", "'case'", "'cast'", 
        "'Code'", "'collapse'", "'Concept'", "'convert'", "'difference'", 
        "'distinct'", "'duration'", "'during'", "'else'", "'exists'", "'expand'", 
        "'flatten'", "'if'", "'included in'", "'is'", "'let'", "'List'", 
        "'maximum'", "'minimum'", "'null'", "'occurs'", "'of'", "'on or'", 
        "'or on'", "'per'", "'point'", "'properly'", "'return'", "'singleton'", 
        "'sort'", "'such that'", "'then'", "'Tuple'", "'with'", "'within'", 
        "'without'", "'asc'", "'ascending'", "'by'", "'called'", "'code'", 
        "'codesystems'", "'contains'", "'context'", "'date'", "'default'", 
        "'desc'", "'descending'", "'display'", "'div'", "'end'", "'ends'", 
        "'except'", "'fluent'", "'function'", "'implies'", "'include'", 
        "'includes'", "'intersect'", "'meets'", "'mod'", "'or after'", "'or before'", 
        "'or less'", "'or more'", "'overlaps'", "'parameter'", "'predecessor'", 
        "'private'", "'public'", "'start'", "'starting'", "'starts'", "'successor'", 
        "'time'", "'timezone'", "'timezoneoffset'", "'union'", "'using'", 
        "'where'", "'width'", "'xor'"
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
        null, null, null, null, null, null, null, null, null, "IDENTIFIER", 
        "DELIMITEDIDENTIFIER", "QUOTEDIDENTIFIER", "STRING", "NUMBER", "WS", 
        "COMMENT", "LINE_COMMENT"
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
        "citationClause", "evidenceDeclaration", "evidenceClause", "admitRule", 
        "criterion", "settlesClause", "settledCause", "applicabilityDeclaration", 
        "undecidedDeclaration", "undecidedType", "undecidedReference", "findingDeclaration", 
        "findingClause", "recommendationDeclaration", "recommendationClause", 
        "conditionList", "reservedWord", "keywordIdentifier",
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
            this.state = 102;
            this.match(PplParser.T__0);
            this.state = 103;
            this.match(PplParser.NUMBER);
            this.state = 104;
            this.libraryDefinition();
            this.state = 106;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 2) {
                {
                this.state = 105;
                this.match(PplParser.T__1);
                }
            }

            this.state = 109;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 43) {
                {
                this.state = 108;
                this.rationaleClause();
                }
            }

            this.state = 114;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 416) !== 0) || ((((_la - 44)) & ~0x1F) === 0 && ((1 << (_la - 44)) & 67587) !== 0) || ((((_la - 85)) & ~0x1F) === 0 && ((1 << (_la - 85)) & 4355) !== 0)) {
                {
                {
                this.state = 111;
                this.statement();
                }
                }
                this.state = 116;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 117;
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
            this.state = 166;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__4:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 119;
                this.codesystemDefinition();
                this.state = 123;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 42 || _la === 43) {
                    {
                    {
                    this.state = 120;
                    this.annotation();
                    }
                    }
                    this.state = 125;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__6:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 126;
                this.valuesetDefinition();
                this.state = 130;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 42 || _la === 43) {
                    {
                    {
                    this.state = 127;
                    this.annotation();
                    }
                    }
                    this.state = 132;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__43:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 133;
                this.expansionDeclaration();
                this.state = 137;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 42 || _la === 43) {
                    {
                    {
                    this.state = 134;
                    this.annotation();
                    }
                    }
                    this.state = 139;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__54:
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 140;
                this.citationDeclaration();
                this.state = 144;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 42 || _la === 43) {
                    {
                    {
                    this.state = 141;
                    this.annotation();
                    }
                    }
                    this.state = 146;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__59:
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 147;
                this.evidenceDeclaration();
                }
                break;
            case PplParser.T__84:
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 148;
                this.applicabilityDeclaration();
                this.state = 152;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 42 || _la === 43) {
                    {
                    {
                    this.state = 149;
                    this.annotation();
                    }
                    }
                    this.state = 154;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__7:
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 155;
                this.expressionDefinition();
                this.state = 159;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 42 || _la === 43) {
                    {
                    {
                    this.state = 156;
                    this.annotation();
                    }
                    }
                    this.state = 161;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__85:
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 162;
                this.undecidedDeclaration();
                }
                break;
            case PplParser.T__92:
                this.enterOuterAlt(localContext, 9);
                {
                this.state = 163;
                this.findingDeclaration();
                }
                break;
            case PplParser.T__96:
                this.enterOuterAlt(localContext, 10);
                {
                this.state = 164;
                this.recommendationDeclaration();
                }
                break;
            case PplParser.T__44:
                this.enterOuterAlt(localContext, 11);
                {
                this.state = 165;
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
            this.state = 168;
            this.match(PplParser.T__2);
            this.state = 169;
            this.qualifiedIdentifier();
            this.state = 172;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 4) {
                {
                this.state = 170;
                this.match(PplParser.T__3);
                this.state = 171;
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
            this.state = 174;
            this.match(PplParser.T__4);
            this.state = 175;
            this.identifier();
            this.state = 176;
            this.match(PplParser.T__5);
            this.state = 177;
            this.codesystemId();
            this.state = 180;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 4) {
                {
                this.state = 178;
                this.match(PplParser.T__3);
                this.state = 179;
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
            this.state = 182;
            this.match(PplParser.T__6);
            this.state = 183;
            this.identifier();
            this.state = 184;
            this.match(PplParser.T__5);
            this.state = 185;
            this.valuesetId();
            this.state = 188;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 4) {
                {
                this.state = 186;
                this.match(PplParser.T__3);
                this.state = 187;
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
            this.state = 190;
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
            this.state = 192;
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
            this.state = 194;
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
            this.state = 196;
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
            this.state = 198;
            this.match(PplParser.T__7);
            this.state = 199;
            this.identifier();
            this.state = 200;
            this.match(PplParser.T__5);
            this.state = 201;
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
            this.state = 208;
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

                this.state = 204;
                this.expressionTerm(0);
                }
                break;
            case PplParser.T__8:
                {
                localContext = new NotExpressionContext(localContext);
                this.context = localContext;
                previousContext = localContext;
                this.state = 205;
                this.match(PplParser.T__8);
                this.state = 206;
                this.expression(6);
                }
                break;
            case PplParser.T__85:
                {
                localContext = new UndecidedExpressionContext(localContext);
                this.context = localContext;
                previousContext = localContext;
                this.state = 207;
                this.undecidedReference();
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
            this.context!.stop = this.tokenStream.LT(-1);
            this.state = 224;
            this.errorHandler.sync(this);
            alternative = this.interpreter.adaptivePredict(this.tokenStream, 15, this.context);
            while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                if (alternative === 1) {
                    if (this.parseListeners != null) {
                        this.triggerExitRuleEvent();
                    }
                    previousContext = localContext;
                    {
                    this.state = 222;
                    this.errorHandler.sync(this);
                    switch (this.interpreter.adaptivePredict(this.tokenStream, 14, this.context) ) {
                    case 1:
                        {
                        localContext = new InequalityExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 210;
                        if (!(this.precpred(this.context, 5))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 5)");
                        }
                        this.state = 211;
                        _la = this.tokenStream.LA(1);
                        if(!((((_la) & ~0x1F) === 0 && ((1 << _la) & 15360) !== 0))) {
                        this.errorHandler.recoverInline(this);
                        }
                        else {
                            this.errorHandler.reportMatch(this);
                            this.consume();
                        }
                        this.state = 212;
                        this.expression(6);
                        }
                        break;
                    case 2:
                        {
                        localContext = new MembershipExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 213;
                        if (!(this.precpred(this.context, 4))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 4)");
                        }
                        this.state = 214;
                        this.match(PplParser.T__13);
                        this.state = 215;
                        this.expression(5);
                        }
                        break;
                    case 3:
                        {
                        localContext = new AndExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 216;
                        if (!(this.precpred(this.context, 3))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 3)");
                        }
                        this.state = 217;
                        this.match(PplParser.T__14);
                        this.state = 218;
                        this.expression(4);
                        }
                        break;
                    case 4:
                        {
                        localContext = new OrExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 219;
                        if (!(this.precpred(this.context, 2))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 2)");
                        }
                        this.state = 220;
                        this.match(PplParser.T__15);
                        this.state = 221;
                        this.expression(3);
                        }
                        break;
                    }
                    }
                }
                this.state = 226;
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

            this.state = 228;
            this.term();
            }
            this.context!.stop = this.tokenStream.LT(-1);
            this.state = 235;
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
                    this.state = 230;
                    if (!(this.precpred(this.context, 1))) {
                        throw this.createFailedPredicateException("this.precpred(this.context, 1)");
                    }
                    this.state = 231;
                    this.match(PplParser.T__16);
                    this.state = 232;
                    this.qualifiedInvocation();
                    }
                    }
                }
                this.state = 237;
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
            this.state = 245;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
                localContext = new InvocationTermContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 238;
                this.invocation();
                }
                break;
            case PplParser.T__39:
            case PplParser.T__40:
            case PplParser.NUMBER:
                localContext = new LiteralTermContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 239;
                this.literal();
                }
                break;
            case PplParser.T__19:
                localContext = new IntervalSelectorTermContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 240;
                this.intervalSelector();
                }
                break;
            case PplParser.T__17:
                localContext = new ParenthesizedTermContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 241;
                this.match(PplParser.T__17);
                this.state = 242;
                this.expression(0);
                this.state = 243;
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
            this.state = 247;
            this.match(PplParser.T__19);
            this.state = 248;
            _la = this.tokenStream.LA(1);
            if(!(_la === 18 || _la === 21)) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            this.state = 249;
            this.expression(0);
            this.state = 250;
            this.match(PplParser.T__21);
            this.state = 251;
            this.expression(0);
            this.state = 252;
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
            this.state = 254;
            this.match(PplParser.NUMBER);
            this.state = 256;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 18, this.context) ) {
            case 1:
                {
                this.state = 255;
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
            this.state = 261;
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
                this.state = 258;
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
                this.state = 259;
                this.pluralDateTimePrecision();
                }
                break;
            case PplParser.STRING:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 260;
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
            this.state = 263;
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
            this.state = 265;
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
            this.state = 267;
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
            this.state = 269;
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
            this.state = 273;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__39:
            case PplParser.T__40:
                localContext = new BooleanLiteralContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 271;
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
                this.state = 272;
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
            this.state = 280;
            this.errorHandler.sync(this);
            alternative = this.interpreter.adaptivePredict(this.tokenStream, 21, this.context);
            while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                if (alternative === 1) {
                    {
                    {
                    this.state = 275;
                    this.qualifier();
                    this.state = 276;
                    this.match(PplParser.T__16);
                    }
                    }
                }
                this.state = 282;
                this.errorHandler.sync(this);
                alternative = this.interpreter.adaptivePredict(this.tokenStream, 21, this.context);
            }
            this.state = 283;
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
            this.state = 285;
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
            this.state = 287;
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
            this.state = 289;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 196)) & ~0x1F) === 0 && ((1 << (_la - 196)) & 7) !== 0))) {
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
            this.state = 293;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__41:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 291;
                this.citesClause();
                }
                break;
            case PplParser.T__42:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 292;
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
            this.state = 295;
            this.match(PplParser.T__41);
            this.state = 296;
            this.identifier();
            this.state = 301;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 22) {
                {
                {
                this.state = 297;
                this.match(PplParser.T__21);
                this.state = 298;
                this.identifier();
                }
                }
                this.state = 303;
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
            this.state = 304;
            this.match(PplParser.T__42);
            this.state = 305;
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
            this.state = 307;
            this.match(PplParser.T__43);
            this.state = 308;
            this.identifier();
            this.state = 309;
            this.match(PplParser.T__44);
            this.state = 310;
            this.identifier();
            this.state = 315;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 22) {
                {
                {
                this.state = 311;
                this.match(PplParser.T__21);
                this.state = 312;
                this.identifier();
                }
                }
                this.state = 317;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 318;
            this.match(PplParser.T__45);
            this.state = 332;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__46:
                {
                this.state = 319;
                this.match(PplParser.T__46);
                }
                break;
            case PplParser.T__47:
                {
                this.state = 320;
                this.match(PplParser.T__47);
                this.state = 329;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 199) {
                    {
                    this.state = 321;
                    this.expansionCode();
                    this.state = 326;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                    while (_la === 22) {
                        {
                        {
                        this.state = 322;
                        this.match(PplParser.T__21);
                        this.state = 323;
                        this.expansionCode();
                        }
                        }
                        this.state = 328;
                        this.errorHandler.sync(this);
                        _la = this.tokenStream.LA(1);
                    }
                    }
                }

                this.state = 331;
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
            this.state = 334;
            this.codeId();
            this.state = 335;
            this.match(PplParser.T__49);
            this.state = 336;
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
            this.state = 338;
            this.match(PplParser.T__44);
            this.state = 339;
            this.match(PplParser.STRING);
            this.state = 340;
            this.match(PplParser.T__50);
            this.state = 341;
            this.match(PplParser.NUMBER);
            this.state = 342;
            this.match(PplParser.T__51);
            this.state = 343;
            this.match(PplParser.NUMBER);
            this.state = 347;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 9) {
                {
                {
                this.state = 344;
                this.notARule();
                }
                }
                this.state = 349;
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
            this.state = 350;
            this.match(PplParser.T__8);
            this.state = 351;
            this.match(PplParser.T__52);
            this.state = 352;
            this.match(PplParser.T__53);
            this.state = 353;
            this.match(PplParser.T__50);
            this.state = 354;
            this.match(PplParser.NUMBER);
            this.state = 355;
            this.match(PplParser.T__51);
            this.state = 356;
            this.match(PplParser.NUMBER);
            this.state = 357;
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
            this.state = 359;
            this.match(PplParser.T__54);
            this.state = 360;
            this.identifier();
            this.state = 362;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                {
                this.state = 361;
                this.citationClause();
                }
                }
                this.state = 364;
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
            this.state = 378;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__55:
                localContext = new CitationFileContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 366;
                this.match(PplParser.T__55);
                this.state = 367;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__56:
                localContext = new CitationSha256Context(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 368;
                this.match(PplParser.T__56);
                this.state = 369;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__50:
                localContext = new CitationLinesContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 370;
                this.match(PplParser.T__50);
                this.state = 371;
                this.match(PplParser.NUMBER);
                this.state = 372;
                this.match(PplParser.T__51);
                this.state = 373;
                this.match(PplParser.NUMBER);
                }
                break;
            case PplParser.T__57:
                localContext = new CitationQuoteContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 374;
                this.match(PplParser.T__57);
                this.state = 375;
                this.match(PplParser.T__58);
                this.state = 376;
                this.match(PplParser.NUMBER);
                this.state = 377;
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
            this.state = 380;
            this.match(PplParser.T__59);
            this.state = 381;
            this.identifier();
            this.state = 396;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__5:
                {
                this.state = 382;
                this.match(PplParser.T__5);
                this.state = 383;
                this.undecidedReference();
                this.state = 387;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 42 || _la === 43) {
                    {
                    {
                    this.state = 384;
                    this.annotation();
                    }
                    }
                    this.state = 389;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__41:
            case PplParser.T__42:
            case PplParser.T__60:
            case PplParser.T__61:
            case PplParser.T__62:
            case PplParser.T__63:
            case PplParser.T__64:
            case PplParser.T__65:
            case PplParser.T__66:
            case PplParser.T__68:
            case PplParser.T__69:
                {
                this.state = 392;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                do {
                    {
                    this.state = 392;
                    this.errorHandler.sync(this);
                    switch (this.tokenStream.LA(1)) {
                    case PplParser.T__60:
                    case PplParser.T__61:
                    case PplParser.T__62:
                    case PplParser.T__63:
                    case PplParser.T__64:
                    case PplParser.T__65:
                    case PplParser.T__66:
                    case PplParser.T__68:
                    case PplParser.T__69:
                        {
                        this.state = 390;
                        this.evidenceClause();
                        }
                        break;
                    case PplParser.T__41:
                    case PplParser.T__42:
                        {
                        this.state = 391;
                        this.annotation();
                        }
                        break;
                    default:
                        throw new antlr.NoViableAltException(this);
                    }
                    }
                    this.state = 394;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                } while (((((_la - 42)) & ~0x1F) === 0 && ((1 << (_la - 42)) & 469237763) !== 0));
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
    public evidenceClause(): EvidenceClauseContext {
        let localContext = new EvidenceClauseContext(this.context, this.state);
        this.enterRule(localContext, 70, PplParser.RULE_evidenceClause);
        let _la: number;
        try {
            this.state = 452;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__60:
                localContext = new EvidencePolicyContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 398;
                this.match(PplParser.T__60);
                this.state = 399;
                this.match(PplParser.STRING);
                this.state = 400;
                this.match(PplParser.T__3);
                this.state = 401;
                this.versionSpecifier();
                }
                break;
            case PplParser.T__61:
                localContext = new EvidenceRecordsContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 402;
                this.match(PplParser.T__61);
                this.state = 403;
                this.match(PplParser.STRING);
                this.state = 404;
                this.match(PplParser.T__3);
                this.state = 405;
                this.versionSpecifier();
                }
                break;
            case PplParser.T__62:
                localContext = new EvidenceSourcesContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 406;
                this.match(PplParser.T__62);
                this.state = 407;
                this.match(PplParser.STRING);
                this.state = 412;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 22) {
                    {
                    {
                    this.state = 408;
                    this.match(PplParser.T__21);
                    this.state = 409;
                    this.match(PplParser.STRING);
                    }
                    }
                    this.state = 414;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__63:
                localContext = new EvidenceConceptContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 415;
                this.match(PplParser.T__63);
                this.state = 416;
                this.match(PplParser.T__13);
                this.state = 417;
                this.identifier();
                }
                break;
            case PplParser.T__64:
                localContext = new EvidenceCorrectionsContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 418;
                this.match(PplParser.T__64);
                this.state = 419;
                this.match(PplParser.STRING);
                this.state = 420;
                this.match(PplParser.T__3);
                this.state = 421;
                this.versionSpecifier();
                }
                break;
            case PplParser.T__65:
                localContext = new EvidenceAdmitContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 422;
                this.match(PplParser.T__65);
                this.state = 423;
                this.admitRule();
                this.state = 428;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 22) {
                    {
                    {
                    this.state = 424;
                    this.match(PplParser.T__21);
                    this.state = 425;
                    this.admitRule();
                    }
                    }
                    this.state = 430;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__66:
                localContext = new EvidenceEstablishedContext(localContext);
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 431;
                this.match(PplParser.T__66);
                this.state = 432;
                this.match(PplParser.T__67);
                this.state = 433;
                this.criterion();
                }
                break;
            case PplParser.T__68:
                localContext = new EvidenceRefutedContext(localContext);
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 434;
                this.match(PplParser.T__68);
                this.state = 435;
                this.match(PplParser.T__67);
                this.state = 436;
                this.criterion();
                }
                break;
            case PplParser.T__69:
                localContext = new EvidenceAskContext(localContext);
                this.enterOuterAlt(localContext, 9);
                {
                this.state = 437;
                this.match(PplParser.T__69);
                this.state = 438;
                this.match(PplParser.T__70);
                this.state = 439;
                this.match(PplParser.STRING);
                this.state = 440;
                this.match(PplParser.T__71);
                this.state = 441;
                this.match(PplParser.STRING);
                this.state = 446;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 22) {
                    {
                    {
                    this.state = 442;
                    this.match(PplParser.T__21);
                    this.state = 443;
                    this.match(PplParser.STRING);
                    }
                    }
                    this.state = 448;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 450;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 79) {
                    {
                    this.state = 449;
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
    public admitRule(): AdmitRuleContext {
        let localContext = new AdmitRuleContext(this.context, this.state);
        this.enterRule(localContext, 72, PplParser.RULE_admitRule);
        let _la: number;
        try {
            let alternative: number;
            this.state = 470;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__72:
                localContext = new AdmitEpisodeContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 454;
                this.match(PplParser.T__72);
                this.state = 455;
                this.match(PplParser.T__73);
                }
                break;
            case PplParser.T__74:
                localContext = new AdmitEncounterContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 456;
                this.match(PplParser.T__74);
                this.state = 457;
                _la = this.tokenStream.LA(1);
                if(!(_la === 74 || _la === 76)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                break;
            case PplParser.T__76:
                localContext = new AdmitKindContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 458;
                this.match(PplParser.T__76);
                this.state = 468;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__46:
                    {
                    this.state = 459;
                    this.match(PplParser.T__46);
                    }
                    break;
                case PplParser.STRING:
                    {
                    this.state = 460;
                    this.match(PplParser.STRING);
                    this.state = 465;
                    this.errorHandler.sync(this);
                    alternative = this.interpreter.adaptivePredict(this.tokenStream, 40, this.context);
                    while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                        if (alternative === 1) {
                            {
                            {
                            this.state = 461;
                            this.match(PplParser.T__21);
                            this.state = 462;
                            this.match(PplParser.STRING);
                            }
                            }
                        }
                        this.state = 467;
                        this.errorHandler.sync(this);
                        alternative = this.interpreter.adaptivePredict(this.tokenStream, 40, this.context);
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
        this.enterRule(localContext, 74, PplParser.RULE_criterion);
        try {
            this.state = 477;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 472;
                this.identifier();
                this.state = 473;
                this.match(PplParser.T__77);
                this.state = 474;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__85:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 476;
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
        this.enterRule(localContext, 76, PplParser.RULE_settlesClause);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 479;
            this.match(PplParser.T__78);
            this.state = 480;
            this.settledCause();
            this.state = 485;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 22) {
                {
                {
                this.state = 481;
                this.match(PplParser.T__21);
                this.state = 482;
                this.settledCause();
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
    public settledCause(): SettledCauseContext {
        let localContext = new SettledCauseContext(this.context, this.state);
        this.enterRule(localContext, 78, PplParser.RULE_settledCause);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 488;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 80)) & ~0x1F) === 0 && ((1 << (_la - 80)) & 31) !== 0))) {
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
        this.enterRule(localContext, 80, PplParser.RULE_applicabilityDeclaration);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 490;
            this.match(PplParser.T__84);
            this.state = 491;
            this.identifier();
            this.state = 492;
            this.match(PplParser.T__5);
            this.state = 493;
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
        this.enterRule(localContext, 82, PplParser.RULE_undecidedDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 495;
            this.match(PplParser.T__85);
            this.state = 496;
            this.identifier();
            this.state = 497;
            this.match(PplParser.T__5);
            this.state = 498;
            this.undecidedType();
            this.state = 502;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                this.state = 502;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__86:
                    {
                    this.state = 499;
                    this.match(PplParser.T__86);
                    this.state = 500;
                    this.match(PplParser.STRING);
                    }
                    break;
                case PplParser.T__41:
                case PplParser.T__42:
                    {
                    this.state = 501;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 504;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            } while (_la === 42 || _la === 43 || _la === 87);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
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
        this.enterRule(localContext, 84, PplParser.RULE_undecidedType);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 506;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 88)) & ~0x1F) === 0 && ((1 << (_la - 88)) & 31) !== 0))) {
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
        this.enterRule(localContext, 86, PplParser.RULE_undecidedReference);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 508;
            this.match(PplParser.T__85);
            this.state = 509;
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
        this.enterRule(localContext, 88, PplParser.RULE_findingDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 511;
            this.match(PplParser.T__92);
            this.state = 512;
            this.identifier();
            this.state = 513;
            this.match(PplParser.T__5);
            this.state = 514;
            this.expression(0);
            this.state = 517;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                this.state = 517;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__93:
                case PplParser.T__94:
                case PplParser.T__95:
                    {
                    this.state = 515;
                    this.findingClause();
                    }
                    break;
                case PplParser.T__41:
                case PplParser.T__42:
                    {
                    this.state = 516;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 519;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            } while (_la === 42 || _la === 43 || ((((_la - 94)) & ~0x1F) === 0 && ((1 << (_la - 94)) & 7) !== 0));
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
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
        this.enterRule(localContext, 90, PplParser.RULE_findingClause);
        try {
            this.state = 527;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__93:
                localContext = new FindingLabelContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 521;
                this.match(PplParser.T__93);
                this.state = 522;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__94:
                localContext = new FindingHeadingContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 523;
                this.match(PplParser.T__94);
                this.state = 524;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__95:
                localContext = new FindingUrgencyContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 525;
                this.match(PplParser.T__95);
                this.state = 526;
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
        this.enterRule(localContext, 92, PplParser.RULE_recommendationDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 529;
            this.match(PplParser.T__96);
            this.state = 530;
            this.identifier();
            this.state = 533;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                this.state = 533;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__97:
                case PplParser.T__99:
                case PplParser.T__100:
                case PplParser.T__101:
                case PplParser.T__102:
                case PplParser.T__103:
                    {
                    this.state = 531;
                    this.recommendationClause();
                    }
                    break;
                case PplParser.T__41:
                case PplParser.T__42:
                    {
                    this.state = 532;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 535;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            } while (_la === 42 || _la === 43 || ((((_la - 98)) & ~0x1F) === 0 && ((1 << (_la - 98)) & 125) !== 0));
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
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
        this.enterRule(localContext, 94, PplParser.RULE_recommendationClause);
        try {
            this.state = 557;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__97:
                localContext = new RecommendationActionContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 537;
                this.match(PplParser.T__97);
                this.state = 538;
                this.match(PplParser.T__98);
                this.state = 539;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__99:
                localContext = new RecommendationIndicatedContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 540;
                this.match(PplParser.T__99);
                this.state = 541;
                this.match(PplParser.T__67);
                this.state = 542;
                this.expression(0);
                }
                break;
            case PplParser.T__100:
                localContext = new RecommendationRequiresContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 543;
                this.match(PplParser.T__100);
                this.state = 544;
                this.conditionList();
                }
                break;
            case PplParser.T__101:
                localContext = new RecommendationExcludedContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 545;
                this.match(PplParser.T__101);
                this.state = 546;
                this.match(PplParser.T__67);
                this.state = 547;
                this.conditionList();
                }
                break;
            case PplParser.T__102:
                localContext = new RecommendationSafetyContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 548;
                this.match(PplParser.T__102);
                this.state = 553;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.STRING:
                    {
                    this.state = 549;
                    this.match(PplParser.STRING);
                    this.state = 550;
                    this.match(PplParser.T__3);
                    this.state = 551;
                    this.versionSpecifier();
                    }
                    break;
                case PplParser.T__85:
                    {
                    this.state = 552;
                    this.undecidedReference();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                break;
            case PplParser.T__103:
                localContext = new RecommendationReviewContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 555;
                this.match(PplParser.T__103);
                this.state = 556;
                this.match(PplParser.T__70);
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
        this.enterRule(localContext, 96, PplParser.RULE_conditionList);
        let _la: number;
        try {
            this.state = 571;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 55, this.context) ) {
            case 1:
                localContext = new NoConditionsContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 559;
                this.match(PplParser.T__46);
                }
                break;
            case 2:
                localContext = new UndecidedConditionsContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 560;
                this.match(PplParser.T__85);
                this.state = 561;
                this.match(PplParser.T__104);
                this.state = 562;
                this.identifier();
                }
                break;
            case 3:
                localContext = new SomeConditionsContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 563;
                this.expression(0);
                this.state = 568;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 22) {
                    {
                    {
                    this.state = 564;
                    this.match(PplParser.T__21);
                    this.state = 565;
                    this.expression(0);
                    }
                    }
                    this.state = 570;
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
        this.enterRule(localContext, 98, PplParser.RULE_reservedWord);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 573;
            _la = this.tokenStream.LA(1);
            if(!((((_la) & ~0x1F) === 0 && ((1 << _la) & 4279353856) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 1311743) !== 0) || _la === 68 || _la === 74 || ((((_la - 106)) & ~0x1F) === 0 && ((1 << (_la - 106)) & 4294967295) !== 0) || ((((_la - 138)) & ~0x1F) === 0 && ((1 << (_la - 138)) & 4095) !== 0))) {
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
        this.enterRule(localContext, 100, PplParser.RULE_keywordIdentifier);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 575;
            _la = this.tokenStream.LA(1);
            if(!((((_la) & ~0x1F) === 0 && ((1 << _la) & 440) !== 0) || _la === 64 || ((((_la - 150)) & ~0x1F) === 0 && ((1 << (_la - 150)) & 4294967295) !== 0) || ((((_la - 182)) & ~0x1F) === 0 && ((1 << (_la - 182)) & 16383) !== 0))) {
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
        4,1,203,578,2,0,7,0,2,1,7,1,2,2,7,2,2,3,7,3,2,4,7,4,2,5,7,5,2,6,
        7,6,2,7,7,7,2,8,7,8,2,9,7,9,2,10,7,10,2,11,7,11,2,12,7,12,2,13,7,
        13,2,14,7,14,2,15,7,15,2,16,7,16,2,17,7,17,2,18,7,18,2,19,7,19,2,
        20,7,20,2,21,7,21,2,22,7,22,2,23,7,23,2,24,7,24,2,25,7,25,2,26,7,
        26,2,27,7,27,2,28,7,28,2,29,7,29,2,30,7,30,2,31,7,31,2,32,7,32,2,
        33,7,33,2,34,7,34,2,35,7,35,2,36,7,36,2,37,7,37,2,38,7,38,2,39,7,
        39,2,40,7,40,2,41,7,41,2,42,7,42,2,43,7,43,2,44,7,44,2,45,7,45,2,
        46,7,46,2,47,7,47,2,48,7,48,2,49,7,49,2,50,7,50,1,0,1,0,1,0,1,0,
        3,0,107,8,0,1,0,3,0,110,8,0,1,0,5,0,113,8,0,10,0,12,0,116,9,0,1,
        0,1,0,1,1,1,1,5,1,122,8,1,10,1,12,1,125,9,1,1,1,1,1,5,1,129,8,1,
        10,1,12,1,132,9,1,1,1,1,1,5,1,136,8,1,10,1,12,1,139,9,1,1,1,1,1,
        5,1,143,8,1,10,1,12,1,146,9,1,1,1,1,1,1,1,5,1,151,8,1,10,1,12,1,
        154,9,1,1,1,1,1,5,1,158,8,1,10,1,12,1,161,9,1,1,1,1,1,1,1,1,1,3,
        1,167,8,1,1,2,1,2,1,2,1,2,3,2,173,8,2,1,3,1,3,1,3,1,3,1,3,1,3,3,
        3,181,8,3,1,4,1,4,1,4,1,4,1,4,1,4,3,4,189,8,4,1,5,1,5,1,6,1,6,1,
        7,1,7,1,8,1,8,1,9,1,9,1,9,1,9,1,9,1,10,1,10,1,10,1,10,1,10,3,10,
        209,8,10,1,10,1,10,1,10,1,10,1,10,1,10,1,10,1,10,1,10,1,10,1,10,
        1,10,5,10,223,8,10,10,10,12,10,226,9,10,1,11,1,11,1,11,1,11,1,11,
        1,11,5,11,234,8,11,10,11,12,11,237,9,11,1,12,1,12,1,12,1,12,1,12,
        1,12,1,12,3,12,246,8,12,1,13,1,13,1,13,1,13,1,13,1,13,1,13,1,14,
        1,14,3,14,257,8,14,1,15,1,15,1,15,3,15,262,8,15,1,16,1,16,1,17,1,
        17,1,18,1,18,1,19,1,19,1,20,1,20,3,20,274,8,20,1,21,1,21,1,21,5,
        21,279,8,21,10,21,12,21,282,9,21,1,21,1,21,1,22,1,22,1,23,1,23,1,
        24,1,24,1,25,1,25,3,25,294,8,25,1,26,1,26,1,26,1,26,5,26,300,8,26,
        10,26,12,26,303,9,26,1,27,1,27,1,27,1,28,1,28,1,28,1,28,1,28,1,28,
        5,28,314,8,28,10,28,12,28,317,9,28,1,28,1,28,1,28,1,28,1,28,1,28,
        5,28,325,8,28,10,28,12,28,328,9,28,3,28,330,8,28,1,28,3,28,333,8,
        28,1,29,1,29,1,29,1,29,1,30,1,30,1,30,1,30,1,30,1,30,1,30,5,30,346,
        8,30,10,30,12,30,349,9,30,1,31,1,31,1,31,1,31,1,31,1,31,1,31,1,31,
        1,31,1,32,1,32,1,32,4,32,363,8,32,11,32,12,32,364,1,33,1,33,1,33,
        1,33,1,33,1,33,1,33,1,33,1,33,1,33,1,33,1,33,3,33,379,8,33,1,34,
        1,34,1,34,1,34,1,34,5,34,386,8,34,10,34,12,34,389,9,34,1,34,1,34,
        4,34,393,8,34,11,34,12,34,394,3,34,397,8,34,1,35,1,35,1,35,1,35,
        1,35,1,35,1,35,1,35,1,35,1,35,1,35,1,35,5,35,411,8,35,10,35,12,35,
        414,9,35,1,35,1,35,1,35,1,35,1,35,1,35,1,35,1,35,1,35,1,35,1,35,
        5,35,427,8,35,10,35,12,35,430,9,35,1,35,1,35,1,35,1,35,1,35,1,35,
        1,35,1,35,1,35,1,35,1,35,1,35,1,35,5,35,445,8,35,10,35,12,35,448,
        9,35,1,35,3,35,451,8,35,3,35,453,8,35,1,36,1,36,1,36,1,36,1,36,1,
        36,1,36,1,36,1,36,5,36,464,8,36,10,36,12,36,467,9,36,3,36,469,8,
        36,3,36,471,8,36,1,37,1,37,1,37,1,37,1,37,3,37,478,8,37,1,38,1,38,
        1,38,1,38,5,38,484,8,38,10,38,12,38,487,9,38,1,39,1,39,1,40,1,40,
        1,40,1,40,1,40,1,41,1,41,1,41,1,41,1,41,1,41,1,41,4,41,503,8,41,
        11,41,12,41,504,1,42,1,42,1,43,1,43,1,43,1,44,1,44,1,44,1,44,1,44,
        1,44,4,44,518,8,44,11,44,12,44,519,1,45,1,45,1,45,1,45,1,45,1,45,
        3,45,528,8,45,1,46,1,46,1,46,1,46,4,46,534,8,46,11,46,12,46,535,
        1,47,1,47,1,47,1,47,1,47,1,47,1,47,1,47,1,47,1,47,1,47,1,47,1,47,
        1,47,1,47,1,47,3,47,554,8,47,1,47,1,47,3,47,558,8,47,1,48,1,48,1,
        48,1,48,1,48,1,48,1,48,5,48,567,8,48,10,48,12,48,570,9,48,3,48,572,
        8,48,1,49,1,49,1,50,1,50,1,50,0,2,20,22,51,0,2,4,6,8,10,12,14,16,
        18,20,22,24,26,28,30,32,34,36,38,40,42,44,46,48,50,52,54,56,58,60,
        62,64,66,68,70,72,74,76,78,80,82,84,86,88,90,92,94,96,98,100,0,12,
        1,0,10,13,2,0,18,18,21,21,2,0,19,19,23,23,1,0,24,31,1,0,32,39,1,
        0,40,41,1,0,196,198,2,0,74,74,76,76,1,0,80,84,1,0,88,92,9,0,9,9,
        14,16,20,20,24,41,50,50,52,52,68,68,74,74,106,149,4,0,3,5,7,8,64,
        64,150,195,613,0,102,1,0,0,0,2,166,1,0,0,0,4,168,1,0,0,0,6,174,1,
        0,0,0,8,182,1,0,0,0,10,190,1,0,0,0,12,192,1,0,0,0,14,194,1,0,0,0,
        16,196,1,0,0,0,18,198,1,0,0,0,20,208,1,0,0,0,22,227,1,0,0,0,24,245,
        1,0,0,0,26,247,1,0,0,0,28,254,1,0,0,0,30,261,1,0,0,0,32,263,1,0,
        0,0,34,265,1,0,0,0,36,267,1,0,0,0,38,269,1,0,0,0,40,273,1,0,0,0,
        42,280,1,0,0,0,44,285,1,0,0,0,46,287,1,0,0,0,48,289,1,0,0,0,50,293,
        1,0,0,0,52,295,1,0,0,0,54,304,1,0,0,0,56,307,1,0,0,0,58,334,1,0,
        0,0,60,338,1,0,0,0,62,350,1,0,0,0,64,359,1,0,0,0,66,378,1,0,0,0,
        68,380,1,0,0,0,70,452,1,0,0,0,72,470,1,0,0,0,74,477,1,0,0,0,76,479,
        1,0,0,0,78,488,1,0,0,0,80,490,1,0,0,0,82,495,1,0,0,0,84,506,1,0,
        0,0,86,508,1,0,0,0,88,511,1,0,0,0,90,527,1,0,0,0,92,529,1,0,0,0,
        94,557,1,0,0,0,96,571,1,0,0,0,98,573,1,0,0,0,100,575,1,0,0,0,102,
        103,5,1,0,0,103,104,5,200,0,0,104,106,3,4,2,0,105,107,5,2,0,0,106,
        105,1,0,0,0,106,107,1,0,0,0,107,109,1,0,0,0,108,110,3,54,27,0,109,
        108,1,0,0,0,109,110,1,0,0,0,110,114,1,0,0,0,111,113,3,2,1,0,112,
        111,1,0,0,0,113,116,1,0,0,0,114,112,1,0,0,0,114,115,1,0,0,0,115,
        117,1,0,0,0,116,114,1,0,0,0,117,118,5,0,0,1,118,1,1,0,0,0,119,123,
        3,6,3,0,120,122,3,50,25,0,121,120,1,0,0,0,122,125,1,0,0,0,123,121,
        1,0,0,0,123,124,1,0,0,0,124,167,1,0,0,0,125,123,1,0,0,0,126,130,
        3,8,4,0,127,129,3,50,25,0,128,127,1,0,0,0,129,132,1,0,0,0,130,128,
        1,0,0,0,130,131,1,0,0,0,131,167,1,0,0,0,132,130,1,0,0,0,133,137,
        3,56,28,0,134,136,3,50,25,0,135,134,1,0,0,0,136,139,1,0,0,0,137,
        135,1,0,0,0,137,138,1,0,0,0,138,167,1,0,0,0,139,137,1,0,0,0,140,
        144,3,64,32,0,141,143,3,50,25,0,142,141,1,0,0,0,143,146,1,0,0,0,
        144,142,1,0,0,0,144,145,1,0,0,0,145,167,1,0,0,0,146,144,1,0,0,0,
        147,167,3,68,34,0,148,152,3,80,40,0,149,151,3,50,25,0,150,149,1,
        0,0,0,151,154,1,0,0,0,152,150,1,0,0,0,152,153,1,0,0,0,153,167,1,
        0,0,0,154,152,1,0,0,0,155,159,3,18,9,0,156,158,3,50,25,0,157,156,
        1,0,0,0,158,161,1,0,0,0,159,157,1,0,0,0,159,160,1,0,0,0,160,167,
        1,0,0,0,161,159,1,0,0,0,162,167,3,82,41,0,163,167,3,88,44,0,164,
        167,3,92,46,0,165,167,3,60,30,0,166,119,1,0,0,0,166,126,1,0,0,0,
        166,133,1,0,0,0,166,140,1,0,0,0,166,147,1,0,0,0,166,148,1,0,0,0,
        166,155,1,0,0,0,166,162,1,0,0,0,166,163,1,0,0,0,166,164,1,0,0,0,
        166,165,1,0,0,0,167,3,1,0,0,0,168,169,5,3,0,0,169,172,3,42,21,0,
        170,171,5,4,0,0,171,173,3,14,7,0,172,170,1,0,0,0,172,173,1,0,0,0,
        173,5,1,0,0,0,174,175,5,5,0,0,175,176,3,48,24,0,176,177,5,6,0,0,
        177,180,3,10,5,0,178,179,5,4,0,0,179,181,3,14,7,0,180,178,1,0,0,
        0,180,181,1,0,0,0,181,7,1,0,0,0,182,183,5,7,0,0,183,184,3,48,24,
        0,184,185,5,6,0,0,185,188,3,12,6,0,186,187,5,4,0,0,187,189,3,14,
        7,0,188,186,1,0,0,0,188,189,1,0,0,0,189,9,1,0,0,0,190,191,5,199,
        0,0,191,11,1,0,0,0,192,193,5,199,0,0,193,13,1,0,0,0,194,195,5,199,
        0,0,195,15,1,0,0,0,196,197,5,199,0,0,197,17,1,0,0,0,198,199,5,8,
        0,0,199,200,3,48,24,0,200,201,5,6,0,0,201,202,3,20,10,0,202,19,1,
        0,0,0,203,204,6,10,-1,0,204,209,3,22,11,0,205,206,5,9,0,0,206,209,
        3,20,10,6,207,209,3,86,43,0,208,203,1,0,0,0,208,205,1,0,0,0,208,
        207,1,0,0,0,209,224,1,0,0,0,210,211,10,5,0,0,211,212,7,0,0,0,212,
        223,3,20,10,6,213,214,10,4,0,0,214,215,5,14,0,0,215,223,3,20,10,
        5,216,217,10,3,0,0,217,218,5,15,0,0,218,223,3,20,10,4,219,220,10,
        2,0,0,220,221,5,16,0,0,221,223,3,20,10,3,222,210,1,0,0,0,222,213,
        1,0,0,0,222,216,1,0,0,0,222,219,1,0,0,0,223,226,1,0,0,0,224,222,
        1,0,0,0,224,225,1,0,0,0,225,21,1,0,0,0,226,224,1,0,0,0,227,228,6,
        11,-1,0,228,229,3,24,12,0,229,235,1,0,0,0,230,231,10,1,0,0,231,232,
        5,17,0,0,232,234,3,36,18,0,233,230,1,0,0,0,234,237,1,0,0,0,235,233,
        1,0,0,0,235,236,1,0,0,0,236,23,1,0,0,0,237,235,1,0,0,0,238,246,3,
        38,19,0,239,246,3,40,20,0,240,246,3,26,13,0,241,242,5,18,0,0,242,
        243,3,20,10,0,243,244,5,19,0,0,244,246,1,0,0,0,245,238,1,0,0,0,245,
        239,1,0,0,0,245,240,1,0,0,0,245,241,1,0,0,0,246,25,1,0,0,0,247,248,
        5,20,0,0,248,249,7,1,0,0,249,250,3,20,10,0,250,251,5,22,0,0,251,
        252,3,20,10,0,252,253,7,2,0,0,253,27,1,0,0,0,254,256,5,200,0,0,255,
        257,3,30,15,0,256,255,1,0,0,0,256,257,1,0,0,0,257,29,1,0,0,0,258,
        262,3,32,16,0,259,262,3,34,17,0,260,262,5,199,0,0,261,258,1,0,0,
        0,261,259,1,0,0,0,261,260,1,0,0,0,262,31,1,0,0,0,263,264,7,3,0,0,
        264,33,1,0,0,0,265,266,7,4,0,0,266,35,1,0,0,0,267,268,3,46,23,0,
        268,37,1,0,0,0,269,270,3,46,23,0,270,39,1,0,0,0,271,274,7,5,0,0,
        272,274,3,28,14,0,273,271,1,0,0,0,273,272,1,0,0,0,274,41,1,0,0,0,
        275,276,3,44,22,0,276,277,5,17,0,0,277,279,1,0,0,0,278,275,1,0,0,
        0,279,282,1,0,0,0,280,278,1,0,0,0,280,281,1,0,0,0,281,283,1,0,0,
        0,282,280,1,0,0,0,283,284,3,48,24,0,284,43,1,0,0,0,285,286,3,48,
        24,0,286,45,1,0,0,0,287,288,3,48,24,0,288,47,1,0,0,0,289,290,7,6,
        0,0,290,49,1,0,0,0,291,294,3,52,26,0,292,294,3,54,27,0,293,291,1,
        0,0,0,293,292,1,0,0,0,294,51,1,0,0,0,295,296,5,42,0,0,296,301,3,
        48,24,0,297,298,5,22,0,0,298,300,3,48,24,0,299,297,1,0,0,0,300,303,
        1,0,0,0,301,299,1,0,0,0,301,302,1,0,0,0,302,53,1,0,0,0,303,301,1,
        0,0,0,304,305,5,43,0,0,305,306,5,199,0,0,306,55,1,0,0,0,307,308,
        5,44,0,0,308,309,3,48,24,0,309,310,5,45,0,0,310,315,3,48,24,0,311,
        312,5,22,0,0,312,314,3,48,24,0,313,311,1,0,0,0,314,317,1,0,0,0,315,
        313,1,0,0,0,315,316,1,0,0,0,316,318,1,0,0,0,317,315,1,0,0,0,318,
        332,5,46,0,0,319,333,5,47,0,0,320,329,5,48,0,0,321,326,3,58,29,0,
        322,323,5,22,0,0,323,325,3,58,29,0,324,322,1,0,0,0,325,328,1,0,0,
        0,326,324,1,0,0,0,326,327,1,0,0,0,327,330,1,0,0,0,328,326,1,0,0,
        0,329,321,1,0,0,0,329,330,1,0,0,0,330,331,1,0,0,0,331,333,5,49,0,
        0,332,319,1,0,0,0,332,320,1,0,0,0,333,57,1,0,0,0,334,335,3,16,8,
        0,335,336,5,50,0,0,336,337,3,48,24,0,337,59,1,0,0,0,338,339,5,45,
        0,0,339,340,5,199,0,0,340,341,5,51,0,0,341,342,5,200,0,0,342,343,
        5,52,0,0,343,347,5,200,0,0,344,346,3,62,31,0,345,344,1,0,0,0,346,
        349,1,0,0,0,347,345,1,0,0,0,347,348,1,0,0,0,348,61,1,0,0,0,349,347,
        1,0,0,0,350,351,5,9,0,0,351,352,5,53,0,0,352,353,5,54,0,0,353,354,
        5,51,0,0,354,355,5,200,0,0,355,356,5,52,0,0,356,357,5,200,0,0,357,
        358,5,199,0,0,358,63,1,0,0,0,359,360,5,55,0,0,360,362,3,48,24,0,
        361,363,3,66,33,0,362,361,1,0,0,0,363,364,1,0,0,0,364,362,1,0,0,
        0,364,365,1,0,0,0,365,65,1,0,0,0,366,367,5,56,0,0,367,379,5,199,
        0,0,368,369,5,57,0,0,369,379,5,199,0,0,370,371,5,51,0,0,371,372,
        5,200,0,0,372,373,5,52,0,0,373,379,5,200,0,0,374,375,5,58,0,0,375,
        376,5,59,0,0,376,377,5,200,0,0,377,379,5,199,0,0,378,366,1,0,0,0,
        378,368,1,0,0,0,378,370,1,0,0,0,378,374,1,0,0,0,379,67,1,0,0,0,380,
        381,5,60,0,0,381,396,3,48,24,0,382,383,5,6,0,0,383,387,3,86,43,0,
        384,386,3,50,25,0,385,384,1,0,0,0,386,389,1,0,0,0,387,385,1,0,0,
        0,387,388,1,0,0,0,388,397,1,0,0,0,389,387,1,0,0,0,390,393,3,70,35,
        0,391,393,3,50,25,0,392,390,1,0,0,0,392,391,1,0,0,0,393,394,1,0,
        0,0,394,392,1,0,0,0,394,395,1,0,0,0,395,397,1,0,0,0,396,382,1,0,
        0,0,396,392,1,0,0,0,397,69,1,0,0,0,398,399,5,61,0,0,399,400,5,199,
        0,0,400,401,5,4,0,0,401,453,3,14,7,0,402,403,5,62,0,0,403,404,5,
        199,0,0,404,405,5,4,0,0,405,453,3,14,7,0,406,407,5,63,0,0,407,412,
        5,199,0,0,408,409,5,22,0,0,409,411,5,199,0,0,410,408,1,0,0,0,411,
        414,1,0,0,0,412,410,1,0,0,0,412,413,1,0,0,0,413,453,1,0,0,0,414,
        412,1,0,0,0,415,416,5,64,0,0,416,417,5,14,0,0,417,453,3,48,24,0,
        418,419,5,65,0,0,419,420,5,199,0,0,420,421,5,4,0,0,421,453,3,14,
        7,0,422,423,5,66,0,0,423,428,3,72,36,0,424,425,5,22,0,0,425,427,
        3,72,36,0,426,424,1,0,0,0,427,430,1,0,0,0,428,426,1,0,0,0,428,429,
        1,0,0,0,429,453,1,0,0,0,430,428,1,0,0,0,431,432,5,67,0,0,432,433,
        5,68,0,0,433,453,3,74,37,0,434,435,5,69,0,0,435,436,5,68,0,0,436,
        453,3,74,37,0,437,438,5,70,0,0,438,439,5,71,0,0,439,440,5,199,0,
        0,440,441,5,72,0,0,441,446,5,199,0,0,442,443,5,22,0,0,443,445,5,
        199,0,0,444,442,1,0,0,0,445,448,1,0,0,0,446,444,1,0,0,0,446,447,
        1,0,0,0,447,450,1,0,0,0,448,446,1,0,0,0,449,451,3,76,38,0,450,449,
        1,0,0,0,450,451,1,0,0,0,451,453,1,0,0,0,452,398,1,0,0,0,452,402,
        1,0,0,0,452,406,1,0,0,0,452,415,1,0,0,0,452,418,1,0,0,0,452,422,
        1,0,0,0,452,431,1,0,0,0,452,434,1,0,0,0,452,437,1,0,0,0,453,71,1,
        0,0,0,454,455,5,73,0,0,455,471,5,74,0,0,456,457,5,75,0,0,457,471,
        7,7,0,0,458,468,5,77,0,0,459,469,5,47,0,0,460,465,5,199,0,0,461,
        462,5,22,0,0,462,464,5,199,0,0,463,461,1,0,0,0,464,467,1,0,0,0,465,
        463,1,0,0,0,465,466,1,0,0,0,466,469,1,0,0,0,467,465,1,0,0,0,468,
        459,1,0,0,0,468,460,1,0,0,0,469,471,1,0,0,0,470,454,1,0,0,0,470,
        456,1,0,0,0,470,458,1,0,0,0,471,73,1,0,0,0,472,473,3,48,24,0,473,
        474,5,78,0,0,474,475,5,199,0,0,475,478,1,0,0,0,476,478,3,86,43,0,
        477,472,1,0,0,0,477,476,1,0,0,0,478,75,1,0,0,0,479,480,5,79,0,0,
        480,485,3,78,39,0,481,482,5,22,0,0,482,484,3,78,39,0,483,481,1,0,
        0,0,484,487,1,0,0,0,485,483,1,0,0,0,485,486,1,0,0,0,486,77,1,0,0,
        0,487,485,1,0,0,0,488,489,7,8,0,0,489,79,1,0,0,0,490,491,5,85,0,
        0,491,492,3,48,24,0,492,493,5,6,0,0,493,494,3,20,10,0,494,81,1,0,
        0,0,495,496,5,86,0,0,496,497,3,48,24,0,497,498,5,6,0,0,498,502,3,
        84,42,0,499,500,5,87,0,0,500,503,5,199,0,0,501,503,3,50,25,0,502,
        499,1,0,0,0,502,501,1,0,0,0,503,504,1,0,0,0,504,502,1,0,0,0,504,
        505,1,0,0,0,505,83,1,0,0,0,506,507,7,9,0,0,507,85,1,0,0,0,508,509,
        5,86,0,0,509,510,3,48,24,0,510,87,1,0,0,0,511,512,5,93,0,0,512,513,
        3,48,24,0,513,514,5,6,0,0,514,517,3,20,10,0,515,518,3,90,45,0,516,
        518,3,50,25,0,517,515,1,0,0,0,517,516,1,0,0,0,518,519,1,0,0,0,519,
        517,1,0,0,0,519,520,1,0,0,0,520,89,1,0,0,0,521,522,5,94,0,0,522,
        528,5,199,0,0,523,524,5,95,0,0,524,528,5,199,0,0,525,526,5,96,0,
        0,526,528,3,86,43,0,527,521,1,0,0,0,527,523,1,0,0,0,527,525,1,0,
        0,0,528,91,1,0,0,0,529,530,5,97,0,0,530,533,3,48,24,0,531,534,3,
        94,47,0,532,534,3,50,25,0,533,531,1,0,0,0,533,532,1,0,0,0,534,535,
        1,0,0,0,535,533,1,0,0,0,535,536,1,0,0,0,536,93,1,0,0,0,537,538,5,
        98,0,0,538,539,5,99,0,0,539,558,5,199,0,0,540,541,5,100,0,0,541,
        542,5,68,0,0,542,558,3,20,10,0,543,544,5,101,0,0,544,558,3,96,48,
        0,545,546,5,102,0,0,546,547,5,68,0,0,547,558,3,96,48,0,548,553,5,
        103,0,0,549,550,5,199,0,0,550,551,5,4,0,0,551,554,3,14,7,0,552,554,
        3,86,43,0,553,549,1,0,0,0,553,552,1,0,0,0,554,558,1,0,0,0,555,556,
        5,104,0,0,556,558,5,71,0,0,557,537,1,0,0,0,557,540,1,0,0,0,557,543,
        1,0,0,0,557,545,1,0,0,0,557,548,1,0,0,0,557,555,1,0,0,0,558,95,1,
        0,0,0,559,572,5,47,0,0,560,561,5,86,0,0,561,562,5,105,0,0,562,572,
        3,48,24,0,563,568,3,20,10,0,564,565,5,22,0,0,565,567,3,20,10,0,566,
        564,1,0,0,0,567,570,1,0,0,0,568,566,1,0,0,0,568,569,1,0,0,0,569,
        572,1,0,0,0,570,568,1,0,0,0,571,559,1,0,0,0,571,560,1,0,0,0,571,
        563,1,0,0,0,572,97,1,0,0,0,573,574,7,10,0,0,574,99,1,0,0,0,575,576,
        7,11,0,0,576,101,1,0,0,0,56,106,109,114,123,130,137,144,152,159,
        166,172,180,188,208,222,224,235,245,256,261,273,280,293,301,315,
        326,329,332,347,364,378,387,392,394,396,412,428,446,450,452,465,
        468,470,477,485,502,504,517,519,527,533,535,553,557,568,571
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
    public annotation(): AnnotationContext[];
    public annotation(i: number): AnnotationContext | null;
    public annotation(i?: number): AnnotationContext[] | AnnotationContext | null {
        if (i === undefined) {
            return this.getRuleContexts(AnnotationContext);
        }

        return this.getRuleContext(i, AnnotationContext);
    }
    public evidenceClause(): EvidenceClauseContext[];
    public evidenceClause(i: number): EvidenceClauseContext | null;
    public evidenceClause(i?: number): EvidenceClauseContext[] | EvidenceClauseContext | null {
        if (i === undefined) {
            return this.getRuleContexts(EvidenceClauseContext);
        }

        return this.getRuleContext(i, EvidenceClauseContext);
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
export class EvidencePolicyContext extends EvidenceClauseContext {
    public constructor(ctx: EvidenceClauseContext) {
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
export class EvidenceRecordsContext extends EvidenceClauseContext {
    public constructor(ctx: EvidenceClauseContext) {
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
export class EvidenceSourcesContext extends EvidenceClauseContext {
    public constructor(ctx: EvidenceClauseContext) {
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
export class EvidenceConceptContext extends EvidenceClauseContext {
    public constructor(ctx: EvidenceClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public identifier(): IdentifierContext {
        return this.getRuleContext(0, IdentifierContext)!;
    }
}
export class EvidenceCorrectionsContext extends EvidenceClauseContext {
    public constructor(ctx: EvidenceClauseContext) {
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
export class EvidenceAdmitContext extends EvidenceClauseContext {
    public constructor(ctx: EvidenceClauseContext) {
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
export class EvidenceAskContext extends EvidenceClauseContext {
    public constructor(ctx: EvidenceClauseContext) {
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
export class RecommendationIndicatedContext extends RecommendationClauseContext {
    public constructor(ctx: RecommendationClauseContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public expression(): ExpressionContext {
        return this.getRuleContext(0, ExpressionContext)!;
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
