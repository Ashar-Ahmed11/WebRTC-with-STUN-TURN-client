import React from 'react'
import AppContext from './appContext'
import { useState } from 'react'

const AppState = (props) => {
    const [helloworld, setHelloworld] = useState("Helloworld")
    const API_BASE = process.env.REACT_APP_API_BASE || 'http://192.168.1.182:8000'

    const getVideoToken = async (email, roomId) => {
        const res = await fetch(`${API_BASE}/api/video/token`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, roomId })
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Token request failed')
        return data.token
    }

    return (
        <AppContext.Provider value={{ helloworld, getVideoToken }}>
            {props.children}
        </AppContext.Provider>
    )
}


export default AppState