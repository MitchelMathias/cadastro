"use client";

import React, { useMemo, useState } from "react";


const UF_CIDADES = {
    AC: ["Rio Branco", "Cruzeiro do Sul", "Sena Madureira"],
    AL: ["Maceió", "Arapiraca", "Palmeira dos Índios"],
    AP: ["Macapá", "Santana", "Laranjal do Jari"],
    AM: ["Manaus", "Parintins", "Itacoatiara"],
    BA: ["Salvador", "Feira de Santana", "Vitória da Conquista"],
    CE: ["Fortaleza", "Juazeiro do Norte", "Sobral"],
    DF: ["Brasília"],
    ES: ["Vitória", "Vila Velha", "Serra"],
    GO: ["Goiânia", "Aparecida de Goiânia", "Anápolis"],
    MA: ["São Luís", "Imperatriz", "Timon"],
    MT: ["Cuiabá", "Várzea Grande", "Rondonópolis"],
    MS: ["Campo Grande", "Dourados", "Três Lagoas"],
    MG: ["Belo Horizonte", "Uberlândia", "Contagem"],
    PA: ["Belém", "Santarém", "Ananindeua"],
    PB: ["João Pessoa", "Campina Grande", "Santa Rita"],
    PR: ["Curitiba", "Londrina", "Maringá"],
    PE: ["Recife", "Jaboatão dos Guararapes", "Olinda"],
    PI: ["Teresina", "Parnaíba", "Picos"],
    RJ: ["Rio de Janeiro", "Niterói", "Petrópolis"],
    RN: ["Natal", "Mossoró", "Parnamirim"],
    RS: ["Porto Alegre", "Caxias do Sul", "Pelotas"],
    RO: ["Porto Velho", "Ji-Paraná", "Ariquemes"],
    RR: ["Boa Vista", "Rorainópolis", "Caracaraí"],
    SC: ["Florianópolis", "Joinville", "Blumenau"],
    SP: ["São Paulo", "Campinas", "Santos"],
    SE: ["Aracaju", "Nossa Senhora do Socorro", "Itabaiana"],
    TO: ["Palmas", "Araguaína", "Gurupi"],
};

const UF_OPTIONS = Object.keys(UF_CIDADES);

const PLANS = [
    "Particular",
    "Bradesco Saúde",
    "SulAmérica",
    "Unimed",
    "Amil",
    "NotreDame Intermédica",
    "Hapvida",
    "Outro",
];

const SEX_OPTIONS = ["Masculino", "Feminino", "Outro", "Prefiro não informar"];

// Evita erro de hydration: valor fixo inicial
const initialPatientCode = 123456;

function onlyDigits(value) {
    return value.replace(/\D/g, "");
}

