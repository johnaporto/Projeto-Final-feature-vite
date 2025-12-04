import { useEffect, useState, useCallback } from "react"
import { Link, useParams } from "react-router-dom"
import { productsApi } from "../../lib/axios"; 

export function Character() {
    const [character, setCharacter] = useState({})
    
    
    const [showClassModal, setShowClassModal] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

    const params = useParams()

    // 1. Função de busca isolada para permitir o "recarregamento" da página
    const fetchCharacterData = useCallback(async () => {
        if (!params.nome) return;
        try {
            const data = await productsApi.getCharacter({ nome: params.nome });
            setCharacter(data);
        } catch (error) {
            console.error("Erro ao buscar personagem:", error);
        }
    }, [params.nome]);

    // 2. Carrega os dados iniciais
    useEffect(() => {
        fetchCharacterData();
    }, [fetchCharacterData]);

    // Lógica para mostrar o botão de mudança de classe
    const canPromote = character.level >= 10 && !character.isPromoted;

    // --- AÇÃO PRINCIPAL: Executa a mudança e recarrega ---
    const handleClassChangeConfirm = async () => {
        setIsProcessing(true);
        try {
            
            await productsApi.executeClassChange(character.name);
            
           
            setShowClassModal(false);
            
            
            await fetchCharacterData();
            
            alert("Classe alterada com sucesso!"); 
            
        } catch (error) {
            console.error(error);
            alert("Erro ao mudar de classe.");
        } finally {
            setIsProcessing(false);
           
            setShowClassModal(false); 
        }
    };

    
    const levelUpContent = character.level === 20 ? (
        <span className="text-red-400 font-bold">Máx. Atingido</span>
    ) : (
        <Link 
            to={`/character/${character.name}/levelup`} 
            className="text-white hover:text-yellow-400 transition-colors duration-200 block font-semibold"
        >
            subir de nível
        </Link>
    );

    // Conteúdo da Linha de Mudança de Classe (Abre o Popup)
    const classChangeContent = canPromote ? (
        <tr className="border-b border-white hover:bg-white/10 transition-colors">
            <td className="p-3 text-xl bg-gray-800/80 text-center">
                <button 
                    onClick={() => setShowClassModal(true)}
                    className="text-white hover:text-green-400 transition-colors duration-200 block font-semibold w-full h-full cursor-pointer"
                >
                    Mudar de Classe
                </button>
            </td>
        </tr>
    ) : null;
    
    return (
        <div className="min-w-screen min-h-screen bg-[url(https://fesorter.github.io/other_assets/background.png)] text-white p-4 relative">
            
            {/* --- POPUP DE CONFIRMAÇÃO --- */}
            {showClassModal && (
                <div className="fixed inset-0 bg-black/70 flex justify-center items-center z-50">
                    <div className="bg-gray-800 border-2 border-white p-6 rounded-lg shadow-2xl max-w-sm w-full text-center">
                        <h2 className="text-2xl font-bold mb-4 text-yellow-400">Confirmar Promoção</h2>
                        <p className="mb-6 text-gray-300">
                            Deseja promover <strong>{character.name}</strong> para a próxima classe?
                        </p>
                        
                        <div className="flex justify-center gap-4">
                            <button 
                                onClick={() => setShowClassModal(false)}
                                disabled={isProcessing}
                                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded font-bold transition-colors"
                            >
                                Cancelar
                            </button>
                            <button 
                                onClick={handleClassChangeConfirm}
                                disabled={isProcessing}
                                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded font-bold transition-colors flex items-center gap-2"
                            >
                                {isProcessing ? "Processando..." : "Sim, Mudar"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <h1 className="text-2xl mb-4">Detalhes do Personagem</h1>

            <div className="flex flex-col md:flex-row gap-16 mb-10 items-start"> 
                
                {/* Lado Esquerdo: Imagem e Infos */}
                <div className="flex flex-col md:flex-row gap-8 items-start">
                    <div className="w-[230px] h-[250px] bg-gray-700/80 border border-white flex-shrink-0 overflow-hidden flex justify-center items-end">
                        <img 
                            src={character.iconBig || 'https://via.placeholder.com/230x250/374151/FFFFFF?text=ICON'}
                            alt={`Imagem de ${character.name}`} 
                            className="object-none max-w-none" 
                        />
                    </div>

                    <div className="flex flex-col gap-9 justify-center" style={{ height: '250px' }}> 
                        <span className="text-3xl"> 
                            Nome: <span className="font-semibold">{character.name}</span>
                        </span>
                        <span className="text-3xl"> 
                            Classe: <span className="font-semibold">{character.currentClass}</span>
                        </span>
                        <span className="text-3xl"> 
                            Level: <span className="font-semibold">{character.level}</span>
                        </span>
                    </div>
                </div>

                {/* Lado Direito: Opções */}
                <div className="flex-shrink-0"> 
                    <table className="text-left border-collapse border border-white w-full" style={{ height: '250px', minWidth: '200px' }}>
                        <tbody>
                            <tr className="border-b border-white hover:bg-white/10 transition-colors">
                                <td className="p-3 text-xl bg-gray-800/80 text-center">
                                    {levelUpContent}
                                </td>
                            </tr>
                            
                            {classChangeContent}

                            <tr className="border-b border-white">
                                <td className="p-3 text-xl bg-gray-800/80 text-center">
                                    <span className="text-gray-500">-</span>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Tabela de Stats */}
            <div className="w-full overflow-x-auto">
                <table className="min-w-full text-center border-collapse table-fixed"> 
                    <thead>
                        <tr className="bg-white/10">
                            <th className="p-4 border border-white/50 w-1/10">Estatística</th>
                            <th className="p-4 border border-white/50 w-1/10">HP</th>
                            <th className="p-4 border border-white/50 w-1/10">Força</th>
                            <th className="p-4 border border-white/50 w-1/10">Magia</th>
                            <th className="p-4 border border-white/50 w-1/10">Destreza</th>
                            <th className="p-4 border border-white/50 w-1/10">Velocidade</th>
                            <th className="p-4 border border-white/50 w-1/10">Sorte</th>
                            <th className="p-4 border border-white/50 w-1/10">Defesa</th>
                            <th className="p-4 border border-white/50 w-1/10">Resistência</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr className="text-lg">
                            <td className="p-3 text-left border border-white/50 font-semibold w-1/10">Stats Atuais</td>
                            {character.characterStatsAll?.map(
                                (stats, idx) => <td className="p-3 border border-white/50 w-1/10" key={idx}>{stats}</td>
                            )}
                        </tr>
                        <tr className="text-lg">
                            <td className="p-3 text-left border border-white/50 font-semibold w-1/10">Taxa de crescimento</td>
                            {character.growthRatesAll?.map(
                                (stats, idx) => <td className="p-3 border border-white/50 w-1/10" key={idx}>{(stats * 100).toFixed(0)}%</td>
                            )}
                        </tr>
                        <tr className="text-lg">
                            <td className="p-3 text-left border border-white/50 font-semibold w-1/10">Probabilidade de Máximo</td>
                            {character.characterProbabilitiesAll?.map(
                                (stats, idx) => <td className="p-3 border border-white/50 w-1/10" key={idx}>{(stats * 100).toFixed(2)}%</td>
                            )}
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    )
}