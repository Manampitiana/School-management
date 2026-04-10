import { createContext, useContext, useState, useEffect } from "react";
import axiosClient from "../services/axios";

const StateContext = createContext({
    currentUser: {},
    setCurrentUser: () => { },
    userToken: null,
    setUserToken: () => { },
});

export const ContextProvider = ({ children }) => {
    const [currentUser, _setCurrentUser] = useState(() => {
        const savedUser = localStorage.getItem('USER_DATA');
        return savedUser ? JSON.parse(savedUser) : {};
    });

    const [userToken, _setUserToken] = useState(
        localStorage.getItem('ACCESS_TOKEN') || ''
    );

    // ✅ Fetch /me rehefa misy token — hahazoana data vaovao (classes, children...)
    useEffect(() => {
        if (!userToken) return;
    
        const controller = new AbortController();
    
        axiosClient.get('/me', {
            signal: controller.signal
        })
        .then(response => {
            setCurrentUser(response.data);
        })
        .catch(error => {
            if (error.name !== 'CanceledError') {
                console.error('Failed to fetch user data:', error);
            }
        });
    
        return () => {
            controller.abort();
        };
    
    }, [userToken]);

    const setCurrentUser = (user) => {
        if (user && Object.keys(user).length > 0) {
            localStorage.setItem('USER_DATA', JSON.stringify(user));
            _setCurrentUser(user);
        } else {
            localStorage.removeItem('USER_DATA');
            _setCurrentUser({});
        }
    };

    const setUserToken = (token) => {
        if (token) {
            localStorage.setItem('ACCESS_TOKEN', token);
        } else {
            localStorage.removeItem('ACCESS_TOKEN');
        }
        _setUserToken(token);
    };

    const logout = () => {
        localStorage.removeItem('ACCESS_TOKEN');
        localStorage.removeItem('USER_DATA');
        _setUserToken('');
        _setCurrentUser({});
    };

    return (
        <StateContext.Provider value={{
            currentUser,
            setCurrentUser,
            userToken,
            setUserToken,
            logout
        }}>
            {children}
        </StateContext.Provider>
    );
}

export const useStateContext = () => useContext(StateContext);