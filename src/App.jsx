import { Outlet } from 'react-router-dom'
import { ShoppingProvider } from './contexts/ShoppingProvider'


function App() {

  return (
    <ShoppingProvider>
      <div className='min-h-screen'>
        <Outlet /> 
      </div>
    </ShoppingProvider>
  )
}

export default App