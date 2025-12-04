import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import { Character } from './components/modules/Character.jsx';
import { Menu } from './components/modules/Menu.jsx';
import { LevelUp } from './components/modules/LevelUp.jsx'; 
import App from './App.jsx';


const router = createBrowserRouter([
  {
    path: "/",
    element: <App />, 
    children: [
      {
        path: "/menu",
        element: <Menu />,
      },
      {
        path: "/character/:nome",
        element: <Character />, 
      },
      {
        
        path: "/character/:nome/levelup", 
        element: <LevelUp />, 
      },
      
      {
        path: "/",
        element: <Menu />, 
      },
    ]
  },
]); 

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
)