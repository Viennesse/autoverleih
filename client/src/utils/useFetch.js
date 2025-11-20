import { useEffect, useState } from "react"
import axios from "axios";


const useFetch = (url) => {

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(false)
    const [data, setData] = useState(null)

    useEffect(() => {

        setLoading(true)

        const fetch = async () => {
            
            try{
            setLoading(false)
            const res = await axios.get(url)
            setData(res.data)
            } catch(err) {
                setError(err)
            }
        }
        
        fetch()

    }, [url])


  return {data, error, loading}
}

export default useFetch