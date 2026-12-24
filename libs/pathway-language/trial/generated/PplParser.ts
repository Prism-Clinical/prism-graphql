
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
    public static readonly IDENTIFIER = 141;
    public static readonly DELIMITEDIDENTIFIER = 142;
    public static readonly QUOTEDIDENTIFIER = 143;
    public static readonly STRING = 144;
    public static readonly NUMBER = 145;
    public static readonly WS = 146;
    public static readonly COMMENT = 147;
    public static readonly LINE_COMMENT = 148;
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
    public static readonly RULE_qualifiedInvocation = 13;
    public static readonly RULE_invocation = 14;
    public static readonly RULE_literal = 15;
    public static readonly RULE_qualifiedIdentifier = 16;
    public static readonly RULE_qualifier = 17;
    public static readonly RULE_referentialIdentifier = 18;
    public static readonly RULE_identifier = 19;
    public static readonly RULE_annotation = 20;
    public static readonly RULE_citesClause = 21;
    public static readonly RULE_rationaleClause = 22;
    public static readonly RULE_expansionDeclaration = 23;
    public static readonly RULE_expansionCode = 24;
    public static readonly RULE_citationDeclaration = 25;
    public static readonly RULE_citationClause = 26;
    public static readonly RULE_evidenceDeclaration = 27;
    public static readonly RULE_evidenceClause = 28;
    public static readonly RULE_admitRule = 29;
    public static readonly RULE_criterion = 30;
    public static readonly RULE_settlesClause = 31;
    public static readonly RULE_settledCause = 32;
    public static readonly RULE_applicabilityDeclaration = 33;
    public static readonly RULE_undecidedDeclaration = 34;
    public static readonly RULE_undecidedType = 35;
    public static readonly RULE_undecidedReference = 36;
    public static readonly RULE_findingDeclaration = 37;
    public static readonly RULE_findingClause = 38;
    public static readonly RULE_recommendationDeclaration = 39;
    public static readonly RULE_recommendationClause = 40;
    public static readonly RULE_conditionList = 41;
    public static readonly RULE_reservedWord = 42;

    public static readonly literalNames = [
        null, "'ppl'", "'nonclinical'", "'library'", "'version'", "'codesystem'", 
        "':'", "'valueset'", "'define'", "'not'", "'and'", "'or'", "'.'", 
        "'('", "')'", "'true'", "'false'", "'cites'", "','", "'rationale'", 
        "'expansion'", "'covers'", "'codes'", "'{'", "'}'", "'from'", "'citation'", 
        "'file'", "'sha256'", "'lines'", "'to'", "'quote'", "'line'", "'evidence'", 
        "'policy'", "'records'", "'sources'", "'concept'", "'in'", "'corrections'", 
        "'admit'", "'established'", "'when'", "'refuted'", "'ask'", "'clinician'", 
        "'answers'", "'episode'", "'same'", "'encounter'", "'any'", "'kind'", 
        "'none'", "'='", "'settles'", "'missing'", "'conflicting'", "'invalid'", 
        "'inadmissible'", "'indeterminate'", "'applicability'", "'undecided'", 
        "'explains'", "'Boolean'", "'Conditions'", "'Evidence'", "'Urgency'", 
        "'Safety'", "'finding'", "'label'", "'heading'", "'urgency'", "'recommendation'", 
        "'action'", "'education'", "'indicated'", "'requires'", "'excluded'", 
        "'safety'", "'review'", "'aggregate'", "'all'", "'as'", "'after'", 
        "'before'", "'between'", "'case'", "'cast'", "'Code'", "'collapse'", 
        "'Concept'", "'convert'", "'day'", "'days'", "'difference'", "'distinct'", 
        "'duration'", "'during'", "'else'", "'exists'", "'expand'", "'flatten'", 
        "'if'", "'included in'", "'is'", "'hour'", "'hours'", "'Interval'", 
        "'let'", "'List'", "'maximum'", "'millisecond'", "'milliseconds'", 
        "'minimum'", "'minute'", "'minutes'", "'month'", "'months'", "'null'", 
        "'occurs'", "'of'", "'on or'", "'or on'", "'per'", "'point'", "'properly'", 
        "'return'", "'second'", "'seconds'", "'singleton'", "'sort'", "'such that'", 
        "'then'", "'Tuple'", "'week'", "'weeks'", "'with'", "'within'", 
        "'without'", "'year'", "'years'"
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
        null, null, null, null, null, null, null, null, null, "IDENTIFIER", 
        "DELIMITEDIDENTIFIER", "QUOTEDIDENTIFIER", "STRING", "NUMBER", "WS", 
        "COMMENT", "LINE_COMMENT"
    ];
    public static readonly ruleNames = [
        "program", "statement", "libraryDefinition", "codesystemDefinition", 
        "valuesetDefinition", "codesystemId", "valuesetId", "versionSpecifier", 
        "codeId", "expressionDefinition", "expression", "expressionTerm", 
        "term", "qualifiedInvocation", "invocation", "literal", "qualifiedIdentifier", 
        "qualifier", "referentialIdentifier", "identifier", "annotation", 
        "citesClause", "rationaleClause", "expansionDeclaration", "expansionCode", 
        "citationDeclaration", "citationClause", "evidenceDeclaration", 
        "evidenceClause", "admitRule", "criterion", "settlesClause", "settledCause", 
        "applicabilityDeclaration", "undecidedDeclaration", "undecidedType", 
        "undecidedReference", "findingDeclaration", "findingClause", "recommendationDeclaration", 
        "recommendationClause", "conditionList", "reservedWord",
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
            this.state = 86;
            this.match(PplParser.T__0);
            this.state = 87;
            this.match(PplParser.NUMBER);
            this.state = 88;
            this.libraryDefinition();
            this.state = 90;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 2) {
                {
                this.state = 89;
                this.match(PplParser.T__1);
                }
            }

            this.state = 93;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 19) {
                {
                this.state = 92;
                this.rationaleClause();
                }
            }

            this.state = 98;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 5)) & ~0x1F) === 0 && ((1 << (_la - 5)) & 270565389) !== 0) || ((((_la - 60)) & ~0x1F) === 0 && ((1 << (_la - 60)) & 4355) !== 0)) {
                {
                {
                this.state = 95;
                this.statement();
                }
                }
                this.state = 100;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 101;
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
            this.state = 149;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__4:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 103;
                this.codesystemDefinition();
                this.state = 107;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 17 || _la === 19) {
                    {
                    {
                    this.state = 104;
                    this.annotation();
                    }
                    }
                    this.state = 109;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__6:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 110;
                this.valuesetDefinition();
                this.state = 114;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 17 || _la === 19) {
                    {
                    {
                    this.state = 111;
                    this.annotation();
                    }
                    }
                    this.state = 116;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__19:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 117;
                this.expansionDeclaration();
                this.state = 121;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 17 || _la === 19) {
                    {
                    {
                    this.state = 118;
                    this.annotation();
                    }
                    }
                    this.state = 123;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__25:
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 124;
                this.citationDeclaration();
                this.state = 128;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 17 || _la === 19) {
                    {
                    {
                    this.state = 125;
                    this.annotation();
                    }
                    }
                    this.state = 130;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__32:
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 131;
                this.evidenceDeclaration();
                }
                break;
            case PplParser.T__59:
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 132;
                this.applicabilityDeclaration();
                this.state = 136;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 17 || _la === 19) {
                    {
                    {
                    this.state = 133;
                    this.annotation();
                    }
                    }
                    this.state = 138;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__7:
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 139;
                this.expressionDefinition();
                this.state = 143;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 17 || _la === 19) {
                    {
                    {
                    this.state = 140;
                    this.annotation();
                    }
                    }
                    this.state = 145;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__60:
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 146;
                this.undecidedDeclaration();
                }
                break;
            case PplParser.T__67:
                this.enterOuterAlt(localContext, 9);
                {
                this.state = 147;
                this.findingDeclaration();
                }
                break;
            case PplParser.T__71:
                this.enterOuterAlt(localContext, 10);
                {
                this.state = 148;
                this.recommendationDeclaration();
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
            this.state = 151;
            this.match(PplParser.T__2);
            this.state = 152;
            this.qualifiedIdentifier();
            this.state = 155;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 4) {
                {
                this.state = 153;
                this.match(PplParser.T__3);
                this.state = 154;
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
            this.state = 157;
            this.match(PplParser.T__4);
            this.state = 158;
            this.identifier();
            this.state = 159;
            this.match(PplParser.T__5);
            this.state = 160;
            this.codesystemId();
            this.state = 163;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 4) {
                {
                this.state = 161;
                this.match(PplParser.T__3);
                this.state = 162;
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
            this.state = 165;
            this.match(PplParser.T__6);
            this.state = 166;
            this.identifier();
            this.state = 167;
            this.match(PplParser.T__5);
            this.state = 168;
            this.valuesetId();
            this.state = 171;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 4) {
                {
                this.state = 169;
                this.match(PplParser.T__3);
                this.state = 170;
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
            this.state = 173;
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
            this.state = 175;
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
            this.state = 177;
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
            this.state = 179;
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
            this.state = 181;
            this.match(PplParser.T__7);
            this.state = 182;
            this.identifier();
            this.state = 183;
            this.match(PplParser.T__5);
            this.state = 184;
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
        try {
            let alternative: number;
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 191;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__12:
            case PplParser.T__14:
            case PplParser.T__15:
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
                {
                localContext = new TermExpressionContext(localContext);
                this.context = localContext;
                previousContext = localContext;

                this.state = 187;
                this.expressionTerm(0);
                }
                break;
            case PplParser.T__8:
                {
                localContext = new NotExpressionContext(localContext);
                this.context = localContext;
                previousContext = localContext;
                this.state = 188;
                this.match(PplParser.T__8);
                this.state = 189;
                this.expression(4);
                }
                break;
            case PplParser.T__60:
                {
                localContext = new UndecidedExpressionContext(localContext);
                this.context = localContext;
                previousContext = localContext;
                this.state = 190;
                this.undecidedReference();
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
            this.context!.stop = this.tokenStream.LT(-1);
            this.state = 201;
            this.errorHandler.sync(this);
            alternative = this.interpreter.adaptivePredict(this.tokenStream, 15, this.context);
            while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                if (alternative === 1) {
                    if (this.parseListeners != null) {
                        this.triggerExitRuleEvent();
                    }
                    previousContext = localContext;
                    {
                    this.state = 199;
                    this.errorHandler.sync(this);
                    switch (this.interpreter.adaptivePredict(this.tokenStream, 14, this.context) ) {
                    case 1:
                        {
                        localContext = new AndExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 193;
                        if (!(this.precpred(this.context, 3))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 3)");
                        }
                        this.state = 194;
                        this.match(PplParser.T__9);
                        this.state = 195;
                        this.expression(4);
                        }
                        break;
                    case 2:
                        {
                        localContext = new OrExpressionContext(new ExpressionContext(parentContext, parentState));
                        this.pushNewRecursionContext(localContext, _startState, PplParser.RULE_expression);
                        this.state = 196;
                        if (!(this.precpred(this.context, 2))) {
                            throw this.createFailedPredicateException("this.precpred(this.context, 2)");
                        }
                        this.state = 197;
                        this.match(PplParser.T__10);
                        this.state = 198;
                        this.expression(3);
                        }
                        break;
                    }
                    }
                }
                this.state = 203;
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

            this.state = 205;
            this.term();
            }
            this.context!.stop = this.tokenStream.LT(-1);
            this.state = 212;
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
                    this.state = 207;
                    if (!(this.precpred(this.context, 1))) {
                        throw this.createFailedPredicateException("this.precpred(this.context, 1)");
                    }
                    this.state = 208;
                    this.match(PplParser.T__11);
                    this.state = 209;
                    this.qualifiedInvocation();
                    }
                    }
                }
                this.state = 214;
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
            this.state = 221;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
                localContext = new InvocationTermContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 215;
                this.invocation();
                }
                break;
            case PplParser.T__14:
            case PplParser.T__15:
                localContext = new LiteralTermContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 216;
                this.literal();
                }
                break;
            case PplParser.T__12:
                localContext = new ParenthesizedTermContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 217;
                this.match(PplParser.T__12);
                this.state = 218;
                this.expression(0);
                this.state = 219;
                this.match(PplParser.T__13);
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
    public qualifiedInvocation(): QualifiedInvocationContext {
        let localContext = new QualifiedInvocationContext(this.context, this.state);
        this.enterRule(localContext, 26, PplParser.RULE_qualifiedInvocation);
        try {
            localContext = new QualifiedMemberInvocationContext(localContext);
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 223;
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
        this.enterRule(localContext, 28, PplParser.RULE_invocation);
        try {
            localContext = new MemberInvocationContext(localContext);
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 225;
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
        this.enterRule(localContext, 30, PplParser.RULE_literal);
        let _la: number;
        try {
            localContext = new BooleanLiteralContext(localContext);
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 227;
            _la = this.tokenStream.LA(1);
            if(!(_la === 15 || _la === 16)) {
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
    public qualifiedIdentifier(): QualifiedIdentifierContext {
        let localContext = new QualifiedIdentifierContext(this.context, this.state);
        this.enterRule(localContext, 32, PplParser.RULE_qualifiedIdentifier);
        try {
            let alternative: number;
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 234;
            this.errorHandler.sync(this);
            alternative = this.interpreter.adaptivePredict(this.tokenStream, 18, this.context);
            while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                if (alternative === 1) {
                    {
                    {
                    this.state = 229;
                    this.qualifier();
                    this.state = 230;
                    this.match(PplParser.T__11);
                    }
                    }
                }
                this.state = 236;
                this.errorHandler.sync(this);
                alternative = this.interpreter.adaptivePredict(this.tokenStream, 18, this.context);
            }
            this.state = 237;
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
        this.enterRule(localContext, 34, PplParser.RULE_qualifier);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 239;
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
        this.enterRule(localContext, 36, PplParser.RULE_referentialIdentifier);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 241;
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
        this.enterRule(localContext, 38, PplParser.RULE_identifier);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 243;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 141)) & ~0x1F) === 0 && ((1 << (_la - 141)) & 7) !== 0))) {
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
        this.enterRule(localContext, 40, PplParser.RULE_annotation);
        try {
            this.state = 247;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__16:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 245;
                this.citesClause();
                }
                break;
            case PplParser.T__18:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 246;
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
        this.enterRule(localContext, 42, PplParser.RULE_citesClause);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 249;
            this.match(PplParser.T__16);
            this.state = 250;
            this.identifier();
            this.state = 255;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 18) {
                {
                {
                this.state = 251;
                this.match(PplParser.T__17);
                this.state = 252;
                this.identifier();
                }
                }
                this.state = 257;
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
        this.enterRule(localContext, 44, PplParser.RULE_rationaleClause);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 258;
            this.match(PplParser.T__18);
            this.state = 259;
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
        this.enterRule(localContext, 46, PplParser.RULE_expansionDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 261;
            this.match(PplParser.T__19);
            this.state = 262;
            this.identifier();
            this.state = 263;
            this.match(PplParser.T__20);
            this.state = 264;
            this.identifier();
            this.state = 269;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 18) {
                {
                {
                this.state = 265;
                this.match(PplParser.T__17);
                this.state = 266;
                this.identifier();
                }
                }
                this.state = 271;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 272;
            this.match(PplParser.T__21);
            this.state = 273;
            this.match(PplParser.T__22);
            this.state = 282;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 144) {
                {
                this.state = 274;
                this.expansionCode();
                this.state = 279;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 18) {
                    {
                    {
                    this.state = 275;
                    this.match(PplParser.T__17);
                    this.state = 276;
                    this.expansionCode();
                    }
                    }
                    this.state = 281;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
            }

            this.state = 284;
            this.match(PplParser.T__23);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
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
        this.enterRule(localContext, 48, PplParser.RULE_expansionCode);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 286;
            this.codeId();
            this.state = 287;
            this.match(PplParser.T__24);
            this.state = 288;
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
    public citationDeclaration(): CitationDeclarationContext {
        let localContext = new CitationDeclarationContext(this.context, this.state);
        this.enterRule(localContext, 50, PplParser.RULE_citationDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 290;
            this.match(PplParser.T__25);
            this.state = 291;
            this.identifier();
            this.state = 293;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                {
                this.state = 292;
                this.citationClause();
                }
                }
                this.state = 295;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            } while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 3087007744) !== 0));
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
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
        this.enterRule(localContext, 52, PplParser.RULE_citationClause);
        try {
            this.state = 309;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__26:
                localContext = new CitationFileContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 297;
                this.match(PplParser.T__26);
                this.state = 298;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__27:
                localContext = new CitationSha256Context(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 299;
                this.match(PplParser.T__27);
                this.state = 300;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__28:
                localContext = new CitationLinesContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 301;
                this.match(PplParser.T__28);
                this.state = 302;
                this.match(PplParser.NUMBER);
                this.state = 303;
                this.match(PplParser.T__29);
                this.state = 304;
                this.match(PplParser.NUMBER);
                }
                break;
            case PplParser.T__30:
                localContext = new CitationQuoteContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 305;
                this.match(PplParser.T__30);
                this.state = 306;
                this.match(PplParser.T__31);
                this.state = 307;
                this.match(PplParser.NUMBER);
                this.state = 308;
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
        this.enterRule(localContext, 54, PplParser.RULE_evidenceDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 311;
            this.match(PplParser.T__32);
            this.state = 312;
            this.identifier();
            this.state = 327;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__5:
                {
                this.state = 313;
                this.match(PplParser.T__5);
                this.state = 314;
                this.undecidedReference();
                this.state = 318;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 17 || _la === 19) {
                    {
                    {
                    this.state = 315;
                    this.annotation();
                    }
                    }
                    this.state = 320;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__16:
            case PplParser.T__18:
            case PplParser.T__33:
            case PplParser.T__34:
            case PplParser.T__35:
            case PplParser.T__36:
            case PplParser.T__38:
            case PplParser.T__39:
            case PplParser.T__40:
            case PplParser.T__42:
            case PplParser.T__43:
                {
                this.state = 323;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                do {
                    {
                    this.state = 323;
                    this.errorHandler.sync(this);
                    switch (this.tokenStream.LA(1)) {
                    case PplParser.T__33:
                    case PplParser.T__34:
                    case PplParser.T__35:
                    case PplParser.T__36:
                    case PplParser.T__38:
                    case PplParser.T__39:
                    case PplParser.T__40:
                    case PplParser.T__42:
                    case PplParser.T__43:
                        {
                        this.state = 321;
                        this.evidenceClause();
                        }
                        break;
                    case PplParser.T__16:
                    case PplParser.T__18:
                        {
                        this.state = 322;
                        this.annotation();
                        }
                        break;
                    default:
                        throw new antlr.NoViableAltException(this);
                    }
                    }
                    this.state = 325;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                } while (((((_la - 17)) & ~0x1F) === 0 && ((1 << (_la - 17)) & 232652805) !== 0));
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
        this.enterRule(localContext, 56, PplParser.RULE_evidenceClause);
        let _la: number;
        try {
            this.state = 383;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__33:
                localContext = new EvidencePolicyContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 329;
                this.match(PplParser.T__33);
                this.state = 330;
                this.match(PplParser.STRING);
                this.state = 331;
                this.match(PplParser.T__3);
                this.state = 332;
                this.versionSpecifier();
                }
                break;
            case PplParser.T__34:
                localContext = new EvidenceRecordsContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 333;
                this.match(PplParser.T__34);
                this.state = 334;
                this.match(PplParser.STRING);
                this.state = 335;
                this.match(PplParser.T__3);
                this.state = 336;
                this.versionSpecifier();
                }
                break;
            case PplParser.T__35:
                localContext = new EvidenceSourcesContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 337;
                this.match(PplParser.T__35);
                this.state = 338;
                this.match(PplParser.STRING);
                this.state = 343;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 18) {
                    {
                    {
                    this.state = 339;
                    this.match(PplParser.T__17);
                    this.state = 340;
                    this.match(PplParser.STRING);
                    }
                    }
                    this.state = 345;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__36:
                localContext = new EvidenceConceptContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 346;
                this.match(PplParser.T__36);
                this.state = 347;
                this.match(PplParser.T__37);
                this.state = 348;
                this.identifier();
                }
                break;
            case PplParser.T__38:
                localContext = new EvidenceCorrectionsContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 349;
                this.match(PplParser.T__38);
                this.state = 350;
                this.match(PplParser.STRING);
                this.state = 351;
                this.match(PplParser.T__3);
                this.state = 352;
                this.versionSpecifier();
                }
                break;
            case PplParser.T__39:
                localContext = new EvidenceAdmitContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 353;
                this.match(PplParser.T__39);
                this.state = 354;
                this.admitRule();
                this.state = 359;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 18) {
                    {
                    {
                    this.state = 355;
                    this.match(PplParser.T__17);
                    this.state = 356;
                    this.admitRule();
                    }
                    }
                    this.state = 361;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                }
                break;
            case PplParser.T__40:
                localContext = new EvidenceEstablishedContext(localContext);
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 362;
                this.match(PplParser.T__40);
                this.state = 363;
                this.match(PplParser.T__41);
                this.state = 364;
                this.criterion();
                }
                break;
            case PplParser.T__42:
                localContext = new EvidenceRefutedContext(localContext);
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 365;
                this.match(PplParser.T__42);
                this.state = 366;
                this.match(PplParser.T__41);
                this.state = 367;
                this.criterion();
                }
                break;
            case PplParser.T__43:
                localContext = new EvidenceAskContext(localContext);
                this.enterOuterAlt(localContext, 9);
                {
                this.state = 368;
                this.match(PplParser.T__43);
                this.state = 369;
                this.match(PplParser.T__44);
                this.state = 370;
                this.match(PplParser.STRING);
                this.state = 371;
                this.match(PplParser.T__45);
                this.state = 372;
                this.match(PplParser.STRING);
                this.state = 377;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 18) {
                    {
                    {
                    this.state = 373;
                    this.match(PplParser.T__17);
                    this.state = 374;
                    this.match(PplParser.STRING);
                    }
                    }
                    this.state = 379;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 381;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 54) {
                    {
                    this.state = 380;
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
        this.enterRule(localContext, 58, PplParser.RULE_admitRule);
        let _la: number;
        try {
            let alternative: number;
            this.state = 401;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__46:
                localContext = new AdmitEpisodeContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 385;
                this.match(PplParser.T__46);
                this.state = 386;
                this.match(PplParser.T__47);
                }
                break;
            case PplParser.T__48:
                localContext = new AdmitEncounterContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 387;
                this.match(PplParser.T__48);
                this.state = 388;
                _la = this.tokenStream.LA(1);
                if(!(_la === 48 || _la === 50)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                break;
            case PplParser.T__50:
                localContext = new AdmitKindContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 389;
                this.match(PplParser.T__50);
                this.state = 399;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__51:
                    {
                    this.state = 390;
                    this.match(PplParser.T__51);
                    }
                    break;
                case PplParser.STRING:
                    {
                    this.state = 391;
                    this.match(PplParser.STRING);
                    this.state = 396;
                    this.errorHandler.sync(this);
                    alternative = this.interpreter.adaptivePredict(this.tokenStream, 35, this.context);
                    while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                        if (alternative === 1) {
                            {
                            {
                            this.state = 392;
                            this.match(PplParser.T__17);
                            this.state = 393;
                            this.match(PplParser.STRING);
                            }
                            }
                        }
                        this.state = 398;
                        this.errorHandler.sync(this);
                        alternative = this.interpreter.adaptivePredict(this.tokenStream, 35, this.context);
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
        this.enterRule(localContext, 60, PplParser.RULE_criterion);
        try {
            this.state = 408;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 403;
                this.identifier();
                this.state = 404;
                this.match(PplParser.T__52);
                this.state = 405;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__60:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 407;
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
        this.enterRule(localContext, 62, PplParser.RULE_settlesClause);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 410;
            this.match(PplParser.T__53);
            this.state = 411;
            this.settledCause();
            this.state = 416;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 18) {
                {
                {
                this.state = 412;
                this.match(PplParser.T__17);
                this.state = 413;
                this.settledCause();
                }
                }
                this.state = 418;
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
        this.enterRule(localContext, 64, PplParser.RULE_settledCause);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 419;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 55)) & ~0x1F) === 0 && ((1 << (_la - 55)) & 31) !== 0))) {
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
        this.enterRule(localContext, 66, PplParser.RULE_applicabilityDeclaration);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 421;
            this.match(PplParser.T__59);
            this.state = 422;
            this.identifier();
            this.state = 423;
            this.match(PplParser.T__5);
            this.state = 424;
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
        this.enterRule(localContext, 68, PplParser.RULE_undecidedDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 426;
            this.match(PplParser.T__60);
            this.state = 427;
            this.identifier();
            this.state = 428;
            this.match(PplParser.T__5);
            this.state = 429;
            this.undecidedType();
            this.state = 433;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                this.state = 433;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__61:
                    {
                    this.state = 430;
                    this.match(PplParser.T__61);
                    this.state = 431;
                    this.match(PplParser.STRING);
                    }
                    break;
                case PplParser.T__16:
                case PplParser.T__18:
                    {
                    this.state = 432;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 435;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            } while (_la === 17 || _la === 19 || _la === 62);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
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
        this.enterRule(localContext, 70, PplParser.RULE_undecidedType);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 437;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 63)) & ~0x1F) === 0 && ((1 << (_la - 63)) & 31) !== 0))) {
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
        this.enterRule(localContext, 72, PplParser.RULE_undecidedReference);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 439;
            this.match(PplParser.T__60);
            this.state = 440;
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
        this.enterRule(localContext, 74, PplParser.RULE_findingDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 442;
            this.match(PplParser.T__67);
            this.state = 443;
            this.identifier();
            this.state = 444;
            this.match(PplParser.T__5);
            this.state = 445;
            this.expression(0);
            this.state = 448;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                this.state = 448;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__68:
                case PplParser.T__69:
                case PplParser.T__70:
                    {
                    this.state = 446;
                    this.findingClause();
                    }
                    break;
                case PplParser.T__16:
                case PplParser.T__18:
                    {
                    this.state = 447;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 450;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            } while (_la === 17 || _la === 19 || ((((_la - 69)) & ~0x1F) === 0 && ((1 << (_la - 69)) & 7) !== 0));
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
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
        this.enterRule(localContext, 76, PplParser.RULE_findingClause);
        try {
            this.state = 458;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__68:
                localContext = new FindingLabelContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 452;
                this.match(PplParser.T__68);
                this.state = 453;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__69:
                localContext = new FindingHeadingContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 454;
                this.match(PplParser.T__69);
                this.state = 455;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__70:
                localContext = new FindingUrgencyContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 456;
                this.match(PplParser.T__70);
                this.state = 457;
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
        this.enterRule(localContext, 78, PplParser.RULE_recommendationDeclaration);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 460;
            this.match(PplParser.T__71);
            this.state = 461;
            this.identifier();
            this.state = 464;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                this.state = 464;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.T__72:
                case PplParser.T__74:
                case PplParser.T__75:
                case PplParser.T__76:
                case PplParser.T__77:
                case PplParser.T__78:
                    {
                    this.state = 462;
                    this.recommendationClause();
                    }
                    break;
                case PplParser.T__16:
                case PplParser.T__18:
                    {
                    this.state = 463;
                    this.annotation();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 466;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            } while (_la === 17 || _la === 19 || ((((_la - 73)) & ~0x1F) === 0 && ((1 << (_la - 73)) & 125) !== 0));
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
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
        this.enterRule(localContext, 80, PplParser.RULE_recommendationClause);
        try {
            this.state = 488;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__72:
                localContext = new RecommendationActionContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 468;
                this.match(PplParser.T__72);
                this.state = 469;
                this.match(PplParser.T__73);
                this.state = 470;
                this.match(PplParser.STRING);
                }
                break;
            case PplParser.T__74:
                localContext = new RecommendationIndicatedContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 471;
                this.match(PplParser.T__74);
                this.state = 472;
                this.match(PplParser.T__41);
                this.state = 473;
                this.expression(0);
                }
                break;
            case PplParser.T__75:
                localContext = new RecommendationRequiresContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 474;
                this.match(PplParser.T__75);
                this.state = 475;
                this.conditionList();
                }
                break;
            case PplParser.T__76:
                localContext = new RecommendationExcludedContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 476;
                this.match(PplParser.T__76);
                this.state = 477;
                this.match(PplParser.T__41);
                this.state = 478;
                this.conditionList();
                }
                break;
            case PplParser.T__77:
                localContext = new RecommendationSafetyContext(localContext);
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 479;
                this.match(PplParser.T__77);
                this.state = 484;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case PplParser.STRING:
                    {
                    this.state = 480;
                    this.match(PplParser.STRING);
                    this.state = 481;
                    this.match(PplParser.T__3);
                    this.state = 482;
                    this.versionSpecifier();
                    }
                    break;
                case PplParser.T__60:
                    {
                    this.state = 483;
                    this.undecidedReference();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                break;
            case PplParser.T__78:
                localContext = new RecommendationReviewContext(localContext);
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 486;
                this.match(PplParser.T__78);
                this.state = 487;
                this.match(PplParser.T__44);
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
        this.enterRule(localContext, 82, PplParser.RULE_conditionList);
        let _la: number;
        try {
            this.state = 499;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case PplParser.T__51:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 490;
                this.match(PplParser.T__51);
                }
                break;
            case PplParser.T__8:
            case PplParser.T__12:
            case PplParser.T__14:
            case PplParser.T__15:
            case PplParser.T__60:
            case PplParser.IDENTIFIER:
            case PplParser.DELIMITEDIDENTIFIER:
            case PplParser.QUOTEDIDENTIFIER:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 491;
                this.expression(0);
                this.state = 496;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while (_la === 18) {
                    {
                    {
                    this.state = 492;
                    this.match(PplParser.T__17);
                    this.state = 493;
                    this.expression(0);
                    }
                    }
                    this.state = 498;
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
    public reservedWord(): ReservedWordContext {
        let localContext = new ReservedWordContext(this.context, this.state);
        this.enterRule(localContext, 84, PplParser.RULE_reservedWord);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 501;
            _la = this.tokenStream.LA(1);
            if(!((((_la) & ~0x1F) === 0 && ((1 << _la) & 1107398144) !== 0) || ((((_la - 38)) & ~0x1F) === 0 && ((1 << (_la - 38)) & 1041) !== 0) || ((((_la - 80)) & ~0x1F) === 0 && ((1 << (_la - 80)) & 4294967295) !== 0) || ((((_la - 112)) & ~0x1F) === 0 && ((1 << (_la - 112)) & 536870911) !== 0))) {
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
            return this.precpred(this.context, 3);
        case 1:
            return this.precpred(this.context, 2);
        }
        return true;
    }
    private expressionTerm_sempred(localContext: ExpressionTermContext | null, predIndex: number): boolean {
        switch (predIndex) {
        case 2:
            return this.precpred(this.context, 1);
        }
        return true;
    }

    public static readonly _serializedATN: number[] = [
        4,1,148,504,2,0,7,0,2,1,7,1,2,2,7,2,2,3,7,3,2,4,7,4,2,5,7,5,2,6,
        7,6,2,7,7,7,2,8,7,8,2,9,7,9,2,10,7,10,2,11,7,11,2,12,7,12,2,13,7,
        13,2,14,7,14,2,15,7,15,2,16,7,16,2,17,7,17,2,18,7,18,2,19,7,19,2,
        20,7,20,2,21,7,21,2,22,7,22,2,23,7,23,2,24,7,24,2,25,7,25,2,26,7,
        26,2,27,7,27,2,28,7,28,2,29,7,29,2,30,7,30,2,31,7,31,2,32,7,32,2,
        33,7,33,2,34,7,34,2,35,7,35,2,36,7,36,2,37,7,37,2,38,7,38,2,39,7,
        39,2,40,7,40,2,41,7,41,2,42,7,42,1,0,1,0,1,0,1,0,3,0,91,8,0,1,0,
        3,0,94,8,0,1,0,5,0,97,8,0,10,0,12,0,100,9,0,1,0,1,0,1,1,1,1,5,1,
        106,8,1,10,1,12,1,109,9,1,1,1,1,1,5,1,113,8,1,10,1,12,1,116,9,1,
        1,1,1,1,5,1,120,8,1,10,1,12,1,123,9,1,1,1,1,1,5,1,127,8,1,10,1,12,
        1,130,9,1,1,1,1,1,1,1,5,1,135,8,1,10,1,12,1,138,9,1,1,1,1,1,5,1,
        142,8,1,10,1,12,1,145,9,1,1,1,1,1,1,1,3,1,150,8,1,1,2,1,2,1,2,1,
        2,3,2,156,8,2,1,3,1,3,1,3,1,3,1,3,1,3,3,3,164,8,3,1,4,1,4,1,4,1,
        4,1,4,1,4,3,4,172,8,4,1,5,1,5,1,6,1,6,1,7,1,7,1,8,1,8,1,9,1,9,1,
        9,1,9,1,9,1,10,1,10,1,10,1,10,1,10,3,10,192,8,10,1,10,1,10,1,10,
        1,10,1,10,1,10,5,10,200,8,10,10,10,12,10,203,9,10,1,11,1,11,1,11,
        1,11,1,11,1,11,5,11,211,8,11,10,11,12,11,214,9,11,1,12,1,12,1,12,
        1,12,1,12,1,12,3,12,222,8,12,1,13,1,13,1,14,1,14,1,15,1,15,1,16,
        1,16,1,16,5,16,233,8,16,10,16,12,16,236,9,16,1,16,1,16,1,17,1,17,
        1,18,1,18,1,19,1,19,1,20,1,20,3,20,248,8,20,1,21,1,21,1,21,1,21,
        5,21,254,8,21,10,21,12,21,257,9,21,1,22,1,22,1,22,1,23,1,23,1,23,
        1,23,1,23,1,23,5,23,268,8,23,10,23,12,23,271,9,23,1,23,1,23,1,23,
        1,23,1,23,5,23,278,8,23,10,23,12,23,281,9,23,3,23,283,8,23,1,23,
        1,23,1,24,1,24,1,24,1,24,1,25,1,25,1,25,4,25,294,8,25,11,25,12,25,
        295,1,26,1,26,1,26,1,26,1,26,1,26,1,26,1,26,1,26,1,26,1,26,1,26,
        3,26,310,8,26,1,27,1,27,1,27,1,27,1,27,5,27,317,8,27,10,27,12,27,
        320,9,27,1,27,1,27,4,27,324,8,27,11,27,12,27,325,3,27,328,8,27,1,
        28,1,28,1,28,1,28,1,28,1,28,1,28,1,28,1,28,1,28,1,28,1,28,5,28,342,
        8,28,10,28,12,28,345,9,28,1,28,1,28,1,28,1,28,1,28,1,28,1,28,1,28,
        1,28,1,28,1,28,5,28,358,8,28,10,28,12,28,361,9,28,1,28,1,28,1,28,
        1,28,1,28,1,28,1,28,1,28,1,28,1,28,1,28,1,28,1,28,5,28,376,8,28,
        10,28,12,28,379,9,28,1,28,3,28,382,8,28,3,28,384,8,28,1,29,1,29,
        1,29,1,29,1,29,1,29,1,29,1,29,1,29,5,29,395,8,29,10,29,12,29,398,
        9,29,3,29,400,8,29,3,29,402,8,29,1,30,1,30,1,30,1,30,1,30,3,30,409,
        8,30,1,31,1,31,1,31,1,31,5,31,415,8,31,10,31,12,31,418,9,31,1,32,
        1,32,1,33,1,33,1,33,1,33,1,33,1,34,1,34,1,34,1,34,1,34,1,34,1,34,
        4,34,434,8,34,11,34,12,34,435,1,35,1,35,1,36,1,36,1,36,1,37,1,37,
        1,37,1,37,1,37,1,37,4,37,449,8,37,11,37,12,37,450,1,38,1,38,1,38,
        1,38,1,38,1,38,3,38,459,8,38,1,39,1,39,1,39,1,39,4,39,465,8,39,11,
        39,12,39,466,1,40,1,40,1,40,1,40,1,40,1,40,1,40,1,40,1,40,1,40,1,
        40,1,40,1,40,1,40,1,40,1,40,3,40,485,8,40,1,40,1,40,3,40,489,8,40,
        1,41,1,41,1,41,1,41,5,41,495,8,41,10,41,12,41,498,9,41,3,41,500,
        8,41,1,42,1,42,1,42,0,2,20,22,43,0,2,4,6,8,10,12,14,16,18,20,22,
        24,26,28,30,32,34,36,38,40,42,44,46,48,50,52,54,56,58,60,62,64,66,
        68,70,72,74,76,78,80,82,84,0,6,1,0,15,16,1,0,141,143,2,0,48,48,50,
        50,1,0,55,59,1,0,63,67,8,0,9,11,15,16,25,25,30,30,38,38,42,42,48,
        48,80,140,536,0,86,1,0,0,0,2,149,1,0,0,0,4,151,1,0,0,0,6,157,1,0,
        0,0,8,165,1,0,0,0,10,173,1,0,0,0,12,175,1,0,0,0,14,177,1,0,0,0,16,
        179,1,0,0,0,18,181,1,0,0,0,20,191,1,0,0,0,22,204,1,0,0,0,24,221,
        1,0,0,0,26,223,1,0,0,0,28,225,1,0,0,0,30,227,1,0,0,0,32,234,1,0,
        0,0,34,239,1,0,0,0,36,241,1,0,0,0,38,243,1,0,0,0,40,247,1,0,0,0,
        42,249,1,0,0,0,44,258,1,0,0,0,46,261,1,0,0,0,48,286,1,0,0,0,50,290,
        1,0,0,0,52,309,1,0,0,0,54,311,1,0,0,0,56,383,1,0,0,0,58,401,1,0,
        0,0,60,408,1,0,0,0,62,410,1,0,0,0,64,419,1,0,0,0,66,421,1,0,0,0,
        68,426,1,0,0,0,70,437,1,0,0,0,72,439,1,0,0,0,74,442,1,0,0,0,76,458,
        1,0,0,0,78,460,1,0,0,0,80,488,1,0,0,0,82,499,1,0,0,0,84,501,1,0,
        0,0,86,87,5,1,0,0,87,88,5,145,0,0,88,90,3,4,2,0,89,91,5,2,0,0,90,
        89,1,0,0,0,90,91,1,0,0,0,91,93,1,0,0,0,92,94,3,44,22,0,93,92,1,0,
        0,0,93,94,1,0,0,0,94,98,1,0,0,0,95,97,3,2,1,0,96,95,1,0,0,0,97,100,
        1,0,0,0,98,96,1,0,0,0,98,99,1,0,0,0,99,101,1,0,0,0,100,98,1,0,0,
        0,101,102,5,0,0,1,102,1,1,0,0,0,103,107,3,6,3,0,104,106,3,40,20,
        0,105,104,1,0,0,0,106,109,1,0,0,0,107,105,1,0,0,0,107,108,1,0,0,
        0,108,150,1,0,0,0,109,107,1,0,0,0,110,114,3,8,4,0,111,113,3,40,20,
        0,112,111,1,0,0,0,113,116,1,0,0,0,114,112,1,0,0,0,114,115,1,0,0,
        0,115,150,1,0,0,0,116,114,1,0,0,0,117,121,3,46,23,0,118,120,3,40,
        20,0,119,118,1,0,0,0,120,123,1,0,0,0,121,119,1,0,0,0,121,122,1,0,
        0,0,122,150,1,0,0,0,123,121,1,0,0,0,124,128,3,50,25,0,125,127,3,
        40,20,0,126,125,1,0,0,0,127,130,1,0,0,0,128,126,1,0,0,0,128,129,
        1,0,0,0,129,150,1,0,0,0,130,128,1,0,0,0,131,150,3,54,27,0,132,136,
        3,66,33,0,133,135,3,40,20,0,134,133,1,0,0,0,135,138,1,0,0,0,136,
        134,1,0,0,0,136,137,1,0,0,0,137,150,1,0,0,0,138,136,1,0,0,0,139,
        143,3,18,9,0,140,142,3,40,20,0,141,140,1,0,0,0,142,145,1,0,0,0,143,
        141,1,0,0,0,143,144,1,0,0,0,144,150,1,0,0,0,145,143,1,0,0,0,146,
        150,3,68,34,0,147,150,3,74,37,0,148,150,3,78,39,0,149,103,1,0,0,
        0,149,110,1,0,0,0,149,117,1,0,0,0,149,124,1,0,0,0,149,131,1,0,0,
        0,149,132,1,0,0,0,149,139,1,0,0,0,149,146,1,0,0,0,149,147,1,0,0,
        0,149,148,1,0,0,0,150,3,1,0,0,0,151,152,5,3,0,0,152,155,3,32,16,
        0,153,154,5,4,0,0,154,156,3,14,7,0,155,153,1,0,0,0,155,156,1,0,0,
        0,156,5,1,0,0,0,157,158,5,5,0,0,158,159,3,38,19,0,159,160,5,6,0,
        0,160,163,3,10,5,0,161,162,5,4,0,0,162,164,3,14,7,0,163,161,1,0,
        0,0,163,164,1,0,0,0,164,7,1,0,0,0,165,166,5,7,0,0,166,167,3,38,19,
        0,167,168,5,6,0,0,168,171,3,12,6,0,169,170,5,4,0,0,170,172,3,14,
        7,0,171,169,1,0,0,0,171,172,1,0,0,0,172,9,1,0,0,0,173,174,5,144,
        0,0,174,11,1,0,0,0,175,176,5,144,0,0,176,13,1,0,0,0,177,178,5,144,
        0,0,178,15,1,0,0,0,179,180,5,144,0,0,180,17,1,0,0,0,181,182,5,8,
        0,0,182,183,3,38,19,0,183,184,5,6,0,0,184,185,3,20,10,0,185,19,1,
        0,0,0,186,187,6,10,-1,0,187,192,3,22,11,0,188,189,5,9,0,0,189,192,
        3,20,10,4,190,192,3,72,36,0,191,186,1,0,0,0,191,188,1,0,0,0,191,
        190,1,0,0,0,192,201,1,0,0,0,193,194,10,3,0,0,194,195,5,10,0,0,195,
        200,3,20,10,4,196,197,10,2,0,0,197,198,5,11,0,0,198,200,3,20,10,
        3,199,193,1,0,0,0,199,196,1,0,0,0,200,203,1,0,0,0,201,199,1,0,0,
        0,201,202,1,0,0,0,202,21,1,0,0,0,203,201,1,0,0,0,204,205,6,11,-1,
        0,205,206,3,24,12,0,206,212,1,0,0,0,207,208,10,1,0,0,208,209,5,12,
        0,0,209,211,3,26,13,0,210,207,1,0,0,0,211,214,1,0,0,0,212,210,1,
        0,0,0,212,213,1,0,0,0,213,23,1,0,0,0,214,212,1,0,0,0,215,222,3,28,
        14,0,216,222,3,30,15,0,217,218,5,13,0,0,218,219,3,20,10,0,219,220,
        5,14,0,0,220,222,1,0,0,0,221,215,1,0,0,0,221,216,1,0,0,0,221,217,
        1,0,0,0,222,25,1,0,0,0,223,224,3,36,18,0,224,27,1,0,0,0,225,226,
        3,36,18,0,226,29,1,0,0,0,227,228,7,0,0,0,228,31,1,0,0,0,229,230,
        3,34,17,0,230,231,5,12,0,0,231,233,1,0,0,0,232,229,1,0,0,0,233,236,
        1,0,0,0,234,232,1,0,0,0,234,235,1,0,0,0,235,237,1,0,0,0,236,234,
        1,0,0,0,237,238,3,38,19,0,238,33,1,0,0,0,239,240,3,38,19,0,240,35,
        1,0,0,0,241,242,3,38,19,0,242,37,1,0,0,0,243,244,7,1,0,0,244,39,
        1,0,0,0,245,248,3,42,21,0,246,248,3,44,22,0,247,245,1,0,0,0,247,
        246,1,0,0,0,248,41,1,0,0,0,249,250,5,17,0,0,250,255,3,38,19,0,251,
        252,5,18,0,0,252,254,3,38,19,0,253,251,1,0,0,0,254,257,1,0,0,0,255,
        253,1,0,0,0,255,256,1,0,0,0,256,43,1,0,0,0,257,255,1,0,0,0,258,259,
        5,19,0,0,259,260,5,144,0,0,260,45,1,0,0,0,261,262,5,20,0,0,262,263,
        3,38,19,0,263,264,5,21,0,0,264,269,3,38,19,0,265,266,5,18,0,0,266,
        268,3,38,19,0,267,265,1,0,0,0,268,271,1,0,0,0,269,267,1,0,0,0,269,
        270,1,0,0,0,270,272,1,0,0,0,271,269,1,0,0,0,272,273,5,22,0,0,273,
        282,5,23,0,0,274,279,3,48,24,0,275,276,5,18,0,0,276,278,3,48,24,
        0,277,275,1,0,0,0,278,281,1,0,0,0,279,277,1,0,0,0,279,280,1,0,0,
        0,280,283,1,0,0,0,281,279,1,0,0,0,282,274,1,0,0,0,282,283,1,0,0,
        0,283,284,1,0,0,0,284,285,5,24,0,0,285,47,1,0,0,0,286,287,3,16,8,
        0,287,288,5,25,0,0,288,289,3,38,19,0,289,49,1,0,0,0,290,291,5,26,
        0,0,291,293,3,38,19,0,292,294,3,52,26,0,293,292,1,0,0,0,294,295,
        1,0,0,0,295,293,1,0,0,0,295,296,1,0,0,0,296,51,1,0,0,0,297,298,5,
        27,0,0,298,310,5,144,0,0,299,300,5,28,0,0,300,310,5,144,0,0,301,
        302,5,29,0,0,302,303,5,145,0,0,303,304,5,30,0,0,304,310,5,145,0,
        0,305,306,5,31,0,0,306,307,5,32,0,0,307,308,5,145,0,0,308,310,5,
        144,0,0,309,297,1,0,0,0,309,299,1,0,0,0,309,301,1,0,0,0,309,305,
        1,0,0,0,310,53,1,0,0,0,311,312,5,33,0,0,312,327,3,38,19,0,313,314,
        5,6,0,0,314,318,3,72,36,0,315,317,3,40,20,0,316,315,1,0,0,0,317,
        320,1,0,0,0,318,316,1,0,0,0,318,319,1,0,0,0,319,328,1,0,0,0,320,
        318,1,0,0,0,321,324,3,56,28,0,322,324,3,40,20,0,323,321,1,0,0,0,
        323,322,1,0,0,0,324,325,1,0,0,0,325,323,1,0,0,0,325,326,1,0,0,0,
        326,328,1,0,0,0,327,313,1,0,0,0,327,323,1,0,0,0,328,55,1,0,0,0,329,
        330,5,34,0,0,330,331,5,144,0,0,331,332,5,4,0,0,332,384,3,14,7,0,
        333,334,5,35,0,0,334,335,5,144,0,0,335,336,5,4,0,0,336,384,3,14,
        7,0,337,338,5,36,0,0,338,343,5,144,0,0,339,340,5,18,0,0,340,342,
        5,144,0,0,341,339,1,0,0,0,342,345,1,0,0,0,343,341,1,0,0,0,343,344,
        1,0,0,0,344,384,1,0,0,0,345,343,1,0,0,0,346,347,5,37,0,0,347,348,
        5,38,0,0,348,384,3,38,19,0,349,350,5,39,0,0,350,351,5,144,0,0,351,
        352,5,4,0,0,352,384,3,14,7,0,353,354,5,40,0,0,354,359,3,58,29,0,
        355,356,5,18,0,0,356,358,3,58,29,0,357,355,1,0,0,0,358,361,1,0,0,
        0,359,357,1,0,0,0,359,360,1,0,0,0,360,384,1,0,0,0,361,359,1,0,0,
        0,362,363,5,41,0,0,363,364,5,42,0,0,364,384,3,60,30,0,365,366,5,
        43,0,0,366,367,5,42,0,0,367,384,3,60,30,0,368,369,5,44,0,0,369,370,
        5,45,0,0,370,371,5,144,0,0,371,372,5,46,0,0,372,377,5,144,0,0,373,
        374,5,18,0,0,374,376,5,144,0,0,375,373,1,0,0,0,376,379,1,0,0,0,377,
        375,1,0,0,0,377,378,1,0,0,0,378,381,1,0,0,0,379,377,1,0,0,0,380,
        382,3,62,31,0,381,380,1,0,0,0,381,382,1,0,0,0,382,384,1,0,0,0,383,
        329,1,0,0,0,383,333,1,0,0,0,383,337,1,0,0,0,383,346,1,0,0,0,383,
        349,1,0,0,0,383,353,1,0,0,0,383,362,1,0,0,0,383,365,1,0,0,0,383,
        368,1,0,0,0,384,57,1,0,0,0,385,386,5,47,0,0,386,402,5,48,0,0,387,
        388,5,49,0,0,388,402,7,2,0,0,389,399,5,51,0,0,390,400,5,52,0,0,391,
        396,5,144,0,0,392,393,5,18,0,0,393,395,5,144,0,0,394,392,1,0,0,0,
        395,398,1,0,0,0,396,394,1,0,0,0,396,397,1,0,0,0,397,400,1,0,0,0,
        398,396,1,0,0,0,399,390,1,0,0,0,399,391,1,0,0,0,400,402,1,0,0,0,
        401,385,1,0,0,0,401,387,1,0,0,0,401,389,1,0,0,0,402,59,1,0,0,0,403,
        404,3,38,19,0,404,405,5,53,0,0,405,406,5,144,0,0,406,409,1,0,0,0,
        407,409,3,72,36,0,408,403,1,0,0,0,408,407,1,0,0,0,409,61,1,0,0,0,
        410,411,5,54,0,0,411,416,3,64,32,0,412,413,5,18,0,0,413,415,3,64,
        32,0,414,412,1,0,0,0,415,418,1,0,0,0,416,414,1,0,0,0,416,417,1,0,
        0,0,417,63,1,0,0,0,418,416,1,0,0,0,419,420,7,3,0,0,420,65,1,0,0,
        0,421,422,5,60,0,0,422,423,3,38,19,0,423,424,5,6,0,0,424,425,3,20,
        10,0,425,67,1,0,0,0,426,427,5,61,0,0,427,428,3,38,19,0,428,429,5,
        6,0,0,429,433,3,70,35,0,430,431,5,62,0,0,431,434,5,144,0,0,432,434,
        3,40,20,0,433,430,1,0,0,0,433,432,1,0,0,0,434,435,1,0,0,0,435,433,
        1,0,0,0,435,436,1,0,0,0,436,69,1,0,0,0,437,438,7,4,0,0,438,71,1,
        0,0,0,439,440,5,61,0,0,440,441,3,38,19,0,441,73,1,0,0,0,442,443,
        5,68,0,0,443,444,3,38,19,0,444,445,5,6,0,0,445,448,3,20,10,0,446,
        449,3,76,38,0,447,449,3,40,20,0,448,446,1,0,0,0,448,447,1,0,0,0,
        449,450,1,0,0,0,450,448,1,0,0,0,450,451,1,0,0,0,451,75,1,0,0,0,452,
        453,5,69,0,0,453,459,5,144,0,0,454,455,5,70,0,0,455,459,5,144,0,
        0,456,457,5,71,0,0,457,459,3,72,36,0,458,452,1,0,0,0,458,454,1,0,
        0,0,458,456,1,0,0,0,459,77,1,0,0,0,460,461,5,72,0,0,461,464,3,38,
        19,0,462,465,3,80,40,0,463,465,3,40,20,0,464,462,1,0,0,0,464,463,
        1,0,0,0,465,466,1,0,0,0,466,464,1,0,0,0,466,467,1,0,0,0,467,79,1,
        0,0,0,468,469,5,73,0,0,469,470,5,74,0,0,470,489,5,144,0,0,471,472,
        5,75,0,0,472,473,5,42,0,0,473,489,3,20,10,0,474,475,5,76,0,0,475,
        489,3,82,41,0,476,477,5,77,0,0,477,478,5,42,0,0,478,489,3,82,41,
        0,479,484,5,78,0,0,480,481,5,144,0,0,481,482,5,4,0,0,482,485,3,14,
        7,0,483,485,3,72,36,0,484,480,1,0,0,0,484,483,1,0,0,0,485,489,1,
        0,0,0,486,487,5,79,0,0,487,489,5,45,0,0,488,468,1,0,0,0,488,471,
        1,0,0,0,488,474,1,0,0,0,488,476,1,0,0,0,488,479,1,0,0,0,488,486,
        1,0,0,0,489,81,1,0,0,0,490,500,5,52,0,0,491,496,3,20,10,0,492,493,
        5,18,0,0,493,495,3,20,10,0,494,492,1,0,0,0,495,498,1,0,0,0,496,494,
        1,0,0,0,496,497,1,0,0,0,497,500,1,0,0,0,498,496,1,0,0,0,499,490,
        1,0,0,0,499,491,1,0,0,0,500,83,1,0,0,0,501,502,7,5,0,0,502,85,1,
        0,0,0,51,90,93,98,107,114,121,128,136,143,149,155,163,171,191,199,
        201,212,221,234,247,255,269,279,282,295,309,318,323,325,327,343,
        359,377,381,383,396,399,401,408,416,433,435,448,450,458,464,466,
        484,488,496,499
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
export class ParenthesizedTermContext extends TermContext {
    public constructor(ctx: TermContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public expression(): ExpressionContext {
        return this.getRuleContext(0, ExpressionContext)!;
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
    public expression(): ExpressionContext[];
    public expression(i: number): ExpressionContext | null;
    public expression(i?: number): ExpressionContext[] | ExpressionContext | null {
        if (i === undefined) {
            return this.getRuleContexts(ExpressionContext);
        }

        return this.getRuleContext(i, ExpressionContext);
    }
    public override get ruleIndex(): number {
        return PplParser.RULE_conditionList;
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
