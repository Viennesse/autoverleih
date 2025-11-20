import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';


const ConfirmEmail = () => {

// AFTER USER HAS CLICKED ON ACCOUNT CONFIRMATION LINK SENDED VIA EMAIL
  const [message, setMessage] = useState('');
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const confirmEmail = async () => {
      const token = searchParams.get('token');
      try {
        const response = await axios.patch(`${process.env.REACT_APP_BACKEND_URL}/api/users/confirm-email`,
           { token });
        setMessage(response.data.message);
      } catch (err) {
        console.log(err);
        if(err?.response?.data?.message) {
          setMessage(err.response.data.message);
        }else {
        setMessage(err.message);

        }
        
      }
    };

    confirmEmail();
  }, [searchParams]);

  return (
  <p style={{textAlign:"center", fontWeight:"700", fontSize:"18px", margin:"20px"}}>
    {message}
  </p>
  )

}

export default ConfirmEmail