function maskCPF(value) {
    const digits = onlyDigits(value).slice(0, 11);
    return digits
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

function maskPhone(value) {
    const digits = onlyDigits(value).slice(0, 11);
    if (digits.length <= 10) {
        return digits
            .replace(/(\d{2})(\d)/, "($1) $2")
            .replace(/(\d{4})(\d)/, "$1-$2");
    }
    return digits
        .replace(/(\d{2})(\d)/, "($1) $2")
        .replace(/(\d{5})(\d)/, "$1-$2");
}

function maskCEP(value) {
    return onlyDigits(value).slice(0, 8).replace(/(\d{5})(\d)/, "$1-$2");
}

function fieldClass(error) {
    return [
        "w-full rounded-2xl border bg-white/95 px-4 py-3 text-slate-900 outline-none transition",
        "placeholder:text-slate-400 focus:border-sky-500 focus:ring-4 focus:ring-sky-100",
        error ? "border-rose-400" : "border-slate-200",
    ].join(" ");
}

function Label({ htmlFor, children }) {
    return (
        <label htmlFor={htmlFor} className="mb-2 block text-sm font-semibold text-slate-700">
            {children}
        </label>
    );
}

function SectionCard({ icon: Icon, title, subtitle, children }) {
    return (
        <section className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm md:p-6">
            <div className="mb-5 flex items-start gap-3">
                <div className="rounded-2xl bg-sky-50 p-3 text-sky-600">
                    <span className="text-lg">📌</span>
                </div>
                <div>
                    <h2 className="text-lg font-bold text-slate-900 md:text-xl">{title}</h2>
                    <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
                </div>
            </div>
            {children}
        </section>
    );
}

export default function CadastroPacientesTablet() {
    const [patientCode, setPatientCode] = useState(initialPatientCode);

    // Gera código apenas no client (evita hydration mismatch)
    React.useEffect(() => {
        setPatientCode(Math.floor(100000 + Math.random() * 900000));
    }, []);
    const [form, setForm] = useState({
        nomeCompleto: "",
        dataNascimento: "",
        cpf: "",
        sexo: "",
        telefone: "",
        email: "",
        cep: "",
        enderecoCompleto: "",
        numero: "",
        complemento: "",
        bairro: "",
        uf: "SP",
        cidade: "São Paulo",
        planoSaude: "",
        numeroCarteirinha: "",
        validadePlano: "",
        lgpd: false,
    });

    const [submitted, setSubmitted] = useState(false);
    const [touched, setTouched] = useState({});

    const cidades = useMemo(() => UF_CIDADES[form.uf] || [], [form.uf]);

    const errors = useMemo(() => {
        const next = {};
        if (!form.nomeCompleto.trim()) next.nomeCompleto = "Informe o nome completo.";
        if (!form.dataNascimento) next.dataNascimento = "Selecione a data de nascimento.";
        if (onlyDigits(form.cpf).length !== 11) next.cpf = "CPF deve ter 11 dígitos.";
        if (!form.sexo) next.sexo = "Selecione uma opção.";
        if (onlyDigits(form.telefone).length < 10) next.telefone = "Telefone incompleto.";
        if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Informe um e-mail válido.";
        if (onlyDigits(form.cep).length !== 8) next.cep = "CEP deve ter 8 dígitos.";
        if (!form.enderecoCompleto.trim()) next.enderecoCompleto = "Informe o endereço.";
        if (!form.numero.trim()) next.numero = "Informe o número.";
        if (!form.bairro.trim()) next.bairro = "Informe o bairro.";
        if (!form.uf) next.uf = "Selecione a UF.";
        if (!form.cidade) next.cidade = "Selecione a cidade.";
        if (!form.planoSaude) next.planoSaude = "Selecione o plano.";
        if (!form.numeroCarteirinha.trim()) next.numeroCarteirinha = "Informe o número da carteirinha.";
        if (!form.validadePlano) next.validadePlano = "Selecione a data de validade.";
        if (!form.lgpd) next.lgpd = "É necessário autorizar o uso dos dados.";
        return next;
    }, [form]);

    const hasErrors = Object.keys(errors).length > 0;

    function handleChange(key, value) {
        setForm((prev) => ({ ...prev, [key]: value }));
        setSubmitted(false);
    }

    function handleUfChange(value) {
        const cidadesDaUf = UF_CIDADES[value] || [];
        setForm((prev) => ({
            ...prev,
            uf: value,
            cidade: cidadesDaUf.includes(prev.cidade) ? prev.cidade : (cidadesDaUf[0] || ""),
        }));
    }

    function markTouched(key) {
        setTouched((prev) => ({ ...prev, [key]: true }));
    }

    function handleSubmit(e) {
        e.preventDefault();
        setTouched({
            nomeCompleto: true,
            dataNascimento: true,
            cpf: true,
            sexo: true,
            telefone: true,
            email: true,
            cep: true,
            enderecoCompleto: true,
            numero: true,
            bairro: true,
            uf: true,
            cidade: true,
            planoSaude: true,
            numeroCarteirinha: true,
            validadePlano: true,
            lgpd: true,
        });

        if (!hasErrors) {
            setSubmitted(true);
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-100 via-sky-50 to-cyan-100 p-4 text-slate-900 md:p-6">
            <div className="mx-auto max-w-7xl">
                <header className="mb-4 rounded-[32px] border border-slate-200 bg-white/80 p-5 shadow-sm backdrop-blur md:mb-6 md:p-6">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex items-start gap-4">
                            <div className="rounded-[24px] bg-sky-600 p-4 text-white shadow-lg shadow-sky-200">
                                <span className="text-2xl">👤</span>
                            </div>
                            <div>
                                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-600">
                                    Clínica médica · Cadastro de pacientes
                                </p>
                                <h1 className="mt-1 text-2xl font-black tracking-tight md:text-3xl">
                                    Novo Paciente
                                </h1>
                                <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 md:text-base">
                                    Protótipo responsivo pensado para tablets e iPads, com foco em legibilidade,
                                    uso confortável por toque e navegação clara entre os dados do paciente.
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3 lg:w-[520px]">
                            <div className="rounded-2xl bg-slate-50 p-4">
                                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Código</p>
                                <p className="mt-1 text-lg font-bold text-slate-900">#{patientCode}</p>
                            </div>
                            <div className="rounded-2xl bg-slate-50 p-4">
                                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Status</p>
                                <p className="mt-1 text-lg font-bold text-sky-700">Interface pronta</p>
                            </div>
                            <div className="rounded-2xl bg-slate-50 p-4">
                                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">LGPD</p>
                                <p className="mt-1 text-lg font-bold text-emerald-600">Autorizado</p>
                            </div>
                        </div>
                    </div>
                </header>

                <main className="grid gap-4 lg:grid-cols-[1.55fr_0.75fr] lg:items-start">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <SectionCard
                            icon={() => <span>👤</span>}
                            title="Informações do Paciente"
                            subtitle="Dados principais para identificação e contato."
                        >
                            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                <div>
                                    <Label htmlFor="codigo">Código do Paciente</Label>
                                    <input
                                        id="codigo"
                                        value={patientCode}
                                        readOnly
                                        className="w-full rounded-2xl border border-slate-200 bg-slate-100 px-4 py-3 font-semibold text-slate-700 outline-none"
                                        aria-readonly="true"
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <Label htmlFor="nomeCompleto">Nome Completo</Label>
                                    <input
                                        id="nomeCompleto"
                                        value={form.nomeCompleto}
                                        onChange={(e) => handleChange("nomeCompleto", e.target.value)}
                                        onBlur={() => markTouched("nomeCompleto")}
                                        className={fieldClass(touched.nomeCompleto && errors.nomeCompleto)}
                                        placeholder="Digite o nome completo"
                                        aria-invalid={Boolean(touched.nomeCompleto && errors.nomeCompleto)}
                                    />
                                    {touched.nomeCompleto && errors.nomeCompleto && (
                                        <p className="mt-2 text-sm text-rose-600">{errors.nomeCompleto}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="dataNascimento">Data de Nascimento</Label>
                                    <input
                                        id="dataNascimento"
                                        type="date"
                                        value={form.dataNascimento}
                                        onChange={(e) => handleChange("dataNascimento", e.target.value)}
                                        onBlur={() => markTouched("dataNascimento")}
                                        className={fieldClass(touched.dataNascimento && errors.dataNascimento)}
                                        aria-invalid={Boolean(touched.dataNascimento && errors.dataNascimento)}
                                    />
                                    {touched.dataNascimento && errors.dataNascimento && (
                                        <p className="mt-2 text-sm text-rose-600">{errors.dataNascimento}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="cpf">CPF</Label>
                                    <input
                                        id="cpf"
                                        inputMode="numeric"
                                        value={form.cpf}
                                        onChange={(e) => handleChange("cpf", maskCPF(e.target.value))}
                                        onBlur={() => markTouched("cpf")}
                                        className={fieldClass(touched.cpf && errors.cpf)}
                                        placeholder="000.000.000-00"
                                        aria-invalid={Boolean(touched.cpf && errors.cpf)}
                                    />
                                    {touched.cpf && errors.cpf && <p className="mt-2 text-sm text-rose-600">{errors.cpf}</p>}
                                </div>

                                <div>
                                    <Label htmlFor="sexo">Sexo</Label>
                                    <select
                                        id="sexo"
                                        value={form.sexo}
                                        onChange={(e) => handleChange("sexo", e.target.value)}
                                        onBlur={() => markTouched("sexo")}
                                        className={fieldClass(touched.sexo && errors.sexo)}
                                        aria-invalid={Boolean(touched.sexo && errors.sexo)}
                                    >
                                        <option value="">Selecione</option>
                                        {SEX_OPTIONS.map((option) => (
                                            <option key={option} value={option}>
                                                {option}
                                            </option>
                                        ))}
                                    </select>
                                    {touched.sexo && errors.sexo && <p className="mt-2 text-sm text-rose-600">{errors.sexo}</p>}
                                </div>

                                <div>
                                    <Label htmlFor="telefone">Telefone de Contato</Label>
                                    <input
                                        id="telefone"
                                        inputMode="numeric"
                                        value={form.telefone}
                                        onChange={(e) => handleChange("telefone", maskPhone(e.target.value))}
                                        onBlur={() => markTouched("telefone")}
                                        className={fieldClass(touched.telefone && errors.telefone)}
                                        placeholder="(00) 00000-0000"
                                        aria-invalid={Boolean(touched.telefone && errors.telefone)}
                                    />
                                    {touched.telefone && errors.telefone && (
                                        <p className="mt-2 text-sm text-rose-600">{errors.telefone}</p>
                                    )}
                                </div>

                                <div className="md:col-span-2 xl:col-span-1">
                                    <Label htmlFor="email">E-mail</Label>
                                    <input
                                        id="email"
                                        type="email"
                                        value={form.email}
                                        onChange={(e) => handleChange("email", e.target.value)}
                                        onBlur={() => markTouched("email")}
                                        className={fieldClass(touched.email && errors.email)}
                                        placeholder="paciente@exemplo.com"
                                        aria-invalid={Boolean(touched.email && errors.email)}
                                    />
                                    {touched.email && errors.email && (
                                        <p className="mt-2 text-sm text-rose-600">{errors.email}</p>
                                    )}
                                </div>
                            </div>
                        </SectionCard>

                        <SectionCard
                            icon={() => <span>📍</span>}
                            title="Endereço"
                            subtitle="Campos organizados para digitação rápida em telas sensíveis ao toque."
                        >
                            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                <div>
                                    <Label htmlFor="cep">CEP</Label>
                                    <input
                                        id="cep"
                                        inputMode="numeric"
                                        value={form.cep}
                                        onChange={(e) => handleChange("cep", maskCEP(e.target.value))}
                                        onBlur={() => markTouched("cep")}
                                        className={fieldClass(touched.cep && errors.cep)}
                                        placeholder="00000-000"
                                        aria-invalid={Boolean(touched.cep && errors.cep)}
                                    />
                                    {touched.cep && errors.cep && <p className="mt-2 text-sm text-rose-600">{errors.cep}</p>}
                                </div>

                                <div className="md:col-span-2">
                                    <Label htmlFor="enderecoCompleto">Endereço Completo</Label>
                                    <input
                                        id="enderecoCompleto"
                                        value={form.enderecoCompleto}
                                        onChange={(e) => handleChange("enderecoCompleto", e.target.value)}
                                        onBlur={() => markTouched("enderecoCompleto")}
                                        className={fieldClass(touched.enderecoCompleto && errors.enderecoCompleto)}
                                        placeholder="Rua, avenida, travessa..."
                                        aria-invalid={Boolean(touched.enderecoCompleto && errors.enderecoCompleto)}
                                    />
                                    {touched.enderecoCompleto && errors.enderecoCompleto && (
                                        <p className="mt-2 text-sm text-rose-600">{errors.enderecoCompleto}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="numero">Número</Label>
                                    <input
                                        id="numero"
                                        inputMode="numeric"
                                        value={form.numero}
                                        onChange={(e) => handleChange("numero", e.target.value)}
                                        onBlur={() => markTouched("numero")}
                                        className={fieldClass(touched.numero && errors.numero)}
                                        placeholder="123"
                                        aria-invalid={Boolean(touched.numero && errors.numero)}
                                    />
                                    {touched.numero && errors.numero && (
                                        <p className="mt-2 text-sm text-rose-600">{errors.numero}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="complemento">Complemento</Label>
                                    <input
                                        id="complemento"
                                        value={form.complemento}
                                        onChange={(e) => handleChange("complemento", e.target.value)}
                                        className={fieldClass()}
                                        placeholder="Apto, bloco, referência..."
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="bairro">Bairro</Label>
                                    <input
                                        id="bairro"
                                        value={form.bairro}
                                        onChange={(e) => handleChange("bairro", e.target.value)}
                                        onBlur={() => markTouched("bairro")}
                                        className={fieldClass(touched.bairro && errors.bairro)}
                                        placeholder="Digite o bairro"
                                        aria-invalid={Boolean(touched.bairro && errors.bairro)}
                                    />
                                    {touched.bairro && errors.bairro && (
                                        <p className="mt-2 text-sm text-rose-600">{errors.bairro}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="uf">UF</Label>
                                    <select
                                        id="uf"
                                        value={form.uf}
                                        onChange={(e) => handleUfChange(e.target.value)}
                                        onBlur={() => markTouched("uf")}
                                        className={fieldClass(touched.uf && errors.uf)}
                                        aria-invalid={Boolean(touched.uf && errors.uf)}
                                    >
                                        {UF_OPTIONS.map((uf) => (
                                            <option key={uf} value={uf}>
                                                {uf}
                                            </option>
                                        ))}
                                    </select>
                                    {touched.uf && errors.uf && <p className="mt-2 text-sm text-rose-600">{errors.uf}</p>}
                                </div>

                                <div className="md:col-span-2 xl:col-span-1">
                                    <Label htmlFor="cidade">Cidade</Label>
                                    <select
                                        id="cidade"
                                        value={form.cidade}
                                        onChange={(e) => handleChange("cidade", e.target.value)}
                                        onBlur={() => markTouched("cidade")}
                                        className={fieldClass(touched.cidade && errors.cidade)}
                                        aria-invalid={Boolean(touched.cidade && errors.cidade)}
                                    >
                                        {cidades.map((cidade) => (
                                            <option key={cidade} value={cidade}>
                                                {cidade}
                                            </option>
                                        ))}
                                    </select>
                                    {touched.cidade && errors.cidade && (
                                        <p className="mt-2 text-sm text-rose-600">{errors.cidade}</p>
                                    )}
                                </div>
                            </div>
                        </SectionCard>

                        <SectionCard
                            icon={() => <span>📅</span>}
                            title="Informações Adicionais"
                            subtitle="Dados do convênio e consentimento para uso dos dados, conforme LGPD."
                        >
                            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                <div>
                                    <Label htmlFor="planoSaude">Plano de Saúde</Label>
                                    <select
                                        id="planoSaude"
                                        value={form.planoSaude}
                                        onChange={(e) => handleChange("planoSaude", e.target.value)}
                                        onBlur={() => markTouched("planoSaude")}
                                        className={fieldClass(touched.planoSaude && errors.planoSaude)}
                                        aria-invalid={Boolean(touched.planoSaude && errors.planoSaude)}
                                    >
                                        <option value="">Selecione</option>
                                        {PLANS.map((plan) => (
                                            <option key={plan} value={plan}>
                                                {plan}
                                            </option>
                                        ))}
                                    </select>
                                    {touched.planoSaude && errors.planoSaude && (
                                        <p className="mt-2 text-sm text-rose-600">{errors.planoSaude}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="numeroCarteirinha">Número da Carteirinha</Label>
                                    <input
                                        id="numeroCarteirinha"
                                        value={form.numeroCarteirinha}
                                        onChange={(e) => handleChange("numeroCarteirinha", e.target.value)}
                                        onBlur={() => markTouched("numeroCarteirinha")}
                                        className={fieldClass(touched.numeroCarteirinha && errors.numeroCarteirinha)}
                                        placeholder="Digite o número"
                                        aria-invalid={Boolean(touched.numeroCarteirinha && errors.numeroCarteirinha)}
                                    />
                                    {touched.numeroCarteirinha && errors.numeroCarteirinha && (
                                        <p className="mt-2 text-sm text-rose-600">{errors.numeroCarteirinha}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="validadePlano">Data de Validade do Plano</Label>
                                    <input
                                        id="validadePlano"
                                        type="date"
                                        value={form.validadePlano}
                                        onChange={(e) => handleChange("validadePlano", e.target.value)}
                                        onBlur={() => markTouched("validadePlano")}
                                        className={fieldClass(touched.validadePlano && errors.validadePlano)}
                                        aria-invalid={Boolean(touched.validadePlano && errors.validadePlano)}
                                    />
                                    {touched.validadePlano && errors.validadePlano && (
                                        <p className="mt-2 text-sm text-rose-600">{errors.validadePlano}</p>
                                    )}
                                </div>
                            </div>

                            <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                                <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-slate-700">
                                    <input
                                        id="lgpd"
                                        type="checkbox"
                                        checked={form.lgpd}
                                        onChange={(e) => handleChange("lgpd", e.target.checked)}
                                        onBlur={() => markTouched("lgpd")}
                                        className="mt-1 h-5 w-5 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                                        aria-invalid={Boolean(touched.lgpd && errors.lgpd)}
                                    />
                                    <span>
                                        Autorizo o uso dos meus dados para fins de agendamento e atendimento médico,
                                        conforme LGPD.
                                    </span>
                                </label>
                                {touched.lgpd && errors.lgpd && <p className="mt-2 text-sm text-rose-600">{errors.lgpd}</p>}
                            </div>
                        </SectionCard>

                        <div className="flex flex-col gap-3 rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between md:p-5">
                            <div className="text-sm text-slate-600">
                                <span className="font-semibold text-slate-900">Dica de uso:</span> layout pensado para toque,
                                leitura rápida e preenchimento sem excesso de deslocamento vertical.
                            </div>
                            <button
                                type="submit"
                                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-sky-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-sky-200 transition hover:bg-sky-700 focus:outline-none focus:ring-4 focus:ring-sky-200"
                            >
                                <span>✔️</span>
                                Salvar Cadastro
                            </button>
                        </div>
                    </form>

                    <aside className="space-y-4 lg:sticky lg:top-6">
                        <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
                            <h3 className="text-lg font-bold text-slate-900">Resumo do cadastro</h3>
                            <p className="mt-1 text-sm text-slate-500">Pré-visualização dos principais campos preenchidos.</p>

                            <div className="mt-5 space-y-3 text-sm">
                                <InfoRow label="Paciente" value={form.nomeCompleto || "—"} />
                                <InfoRow label="Contato" value={form.telefone || "—"} />
                                <InfoRow label="Cidade" value={form.cidade || "—"} />
                                <InfoRow label="Plano" value={form.planoSaude || "—"} />
                            </div>
                        </div>

                        <div className="rounded-[28px] border border-slate-200 bg-slate-900 p-5 text-white shadow-sm">
                            <h3 className="text-lg font-bold">Acessibilidade e usabilidade</h3>
                            <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-300">
                                <li>• Botões e campos com área grande para toque.</li>
                                <li>• Contraste alto e hierarquia visual clara.</li>
                                <li>• Campos agrupados por sessão para leitura rápida.</li>
                                <li>• Cidade dinâmica baseada na UF selecionada.</li>
                            </ul>
                        </div>

                        {submitted && !hasErrors && (
                            <div className="rounded-[28px] border border-emerald-200 bg-emerald-50 p-5 text-emerald-900 shadow-sm">
                                <h3 className="text-lg font-bold">Cadastro salvo com sucesso</h3>
                                <p className="mt-2 text-sm leading-6">
                                    O protótipo simulou a submissão do formulário com validação básica e resposta visual.
                                </p>
                            </div>
                        )}
                    </aside>
                </main>
            </div>
        </div>
    );
}

function InfoRow({ label, value }) {
    return (
        <div className="flex items-center justify-between gap-4 rounded-2xl bg-slate-50 px-4 py-3">
            <span className="font-medium text-slate-500">{label}</span>
            <span className="max-w-[60%] truncate font-semibold text-slate-900">{value}</span>
        </div>
    );
}
