import { useEffect, useState } from "react"
import { productsApi } from "../../lib/axios";
import { Link, useParams } from "react-router-dom"

// URL da imagem de fundo
const BACKGROUND_IMAGE_URL = "https://fesorter.github.io/other_assets/background.png"

export function Menu(){

    const[characters,setCharacters]=useState([])
    // Estado para a URL da Logo (deve ser inserida aqui)
    const LOGO_URL = "https://cdn.fireemblemwiki.org/0/0d/FEPR_logo.png" // <--- INSIRA O CAMINHO DA SUA LOGO AQUI

    useEffect(() => {

            async function getCharacterList(){
            // Assumindo que 'data' é um array de objetos onde cada um tem 'name' e 'image'
            // Ex: [{ name: "Hero 1", image: "/path/to/img1.jpg" }, ...]
            const data = await productsApi.getCharacterList()
            // console.log(data) // Não é mais necessário, mas ajuda no debug
            setCharacters(data)
        }

        getCharacterList()

    }, [])
    

    return(
        
        <div 
            className="min-h-screen bg-fixed bg-cover bg-center p-8"
            style={{ backgroundImage: `url(${BACKGROUND_IMAGE_URL})` }}
        >
            
            {/* 2. Espaço Grande para a Logo no topo, centralizado */}
            <div className="flex justify-center mb-12">
                <div className="flex flex-col items-center max-w-4xl">
                    {/* Logo ajustada para preencher a largura */}
                    <img 
                        src={LOGO_URL} 
                        alt="Logo do Jogo/App" 
                        
                        className="w-full h-auto object-contain mb-4 drop-shadow-xl" 
                    />
                    
                    {/* Texto Enfático */}
                    <h1 className="text-6xl font-extrabold text-white uppercase tracking-widest drop-shadow-[0_5px_5px_rgba(0,0,0,0.8)] text-center font-serif">
                        Cap Calculator
                    </h1>
                </div>
            </div>

            {/* 3. Contêiner Principal da Lista - Layout Grid */}
            <div className="max-w-6xl mx-auto">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">

                {
                    characters?.map((char, idx) => {
                        
                        const characterImage = char.iconSmall || 'https://via.placeholder.com/150/000000/FFFFFF?text=SEM+IMAGEM'

                        return (
                            <Link 
                                key={idx} 
                                to={`/character/${char.name}`}
                                
                                className="border border-white/50 hover:border-white transition-all duration-300 block"
                            >
                                {/* Item da Tabela (Card do Personagem) */}
                                <div className="flex flex-col items-center justify-between p-4 bg-black/50 h-full">
                                    
                                    {/* Imagem do Personagem */}
                                    <div className="w-full h-32 mb-3">
                                        <img 
                                            src={characterImage} 
                                            alt={char.name} 
                                            className="w-full h-full object-cover rounded-md"
                                        />
                                    </div>
                                    
                                    {/* Nome do Personagem em Branco */}
                                    <span className="text-white text-lg font-semibold text-center mt-auto">
                                        {char.name}
                                    </span>
                                </div>
                            </Link>
                        )
                    })
                }
                </div>
            </div>

        </div>
    )
}