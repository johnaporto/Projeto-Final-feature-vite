import axios from 'axios';



class ProductsApi {

    constructor() {
       
        this.axios = axios.create({
            baseURL: import.meta.env.VITE_API_BASE_URL
        });
    }

    async getCharacter({nome}) {
        try {
            
            const endpoint = `/api/characters/${nome}`; 
            
            
            console.log("Tentando GET em:", this.axios.defaults.baseURL + endpoint); 

            const response = await this.axios.get(endpoint); 
            return response.data;
        } catch (error) {
            console.error(error);
            return [];
        }
    }

    async getCharacterList() {
        try {
            const response = await this.axios.get(`/home`);
            return response.data;
        } catch (error) {
            console.error(error);
            return [];
        }
    }
    
    
    async executeLevelUp(characterName, payload) {
        try {
            
            const endpoint = `/api/characters/${characterName}/levelup`;
            
           
            const response = await this.axios.put(endpoint, payload);

            
            return response.data; 
        } catch (error) {
            console.error("Erro no executeLevelUp:", error.response || error);
            
            throw error; 
        }
    }

    async executeClassChange(characterName) {
        try {
            const endpoint = `/api/characters/${characterName}/ClassChange`;
            
            const response = await this.axios.get(endpoint);
            return response.data;
        } catch (error) {
            console.error("Erro no executeClassChange:", error.response?.data || error);
            throw error;
        }
    }
}


const productsApi = new ProductsApi(); 

export { productsApi };
