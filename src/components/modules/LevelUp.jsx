import { useEffect, useState, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { productsApi } from "../../lib/axios"; 

const MAX_LEVEL_CAP = 20;
const BACKGROUND_IMAGE_URL = "https://fesorter.github.io/other_assets/background.png"; 

const statNames = ["HP", "Força", "Magia", "Destreza", "Velocidade", "Sorte", "Defesa", "Resistência"];

export function LevelUp() {
    const { nome } = useParams();
    const navigate = useNavigate(); 
    
    const [character, setCharacter] = useState(null); 
    const [loading, setLoading] = useState(true);
    
    const [levelsToAscend, setLevelsToAscend] = useState(1); 
    const [levelsConfirmed, setLevelsConfirmed] = useState(0); 
    
    const [isConfirmed, setIsConfirmed] = useState(false); 
    
    const initialGains = [0, 0, 0, 0, 0, 0, 0, 0];
    const [gains, setGains] = useState(initialGains); 

    
    useEffect(() => {
        async function fetchCharacterData() {
            setLoading(true);
            try {
                const data = await productsApi.getCharacter({ nome }); 
                setCharacter(data);
                
                if (data.level >= MAX_LEVEL_CAP) {
                    setLevelsToAscend(0);
                } else {
                    setLevelsToAscend(1);
                }
            } catch (error) {
                console.error("Erro ao buscar dados do personagem:", error);
                setCharacter(null); 
            } finally {
                setLoading(false);
            }
        }
        
        if (nome) {
            fetchCharacterData();
        }
    }, [nome]);

    
    
    const maxLevels = useMemo(() => {
        if (!character) return 0; 
        return MAX_LEVEL_CAP - character.level;
    }, [character]);
    
    const newLevel = character ? character.level + levelsToAscend : 0;
    const levelColorClass = newLevel === MAX_LEVEL_CAP && maxLevels > 0 ? "text-green-400" : "text-white";

    const handleIncrementLevel = () => {
        setLevelsToAscend(prev => Math.min(prev + 1, maxLevels));
    };

    const handleDecrementLevel = () => {
        const minVal = maxLevels === 0 ? 0 : 1;
        setLevelsToAscend(prev => Math.max(prev - 1, minVal));
    };

    const handleConfirmLevels = () => {
        if (levelsToAscend > 0) {
            setLevelsConfirmed(levelsToAscend);
            setIsConfirmed(true);
        }
    };
    
    const maxGainLimits = useMemo(() => {
        if (!character || !levelsConfirmed) {
            return initialGains; 
        }

        
        const caps = character.currentCapsAll;     
        const stats = character.characterStatsAll; 

        if (!Array.isArray(caps) || !Array.isArray(stats) || caps.length !== 8 || stats.length !== 8) {
            console.error("ERRO DE DADOS: As listas de Caps ou Stats não são arrays de tamanho 8.");
            return initialGains; 
        }

        const limits = caps.map((cap, index) => {
            const numericCap = Number(cap);
            const numericStat = Number(stats[index]);
            
            if (isNaN(numericCap) || isNaN(numericStat)) return 0;
            
            const neededForCap = numericCap - numericStat; 
            const limit = Math.max(0, Math.min(levelsConfirmed, neededForCap));
            
            return limit;
        });
        
        return limits;

    }, [character, levelsConfirmed]);


    const handleGainChange = (index, delta) => {
        setGains(prevGains => {
            const newGains = [...prevGains];
            const maxLimit = maxGainLimits[index];
            const newGainValue = newGains[index] + delta;
            
            const clampedValue = Math.max(0, Math.min(newGainValue, maxLimit));
            newGains[index] = clampedValue;
            
            return newGains;
        });
    };
    
    
    const handleApplyGains = async () => {
        if (levelsConfirmed === 0) return;

        const payload = {
            levelsGained: levelsConfirmed,
            attributeGains: gains, 
        };

        console.log("Enviando dados de Level Up para o Backend:", payload);
        
        try {
            
            await productsApi.executeLevelUp(character.name, payload);
            
            alert(`Parabéns! ${levelsConfirmed} nível(is) e atributos foram aplicados a ${character.name}.`);
            
            
            navigate(`/character/${character.name}`);
            
        } catch (error) {
            console.error("Erro ao aplicar ganhos de nível:", error);
            alert("Falha ao aplicar ganhos de nível. Verifique o console para mais detalhes.");
        }
    };
    // ------------------------------------------------------------------


    if (loading) return <div className="text-white p-4 min-h-screen bg-gray-900">Carregando dados...</div>;
    if (!character) return <div className="text-red-400 p-4 min-h-screen bg-gray-900">Não foi possível encontrar os dados do personagem.</div>;


    // --- Renderização da Etapa 1: Seleção de Níveis (Inalterada) ---
    if (!isConfirmed) {
        return (
            
            <div 
                className="min-h-screen text-white p-8"
                style={{ backgroundImage: `url(${BACKGROUND_IMAGE_URL})`, backgroundAttachment: 'fixed', backgroundSize: 'cover' }} 
            >
                <div className="bg-gray-900/80 p-8 rounded-lg shadow-2xl backdrop-blur-sm">
                    
                    <h1 className="text-4xl font-bold mb-6 border-b border-gray-700 pb-2">
                        Subir de Nível: {character.name}
                    </h1>

                    <div className="flex items-start space-x-12 p-6 rounded-lg">
                        
                        <div className="flex flex-col items-start min-w-[200px]">
                            <p className="text-xl text-gray-400 mb-2">Novo Level Proposto:</p>
                            <div className="flex items-baseline">
                                <span className="text-2xl font-semibold mr-2 text-gray-300">Lv.</span>
                                <span className={`text-7xl font-extrabold ${levelColorClass}`}>
                                    {newLevel}
                                </span>
                            </div>
                        </div>
                        
                        <div className="flex items-center space-x-0 bg-gray-700/80 rounded-lg shadow-inner border border-gray-600">
                            
                            <button
                                onClick={handleDecrementLevel} 
                                disabled={levelsToAscend <= 1 || maxLevels === 0}
                                className="bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white font-bold h-[72px] w-12 text-3xl transition-colors rounded-l-lg"
                            >
                                −
                            </button>
                            
                            <span className="text-5xl font-extrabold w-16 text-center bg-gray-800 h-[72px] flex items-center justify-center">
                                {levelsToAscend}
                            </span>
                            
                            <button
                                onClick={handleIncrementLevel} 
                                disabled={levelsToAscend >= maxLevels || maxLevels === 0}
                                className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white font-bold h-[72px] w-12 text-3xl transition-colors rounded-r-lg"
                            >
                                +
                            </button>
                        </div>

                        <button
                            onClick={handleConfirmLevels} 
                            disabled={maxLevels === 0 || levelsToAscend === 0}
                            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-bold h-[72px] px-8 rounded-lg text-lg transition-colors ml-6"
                        >
                            CONFIRMAR
                        </button>
                    </div>
                    
                    {maxLevels === 0 && (
                        <p className="text-red-400 mt-4 text-lg">Nível máximo ({MAX_LEVEL_CAP}) atingido. Subida de nível não é possível.</p>
                    )}
                </div>
            </div>
        );
    }


    // --- Renderização da Etapa 2: Distribuição de Ganhos ---
    const totalGainsDistributed = gains.reduce((sum, current) => sum + current, 0);

    return (
        <div 
            className="min-h-screen text-white p-8"
            style={{ backgroundImage: `url(${BACKGROUND_IMAGE_URL})`, backgroundAttachment: 'fixed', backgroundSize: 'cover' }} 
        >
            <div className="bg-gray-900/80 p-8 rounded-lg shadow-2xl backdrop-blur-sm">
                
                <h1 className="text-4xl font-bold mb-6 border-b border-gray-700 pb-2">
                    Distribuir Ganhos: {character.name}
                </h1>
                
                <p className="text-xl mb-6 text-gray-400">
                    Níveis confirmados para distribuição: <span className="font-bold text-yellow-400">{levelsConfirmed}</span>.
                    Total de pontos distribuídos: <span className="font-bold text-blue-400">{totalGainsDistributed}</span>
                </p>

                {/* Contêiner dos 8 Contadores de Ganho */}
                <div className="flex flex-wrap justify-start gap-4 p-4 bg-gray-800/70 rounded-lg">
                    {statNames.map((name, index) => (
                        <div key={name} className="flex flex-col items-center p-2 border border-gray-700 rounded-md">
                            
                            <p className="text-sm font-semibold mb-1 text-gray-300">{name}</p>
                            
                            <div className="flex items-center space-x-0 bg-gray-700 rounded-md shadow-inner">
                                
                                <button
                                    onClick={() => handleGainChange(index, -1)}
                                    disabled={gains[index] <= 0}
                                    className="bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white font-bold h-10 w-8 text-xl transition-colors rounded-l-md"
                                >
                                    −
                                </button>
                                
                                <span className="text-2xl font-extrabold w-8 text-center bg-gray-800 h-10 flex items-center justify-center">
                                    {gains[index]}
                                </span>
                                
                                <button
                                    onClick={() => handleGainChange(index, 1)}
                                    disabled={gains[index] >= maxGainLimits[index]}
                                    className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white font-bold h-10 w-8 text-xl transition-colors rounded-r-md"
                                >
                                    +
                                </button>
                            </div>
                            
                            <p className="text-xs text-gray-400 mt-1">Máx: {maxGainLimits[index]}</p>
                        </div>
                    ))}
                </div>

                {/* Botão para Finalizar a Distribuição */}
                <div className="mt-8 flex justify-between items-center">
                    <Link 
                        to={`/character/${character.name}`} 
                        className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-6 rounded text-lg transition-colors"
                    >
                        Voltar
                    </Link>

                    <button
                        
                        onClick={handleApplyGains} 
                        disabled={levelsConfirmed === 0}
                        className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-bold py-3 px-6 rounded text-lg transition-colors"
                    >
                        APLICAR Ganhos
                    </button>
                </div>
                
            </div>
        </div>
    );
}