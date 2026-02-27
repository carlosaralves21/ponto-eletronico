// main.js - versão completa com todas as correções solicitadas (26/02/2026)

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.1/firebase-app.js";
import { getFirestore, collection, addDoc, doc, updateDoc, getDocs, getDoc, setDoc, query, where } from "https://www.gstatic.com/firebasejs/10.13.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDdwSS5NsLdmzxVe5SnK79wkvlTkY5xAFA",
  authDomain: "pontoeletronicocarlos.firebaseapp.com",
  projectId: "pontoeletronicocarlos",
  storageBucket: "pontoeletronicocarlos.firebasestorage.app",
  messagingSenderId: "807174962515",
  appId: "1:807174962515:web:2a80827b6df47dcb65b5a6",
  measurementId: "G-807K7XDVBF"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

console.log("✅ Firebase inicializado e main.js carregado!");

let funcionarioAtualId = null;

document.addEventListener('DOMContentLoaded', () => {
    console.log("Página carregada. Ativando botões...");

    const titulo = document.getElementById('nomeEmpresa');
    if (titulo) titulo.textContent = "TESTE: JavaScript está rodando!";

    function abrirModal(id) {
        const modal = document.getElementById(id);
        if (modal) modal.style.display = 'block';
    }

    function fecharModal(id) {
        const modal = document.getElementById(id);
        if (modal) modal.style.display = 'none';
    }

    // Botões principais
    document.getElementById('btnSelecionarFuncionario')?.addEventListener('click', () => {
        carregarListaFuncionarios();
        abrirModal('modalFuncionarios');
    });

    document.getElementById('btnNovoFuncionario')?.addEventListener('click', () => abrirModal('modalCadastroFuncionario'));

    document.getElementById('btnConfigFuncionario')?.addEventListener('click', () => {
        if (!funcionarioAtualId) {
            alert('Selecione um funcionário primeiro!');
            return;
        }
        carregarConfigAtual();
        abrirModal('modalConfigFuncionario');
    });

    document.querySelectorAll('.close').forEach(btn => {
        btn.addEventListener('click', () => btn.closest('.modal').style.display = 'none');
    });

    window.addEventListener('click', (event) => {
        if (event.target.classList.contains('modal')) event.target.style.display = 'none';
    });

    // Cadastro de funcionário
    const btnCadastrar = document.getElementById('btnCadastrarFuncionario');
    if (btnCadastrar) {
        btnCadastrar.addEventListener('click', async () => {
            const nome = document.getElementById('novoNome')?.value.trim() || '';
            const cpf = document.getElementById('novoCpf')?.value.trim() || '';
            const cargo = document.getElementById('novoCargo')?.value.trim() || '';
            const salarioStr = document.getElementById('novoSalario')?.value.trim() || '';
            const horasBase = parseInt(document.getElementById('novoHorasBase')?.value) || 220;

            if (!nome || !salarioStr) {
                alert('Nome e Salário são obrigatórios!');
                return;
            }

            let salario = salarioStr.replace('R$', '').replace(/\s/g, '').replace(/\./g, '').replace(',', '.').trim();
            salario = parseFloat(salario) || 0;

            if (salario <= 0) {
                alert('Salário deve ser maior que zero!');
                return;
            }

            const novoFuncionario = {
                nome,
                cpf,
                cargo,
                salario: Number(salario),
                horasBase,
                dataCadastro: new Date().toISOString(),
                config: {
                    percentualHE: 50,
                    entradaPadrao: '08:00',
                    saidaPadrao: '17:00',
                    almoco: 60
                }
            };

            try {
                const docRef = await addDoc(collection(db, "funcionarios"), novoFuncionario);
                alert(`Funcionário ${nome} cadastrado com sucesso!\nID: ${docRef.id}`);
                ['novoNome', 'novoCpf', 'novoCargo', 'novoSalario'].forEach(id => document.getElementById(id).value = '');
                document.getElementById('novoHorasBase').value = '220';
                fecharModal('modalCadastroFuncionario');
            } catch (error) {
                alert("Erro ao cadastrar: " + error.message);
            }
        });
    }

    // Carregar lista de funcionários
    async function carregarListaFuncionarios() {
        const listaDiv = document.getElementById('listaFuncionarios');
        if (!listaDiv) return;

        listaDiv.innerHTML = '<p>Carregando funcionários...</p>';

        try {
            const querySnapshot = await getDocs(collection(db, "funcionarios"));
            listaDiv.innerHTML = '';

            if (querySnapshot.empty) {
                listaDiv.innerHTML = '<p>Nenhum funcionário cadastrado ainda.</p>';
                return;
            }

            querySnapshot.forEach((doc) => {
                const data = doc.data();
                const salarioFormatado = typeof data.salario === 'number' 
                    ? data.salario.toFixed(2) 
                    : (parseFloat(data.salario) || 0).toFixed(2);

                const item = document.createElement('div');
                item.className = 'funcionario-item';
                item.innerHTML = `
                    <strong>${data.nome}</strong><br>
                    <small>CPF: ${data.cpf || 'Não informado'} | Cargo: ${data.cargo || 'Não informado'} | Salário: R$ ${salarioFormatado}</small>
                `;
                item.onclick = () => {
                    funcionarioAtualId = doc.id;
                    document.getElementById('nomeFuncionarioAtual').textContent = data.nome;
                    const registrosDiv = document.getElementById('registros');
                    if (registrosDiv) registrosDiv.innerHTML = '';
                    const resultadoDiv = document.getElementById('resultadoCompleto');
                    if (resultadoDiv) resultadoDiv.innerHTML = '';
                    alert(`Funcionário selecionado: ${data.nome}`);
                    fecharModal('modalFuncionarios');
                };
                listaDiv.appendChild(item);
            });
        } catch (error) {
            console.error("Erro ao carregar lista:", error);
            listaDiv.innerHTML = '<p>Erro ao carregar lista: ' + error.message + '</p>';
        }
    }

    // Carregar configurações atuais
    async function carregarConfigAtual() {
        if (!funcionarioAtualId) return;

        try {
            const docRef = doc(db, "funcionarios", funcionarioAtualId);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                const data = docSnap.data();
                const config = data.config || {};

                document.getElementById('configValeTransporte').value = data.valeTransporte ? 'R$ ' + data.valeTransporte.toFixed(2) : 'R$ 0,00';
                document.getElementById('configValeRefeicao').value = data.valeRefeicao ? 'R$ ' + data.valeRefeicao.toFixed(2) : 'R$ 0,00';
                document.getElementById('configGratificacaoDesconto').value = data.gratificacaoDesconto ? 'R$ ' + data.gratificacaoDesconto.toFixed(2) : 'R$ 0,00';
                document.getElementById('configGratificacaoSemDesconto').value = data.gratificacaoSemDesconto ? 'R$ ' + data.gratificacaoSemDesconto.toFixed(2) : 'R$ 0,00';
                document.getElementById('configPercentualHE').value = config.percentualHE || 50;
                document.getElementById('configEntradaPadrao').value = config.entradaPadrao || '08:00';
                document.getElementById('configSaidaPadrao').value = config.saidaPadrao || '17:00';
            } else {
                alert('Funcionário não encontrado!');
            }
        } catch (error) {
            console.error("Erro ao carregar configs:", error);
            alert("Erro ao carregar configs: " + error.message);
        }
    }

    // Salvar Configurações do Funcionário
    const btnSalvarConfig = document.getElementById('btnSalvarConfig');
    if (btnSalvarConfig) {
        btnSalvarConfig.addEventListener('click', async () => {
            if (!funcionarioAtualId) {
                alert('Selecione um funcionário primeiro!');
                return;
            }

            const valeTransporte = parseFloat(document.getElementById('configValeTransporte')?.value.replace('R$', '').replace(',', '.') || '0');
            const valeRefeicao = parseFloat(document.getElementById('configValeRefeicao')?.value.replace('R$', '').replace(',', '.') || '0');
            const gratificacaoDesconto = parseFloat(document.getElementById('configGratificacaoDesconto')?.value.replace('R$', '').replace(',', '.') || '0');
            const gratificacaoSemDesconto = parseFloat(document.getElementById('configGratificacaoSemDesconto')?.value.replace('R$', '').replace(',', '.') || '0');
            const percentualHE = parseInt(document.getElementById('configPercentualHE')?.value || '50');
            const entradaPadrao = document.getElementById('configEntradaPadrao')?.value || '08:00';
            const saidaPadrao = document.getElementById('configSaidaPadrao')?.value || '17:00';

            const atualizacao = {
                valeTransporte,
                valeRefeicao,
                gratificacaoDesconto,
                gratificacaoSemDesconto,
                config: {
                    percentualHE,
                    entradaPadrao,
                    saidaPadrao
                },
                dataAtualizacao: new Date().toISOString()
            };

            try {
                const funcionarioRef = doc(db, "funcionarios", funcionarioAtualId);
                await updateDoc(funcionarioRef, atualizacao);
                alert("Configurações salvas com sucesso!");
                fecharModal('modalConfigFuncionario');
            } catch (error) {
                alert("Erro ao salvar configurações: " + error.message);
            }
        });
    }

    // Registro de Ponto
    const tiposPonto = [
        { id: 'btnEntrada', tipo: 'entrada' },
        { id: 'btnSaidaAlmoco', tipo: 'saida-almoco' },
        { id: 'btnRetornoAlmoco', tipo: 'retorno-almoco' },
        { id: 'btnSaida', tipo: 'saida' }
    ];

    tiposPonto.forEach(({ id, tipo }) => {
        const btn = document.getElementById(id);
        if (btn) {
            btn.addEventListener('click', async () => {
                if (!funcionarioAtualId) {
                    alert('Selecione um funcionário primeiro!');
                    return;
                }

                const hoje = new Date().toLocaleDateString('pt-BR');
                const hora = new Date().toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit'});

                try {
                    const q = query(collection(db, "pontos"), where("funcId", "==", funcionarioAtualId), where("data", "==", hoje), where("tipo", "==", tipo));
                    const querySnapshot = await getDocs(q);

                    if (!querySnapshot.empty) {
                        alert(`Já existe registro de ${tipo} hoje!`);
                        return;
                    }

                    const ponto = {
                        funcId: funcionarioAtualId,
                        funcionario: document.getElementById('nomeFuncionarioAtual').textContent,
                        tipo,
                        data: hoje,
                        hora,
                        timestamp: new Date().toISOString()
                    };

                    const docRef = await addDoc(collection(db, "pontos"), ponto);
                    alert(`Registro de ${tipo.toUpperCase()} salvo com sucesso às ${hora}!`);

                    const registrosDiv = document.getElementById('registros');
                    if (registrosDiv) {
                        const item = document.createElement('div');
                        item.className = 'registro-item';
                        item.innerHTML = `
                            <span>${hoje} - ${hora} - ${tipo.toUpperCase()}</span>
                        `;
                        registrosDiv.appendChild(item);
                    }
                } catch (error) {
                    alert("Erro ao registrar ponto: " + error.message);
                }
            });
        }
    });

    // Hora Extra e Falta (mantido)
    const btnHoraExtra = document.getElementById('btnHoraExtra');
    if (btnHoraExtra) {
        btnHoraExtra.addEventListener('click', async () => {
            if (!funcionarioAtualId) {
                alert('Selecione um funcionário primeiro!');
                return;
            }

            const horas = prompt("Quantas horas extras?");
            if (!horas || isNaN(horas)) return;

            const data = prompt("Data (DD/MM/AAAA):", new Date().toLocaleDateString('pt-BR'));
            if (!data) return;

            try {
                const he = {
                    funcId: funcionarioAtualId,
                    funcionario: document.getElementById('nomeFuncionarioAtual').textContent,
                    data,
                    horas: parseFloat(horas),
                    timestamp: new Date().toISOString()
                };
                await addDoc(collection(db, "horasExtras"), he);
                alert(`${horas}h extra registrada com sucesso!`);
            } catch (error) {
                alert("Erro ao registrar hora extra: " + error.message);
            }
        });
    }

    const btnFalta = document.getElementById('btnFalta');
    if (btnFalta) {
        btnFalta.addEventListener('click', async () => {
            if (!funcionarioAtualId) {
                alert('Selecione um funcionário primeiro!');
                return;
            }

            const data = prompt("Data da falta (DD/MM/AAAA):", new Date().toLocaleDateString('pt-BR'));
            if (!data) return;

            const motivo = prompt("Motivo da falta (opcional):") || "Falta injustificada";

            try {
                const falta = {
                    funcId: funcionarioAtualId,
                    funcionario: document.getElementById('nomeFuncionarioAtual').textContent,
                    data,
                    motivo,
                    timestamp: new Date().toISOString()
                };
                await addDoc(collection(db, "faltas"), falta);
                alert(`Falta registrada com sucesso!`);
            } catch (error) {
                alert("Erro ao registrar falta: " + error.message);
            }
        });
    }

    // Registro da Empresa
    async function carregarDadosEmpresa() {
        try {
            const docRef = doc(db, "empresa", "dados");
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                const data = docSnap.data();
                document.getElementById('empresaNome').value = data.nome || '';
                document.getElementById('empresaCNPJ').value = data.cnpj || '';
                document.getElementById('empresaEndereco').value = data.endereco || '';
                document.getElementById('nomeEmpresa').textContent = data.nome || 'MINHA EMPRESA LTDA';
                document.getElementById('cnpjEmpresa').textContent = data.cnpj ? `CNPJ: ${data.cnpj}` : 'CNPJ: 00.000.000/0001-00';
            }
        } catch (error) {
            console.error("Erro ao carregar dados da empresa:", error);
        }
    }

    const btnSalvarEmpresa = document.getElementById('btnSalvarEmpresa');
    if (btnSalvarEmpresa) {
        btnSalvarEmpresa.addEventListener('click', async () => {
            const nome = document.getElementById('empresaNome')?.value.trim() || '';
            const cnpj = document.getElementById('empresaCNPJ')?.value.trim() || '';
            const endereco = document.getElementById('empresaEndereco')?.value.trim() || '';

            if (!nome) {
                alert('Razão Social é obrigatória!');
                return;
            }

            const dadosEmpresa = {
                nome,
                cnpj,
                endereco,
                dataAtualizacao: new Date().toISOString()
            };

            try {
                await setDoc(doc(db, "empresa", "dados"), dadosEmpresa, { merge: true });
                alert("Dados da empresa salvos com sucesso!");
                document.getElementById('nomeEmpresa').textContent = nome;
                document.getElementById('cnpjEmpresa').textContent = cnpj ? `CNPJ: ${cnpj}` : 'CNPJ: 00.000.000/0001-00';
            } catch (error) {
                alert("Erro ao salvar dados da empresa: " + error.message);
            }
        });
    }

    carregarDadosEmpresa();

    // Cálculo do Holerite com duas colunas
    const btnCalcularFolha = document.getElementById('btnCalcularFolha');
    if (btnCalcularFolha) {
        btnCalcularFolha.addEventListener('click', async () => {
            if (!funcionarioAtualId) {
                alert('Selecione um funcionário primeiro!');
                return;
            }

            try {
                const funcionarioRef = doc(db, "funcionarios", funcionarioAtualId);
                const funcionarioSnap = await getDoc(funcionarioRef);

                if (!funcionarioSnap.exists()) {
                    alert('Funcionário não encontrado!');
                    return;
                }

                const funcionario = funcionarioSnap.data();
                const salarioBase = funcionario.salario || 0;
                const horasBase = funcionario.horasBase || 220;
                const percentualHE = funcionario.config?.percentualHE || 50;
                const vt = funcionario.valeTransporte || 0;
                const va = funcionario.valeRefeicao || 0;
                const gratTributada = funcionario.gratificacaoDesconto || 0;
                const gratNaoTributada = funcionario.gratificacaoSemDesconto || 0;

                // Buscar dados do mês atual
                const mesAtual = new Date().toLocaleString('pt-BR', { month: '2-digit', year: 'numeric' });
                const qPontos = query(collection(db, "pontos"), where("funcId", "==", funcionarioAtualId));
                const pontosSnapshot = await getDocs(qPontos);
                let horasTrabalhadas = 0;
                pontosSnapshot.forEach((doc) => {
                    const ponto = doc.data();
                    if (ponto.data.includes(mesAtual) && ponto.tipo === 'entrada') horasTrabalhadas += 8;
                });

                const qExtras = query(collection(db, "horasExtras"), where("funcId", "==", funcionarioAtualId));
                const extrasSnapshot = await getDocs(qExtras);
                let horasExtras = 0;
                extrasSnapshot.forEach((doc) => {
                    const extra = doc.data();
                    if (extra.data.includes(mesAtual)) horasExtras += extra.horas;
                });

                const qFaltas = query(collection(db, "faltas"), where("funcId", "==", funcionarioAtualId));
                const faltasSnapshot = await getDocs(qFaltas);
                let faltas = 0;
                faltasSnapshot.forEach((doc) => {
                    const falta = doc.data();
                    if (falta.data.includes(mesAtual)) faltas += 1;
                });

                // Cálculo valor extras
                const valorExtras = horasExtras * (salarioBase / horasBase) * (1 + percentualHE / 100);

                // Cálculo INSS (inclui gratificação tributável)
                const baseInss = salarioBase + valorExtras + gratTributada;
                let inss = 0;
                if (baseInss <= 1412) inss = baseInss * 0.075;
                else if (baseInss <= 2666.68) inss = 1412 * 0.075 + (baseInss - 1412) * 0.09;
                else if (baseInss <= 4000.03) inss = 1412 * 0.075 + (2666.68 - 1412) * 0.09 + (baseInss - 2666.68) * 0.12;
                else if (baseInss <= 7786.02) inss = 1412 * 0.075 + (2666.68 - 1412) * 0.09 + (4000.03 - 2666.68) * 0.12 + (baseInss - 4000.03) * 0.14;
                else inss = 908.86;

                // Cálculo IRRF
                const baseIrrf = salarioBase + valorExtras + gratTributada - inss;
                let irrf = 0;
                if (baseIrrf > 4664.68) irrf = baseIrrf * 0.275 - 896.00;
                else if (baseIrrf > 3751.06) irrf = baseIrrf * 0.225 - 662.77;
                else if (baseIrrf > 2826.66) irrf = baseIrrf * 0.15 - 381.44;
                else if (baseIrrf > 2259.21) irrf = baseIrrf * 0.075 - 169.44;

                const descontoFaltas = faltas * (salarioBase / 30);
                const totalProventos = salarioBase + valorExtras + gratTributada + gratNaoTributada;
                const totalDescontos = inss + irrf + descontoFaltas + vt + va;
                const salarioLiquido = totalProventos - totalDescontos;

                // Abre holerite em nova janela
                const holeriteHtml = `
                    <h3>Holerite - ${funcionario.nome} - Mês Atual</h3>
                    <p>Empresa: ${document.getElementById('nomeEmpresa').textContent}</p>
                    <p>CNPJ: ${document.getElementById('cnpjEmpresa').textContent}</p>
                    <p>Endereço: ${document.getElementById('empresaEndereco').value || 'Não informado'}</p>
                    <hr>
                    <table style="width:100%; border-collapse: collapse;">
                        <tr style="background:#f0f0f0;">
                            <th style="border:1px solid #000; padding:8px;">Proventos</th>
                            <th style="border:1px solid #000; padding:8px;">Valor</th>
                            <th style="border:1px solid #000; padding:8px;">Descontos</th>
                            <th style="border:1px solid #000; padding:8px;">Valor</th>
                        </tr>
                        <tr>
                            <td style="border:1px solid #000; padding:8px;">Salário Base</td>
                            <td style="border:1px solid #000; padding:8px;">R$ ${salarioBase.toFixed(2)}</td>
                            <td style="border:1px solid #000; padding:8px;">INSS</td>
                            <td style="border:1px solid #000; padding:8px;">R$ ${inss.toFixed(2)}</td>
                        </tr>
                        <tr>
                            <td style="border:1px solid #000; padding:8px;">Horas Extras (${horasExtras}h)</td>
                            <td style="border:1px solid #000; padding:8px;">R$ ${valorExtras.toFixed(2)}</td>
                            <td style="border:1px solid #000; padding:8px;">IRRF</td>
                            <td style="border:1px solid #000; padding:8px;">R$ ${irrf.toFixed(2)}</td>
                        </tr>
                        <tr>
                            <td style="border:1px solid #000; padding:8px;">Gratificação Tributada</td>
                            <td style="border:1px solid #000; padding:8px;">R$ ${gratTributada.toFixed(2)}</td>
                            <td style="border:1px solid #000; padding:8px;">Faltas (${faltas})</td>
                            <td style="border:1px solid #000; padding:8px;">R$ ${descontoFaltas.toFixed(2)}</td>
                        </tr>
                        <tr>
                            <td style="border:1px solid #000; padding:8px;">Gratificação Não Tributada</td>
                            <td style="border:1px solid #000; padding:8px;">R$ ${gratNaoTributada.toFixed(2)}</td>
                            <td style="border:1px solid #000; padding:8px;">VT</td>
                            <td style="border:1px solid #000; padding:8px;">R$ ${vt.toFixed(2)}</td>
                        </tr>
                        <tr>
                            <td style="border:1px solid #000; padding:8px;">Total Proventos</td>
                            <td style="border:1px solid #000; padding:8px;"><strong>R$ ${totalProventos.toFixed(2)}</strong></td>
                            <td style="border:1px solid #000; padding:8px;">VA</td>
                            <td style="border:1px solid #000; padding:8px;">R$ ${va.toFixed(2)}</td>
                        </tr>
                        <tr>
                            <td colspan="2" style="border:1px solid #000; padding:12px; text-align:center; background:#e0e0e0;">
                                <strong>Salário Líquido: R$ ${salarioLiquido.toFixed(2)}</strong>
                            </td>
                            <td colspan="2" style="border:1px solid #000; padding:12px; text-align:center; background:#e0e0e0;">
                                <strong>Total Descontos: R$ ${totalDescontos.toFixed(2)}</strong>
                            </td>
                        </tr>
                    </table>
                    <br><br><hr>
                    <p style="text-align:center; margin-top:60px;">Assinatura do Empregado: _______________________________</p>
                `;

                const printWindow = window.open('', '_blank');
                printWindow.document.write(`
                    <html>
                    <head>
                        <title>Holerite - ${funcionario.nome}</title>
                        <style>
                            body { font-family: Arial, sans-serif; margin: 40px; }
                            table { width: 100%; border-collapse: collapse; }
                            th, td { border: 1px solid #000; padding: 8px; text-align: left; }
                            h3 { text-align: center; }
                            hr { margin: 30px 0; }
                        </style>
                    </head>
                    <body onload="window.print();">
                        ${holeriteHtml}
                    </body>
                    </html>
                `);
                printWindow.document.close();
                alert("Holerite gerado em nova janela. Confirme a impressão.");
            } catch (error) {
                console.error("Erro ao calcular holerite:", error);
                alert("Erro ao calcular holerite: " + error.message);
            }
        });
    }

    // Relatório Mensal Completo (linha única por dia)
    const btnRelatorioMensal = document.getElementById('btnRelatorioMensal');
    if (btnRelatorioMensal) {
        btnRelatorioMensal.addEventListener('click', async () => {
            if (!funcionarioAtualId) {
                alert('Selecione um funcionário primeiro!');
                return;
            }

            const mes = prompt("Mês/Ano (MM/AAAA):", new Date().toLocaleString('pt-BR', { month: '2-digit', year: 'numeric' }));
            if (!mes) return;

            try {
                const q = query(collection(db, "pontos"), where("funcId", "==", funcionarioAtualId));
                const pontosSnapshot = await getDocs(q);

                const pontosPorDia = {};
                pontosSnapshot.forEach((doc) => {
                    const ponto = doc.data();
                    if (ponto.data.includes(mes)) {
                        if (!pontosPorDia[ponto.data]) pontosPorDia[ponto.data] = {};
                        pontosPorDia[ponto.data][ponto.tipo] = ponto.hora;
                    }
                });

                let html = `
                    <h3>Folha de Ponto Mensal - ${document.getElementById('nomeFuncionarioAtual').textContent} - ${mes}</h3>
                    <p>Empresa: ${document.getElementById('nomeEmpresa').textContent}</p>
                    <p>CNPJ: ${document.getElementById('cnpjEmpresa').textContent}</p>
                    <p>Endereço: ${document.getElementById('empresaEndereco').value || 'Não informado'}</p>
                    <hr>
                    <table style="width:100%; border-collapse: collapse;">
                        <tr style="background:#f0f0f0;">
                            <th style="border:1px solid #000; padding:8px;">Data</th>
                            <th style="border:1px solid #000; padding:8px;">Entrada</th>
                            <th style="border:1px solid #000; padding:8px;">Saída Almoço</th>
                            <th style="border:1px solid #000; padding:8px;">Retorno Almoço</th>
                            <th style="border:1px solid #000; padding:8px;">Saída</th>
                            <th style="border:1px solid #000; padding:8px;">Observações</th>
                        </tr>`;

                Object.keys(pontosPorDia).sort().forEach(data => {
                    const pontoDia = pontosPorDia[data];
                    html += `<tr>
                                <td style="border:1px solid #000; padding:8px;">${data}</td>
                                <td style="border:1px solid #000; padding:8px;">${pontoDia['entrada'] || '-'}</td>
                                <td style="border:1px solid #000; padding:8px;">${pontoDia['saida-almoco'] || '-'}</td>
                                <td style="border:1px solid #000; padding:8px;">${pontoDia['retorno-almoco'] || '-'}</td>
                                <td style="border:1px solid #000; padding:8px;">${pontoDia['saida'] || '-'}</td>
                                <td style="border:1px solid #000; padding:8px;">-</td>
                            </tr>`;
                });

                html += '</table><br><br><hr><p style="text-align:center; margin-top:60px;">Assinatura do Empregado: _______________________________</p>';

                const printWindow = window.open('', '_blank');
                printWindow.document.write(`
                    <html>
                    <head>
                        <title>Folha de Ponto Mensal</title>
                        <style>
                            body { font-family: Arial, sans-serif; margin: 40px; }
                            table { width: 100%; border-collapse: collapse; }
                            th, td { border: 1px solid #000; padding: 8px; text-align: center; }
                            h3 { text-align: center; }
                            hr { margin: 30px 0; }
                        </style>
                    </head>
                    <body onload="window.print();">
                        ${html}
                    </body>
                    </html>
                `);
                printWindow.document.close();
                alert("Relatório mensal gerado em nova janela. Confirme a impressão.");
            } catch (error) {
                alert("Erro ao gerar relatório mensal: " + error.message);
            }
        });
    }

    // Carregar dados da empresa ao iniciar
    carregarDadosEmpresa();
});