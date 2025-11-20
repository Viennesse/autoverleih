import { useModal } from "../../hooks/useModal";
import { Modal } from "../ui/modal";
import Button from "../ui/button/Button";
import Input from "../form/input/InputField";
import Label from "../form/Label";
import axios from "axios";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import ReactCalendar from "../common/ReactCalendar";
import { PulseLoader } from "react-spinners";


export default function Cars() {

  const queryClient = useQueryClient()

  type Car = {
    _id: string;
    name: string;
    city: string;
    type: string;
    price: number;
    seats: number;
    fuel: string;
    automatic: boolean;
    luxus: boolean;
    images: string[];
    unavailable: { start: string; end: string; allday: boolean }[]  
  };

  interface ImageType {
    url: string;
    file?: File
  }

  type Error = {
    carNameError: string;
    carPriceError: string;
  };

  type ChangesOrDelete = {
    saveChanges: boolean;
    deleteCar: boolean;
  }

  type UpdateCarResult = {
    errorMessage: string;
    successMessage: string; 
    spinner: boolean;
  }

  const { isOpen, openModal, closeModal,
     isOpenSecond, openSecondModal,closeSecondModal,
     isOpenThird, openThirdModal, closeThirdModal
     } = useModal();

  const [carType, setCarType] = useState<string>('all');
  const [editingCar, setEditingCar] = useState<Car | null>(null);
  const [allCarImages, setAllCarImages] = useState<ImageType[]>([])
  const [errors, setErrors] = useState<Error>({carNameError: "", carPriceError: ""})
  const [updateCarResultMessage, setUpdateCarResultMessage] = useState<UpdateCarResult>({
    errorMessage: "",
    successMessage: "",
    spinner: false,
  });
  const [changesOrDelete, setChangesOrDelete] = useState<ChangesOrDelete>({saveChanges:false, deleteCar:false});

  
  useEffect(() => {
    if (editingCar) {
      const images = editingCar.images.map((img) => ({
        //url: `http://localhost:1000/uploads/${img}` -> backend serves images files
        url:`${import.meta.env.VITE_API_URL}/uploads/${img}`,
        file: undefined,
      }));
      setAllCarImages(images);   
      localStorage.setItem('allEvents', JSON.stringify(editingCar.unavailable))
    }
    return () => {
      localStorage.removeItem('allEvents')
    };
  }, [editingCar]); 

  const handleFileChange = (e:React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setAllCarImages((prev) => [...prev, { file, url: URL.createObjectURL(file) }]);
      e.target.value = '';
    }
  };

  const deleteImage = (imageUrl: string) => {
    setAllCarImages((prev) => prev.filter((img) => img.url !== imageUrl));
  } 

 
  const activeCars = (type:string)=> {
    setCarType(type)
  }
  

  const fetchCars = async () => {
    try {
     // axios.get('http://localhost:1000/api/cars/allCars');
     const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/cars/allCars`);
      return response.data;
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  //fetches cars on first render automatically and caches them
  const {data, ...other} = useQuery<Car[]>({ queryKey: ['cars'], queryFn: () => fetchCars(),
    staleTime: 1000 * 60 * 1, // 1 min fresh
    gcTime: 1000 * 60 * 5 // 5 min in a cache
   })

   


const onChangeCarName = (e:React.ChangeEvent<HTMLInputElement>) => {
  const value = e.target.value;	
  const regex = /^(?!\d+$)[A-Za-z\d\s]{4,16}$/
  if (!regex.test(value)) {
    setErrors((prev) => ({ ...prev, carNameError: "Car name must be at least 3 characters long" }));
  } else {
    setErrors((prev) => ({ ...prev, carNameError: "" }));
  }   
  setEditingCar((prev) => (prev ? { ...prev, name: value } : prev));
};

const onChangeCarPrice = (e:React.ChangeEvent<HTMLInputElement>) => {
  const value = Number(e.target.value)
  if(value < 70 || value > 700 ) {
    setErrors((prev) => ({ ...prev, carPriceError: "Car price must be between 70 and 700" }));
  }
  else {
    setErrors((prev) => ({ ...prev, carPriceError: "" }));
  } 
  setEditingCar((prev) => (prev ? { ...prev, price: Number(value) } : prev));
};

 const mutation = useMutation({
  mutationFn: (toDo:FormData) => {
    return axios.patch(`${import.meta.env.VITE_API_URL}/api/cars/update-car/${editingCar?._id}`,
        toDo)
    },
    onMutate: () => {
      setUpdateCarResultMessage({ errorMessage: "", successMessage: "", spinner: true });
    },
    onSuccess: () => {
    //queryClient.invalidateQueries({ queryKey: ['cars'] }); //update all cars
    //setUpdateCarResultMessage({ errorMessage: "", successMessage: "Car updated successfully", spinner: false });
    //localStorage.removeItem("allEvents")
    setTimeout(() => {
      setUpdateCarResultMessage({ errorMessage: "", successMessage: "Car updated succesfully!", spinner: false });
    }, 3000);
    setTimeout(() => {
      queryClient.invalidateQueries({ queryKey: ['cars'] }); //update all cars
      setUpdateCarResultMessage({ errorMessage: "", successMessage: "", spinner: false });
      closeModal()
      setEditingCar(null);
      console.log('Modal closed');
    }, 7000);
    console.log('Update successful', mutation.data);
  },
    onError: (error) => {
  
    setUpdateCarResultMessage({ errorMessage: "Error updating car", successMessage: "", spinner: false });
    setTimeout(() => {
      setUpdateCarResultMessage({ errorMessage: "", successMessage: "", spinner: false });
    }, 5000);
    console.error('Update failed:', error);
  }
  })


  const mutationDelete = useMutation({
    mutationFn: (id:string|undefined) => {
      return axios.delete(`${import.meta.env.VITE_API_URL}/api/cars/delete-car/${id}`)
    },
    onMutate: () => {
      setUpdateCarResultMessage({ errorMessage: "", successMessage: "", spinner: true });
    },
    onSuccess: () => {
      setTimeout(() => {
      setUpdateCarResultMessage({ errorMessage: "", successMessage: "Car deleted succesfully!", spinner: false });
    }, 3000);
    setTimeout(() => {
      queryClient.invalidateQueries({ queryKey: ['cars'] }); //update all cars
      setUpdateCarResultMessage({ errorMessage: "", successMessage: "", spinner: false });
      closeModal()
      closeThirdModal()
      setEditingCar(null);
      console.log('Modal closed');
    }, 7000);
      console.log('Delete successful');
    },
    onError: (error) => {
      setUpdateCarResultMessage({ errorMessage: "Error deleting car", successMessage: "", spinner: false });
      setTimeout(() => {
        setUpdateCarResultMessage({ errorMessage: "", successMessage: "", spinner: false });
        closeModal()
      closeThirdModal()
      setEditingCar(null);
      }, 5000);
     
    }
  })
  
const handleSave = () => {
    
    const formData = new FormData();
    if(editingCar) {
    formData.append('name', editingCar?.name);
    formData.append('type', editingCar?.type);
    formData.append('price', String(editingCar?.price)); //formdata accepts only string, on backend we convert it to number
    formData.append('city', editingCar?.city);
    formData.append('seats', String(editingCar?.seats));//formdata accepts only string, on backend we convert it to number
    formData.append('fuel', editingCar?.fuel);//formdata accepts only string, on backend we convert it to boolean
    formData.append('automatic', String(editingCar?.automatic));//formdata accepts only string, on backend we convert it to boolean
    formData.append('luxus', String(editingCar?.luxus)); //formdata accepts only string, on backend we convert it to boolean
    allCarImages.forEach((image) => {
      if (!image.file) { // If the image has url, append the URL
        formData.append("images", image.url.replace(`${import.meta.env.VITE_API_URL}/uploads/`, '')); //remove the url from the image
      } else {
        formData.append("uploadedFile", image.file); //append additional uploaded files
      }
    });
    }
    
    const allEvents = JSON.parse(localStorage.getItem("allEvents") || "[]") 
  
    formData.append('unavailable', JSON.stringify(allEvents));
    console.log(formData.get('unavailable'))

    mutation.mutate(formData)  //patch req 
    console.log("success");
    
  
   }



console.log(data)
console.log(other.isRefetching)
console.log(editingCar)
console.log(allCarImages)
console.log(localStorage.getItem('allEvents'))
console.log(errors)



  return (
    <div className="md:p-5 p-3 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
      <div > 
        <div>
          <div className="mb-8">
            <div className="inline-flex rounded-md shadow-xs" role="group">
              <button 
               value="all"
               onClick={(e) => activeCars(e.currentTarget.value)}
               type="button" 
               className={`${carType === "all" ? 'z-10 ring-2 ring-blue-700 text-blue-700 dark:ring-blue-500 dark:text-white outline-none' : 'text-gray-900 bg-white border border-gray-200'} px-4 py-2 text-sm font-medium rounded-s-lg border-t border-b border-gray-200 hover:bg-gray-100 hover:text-blue-700 focus:z-10 focus:ring-2 focus:ring-blue-700 focus:text-blue-700 dark:bg-gray-800 dark:border-gray-700 dark:text-white dark:hover:text-white dark:hover:bg-gray-700 dark:focus:ring-blue-500 dark:focus:text-white`}>
                All cars
              </button>
              <button type="button" onClick={(e)=> activeCars(e.currentTarget.value)}
              value="car" 
              className={`${carType === "car" ? 'z-10 ring-2 ring-blue-700 text-blue-700 dark:ring-blue-500 dark:text-white border rounded outline-none' : 'text-gray-900 bg-white border border-gray-200'} px-4 py-2 text-sm font-medium hover:bg-gray-100 hover:text-blue-700 focus:z-10 focus:ring-2 focus:ring-blue-700 focus:text-blue-700 dark:bg-gray-800 dark:border-gray-700 dark:text-white dark:hover:text-white dark:hover:bg-gray-700 dark:focus:ring-blue-500 dark:focus:text-white`}>
                Car
              </button>
              <button type="button" 
              onClick={(e)=> activeCars(e.currentTarget.value)}
              value="truck" 
              className={`${carType === "truck" ? 'z-10 ring-2 ring-blue-700 text-blue-700 dark:ring-blue-500 dark:text-white outline-none' : 'text-gray-900 bg-white border border-gray-200'} px-4 py-2 text-sm font-medium rounded-e-lg hover:bg-gray-100 hover:text-blue-700 focus:z-10 focus:ring-2 focus:ring-blue-700 focus:text-blue-700 dark:bg-gray-800 dark:border-gray-700 dark:text-white dark:hover:text-white dark:hover:bg-gray-700 dark:focus:ring-blue-500 dark:focus:text-white`}>
              Truck
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 gap-4  sm:grid-cols-2 md:gap-7 2xl:gap-x-32">

          {data?.filter(car =>
            carType === 'all' ? true :
            carType === 'truck' ? car.type === 'truck' :
            car.type === 'car'
          ) 
           .map((car) => (
              <div key={car._id} className="grid grid-cols-2 md:gap-2 md:p-5 p-3 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
                <div className="col-span-1 "> 
                  <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                  Name
                  </p>
                  <p className="text-sm font-medium text-gray-800 dark:text-white/90 w-min">
                  {car.name}
                  </p>
          
                  <p className="mb-2 mt-3 text-xs leading-normal text-gray-500 dark:text-gray-400">
                  City
                  </p>
                  <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {car.city}
                  </p>

                  <p className="mb-2 mt-3 text-xs leading-normal text-gray-500 dark:text-gray-400">
                  Type
                  </p>
                  <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                    {car.type}
                  </p>
                </div>

                <div className="grid grid-rows-3 col-span-1 justify-items-center"> 
                  <button
                  onClick={()=> {
                    //localStorage.setItem('allEvents', JSON.stringify(car.unavailable))
                    setEditingCar(car);
                    openModal()
                  }}
                 
                  className="order-last md:order-first flex mb-6 items-center justify-center gap-2 rounded-full border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200 w-28 "
                  >
                    <svg
                        className="fill-current"
                        width="18"
                        height="18"
                        viewBox="0 0 18 18"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M15.0911 2.78206C14.2125 1.90338 12.7878 1.90338 11.9092 2.78206L4.57524 10.116C4.26682 10.4244 4.0547 10.8158 3.96468 11.2426L3.31231 14.3352C3.25997 14.5833 3.33653 14.841 3.51583 15.0203C3.69512 15.1996 3.95286 15.2761 4.20096 15.2238L7.29355 14.5714C7.72031 14.4814 8.11172 14.2693 8.42013 13.9609L15.7541 6.62695C16.6327 5.74827 16.6327 4.32365 15.7541 3.44497L15.0911 2.78206ZM12.9698 3.84272C13.2627 3.54982 13.7376 3.54982 14.0305 3.84272L14.6934 4.50563C14.9863 4.79852 14.9863 5.2734 14.6934 5.56629L14.044 6.21573L12.3204 4.49215L12.9698 3.84272ZM11.2597 5.55281L5.6359 11.1766C5.53309 11.2794 5.46238 11.4099 5.43238 11.5522L5.01758 13.5185L6.98394 13.1037C7.1262 13.0737 7.25666 13.003 7.35947 12.9002L12.9833 7.27639L11.2597 5.55281Z"
                      fill=""
                      />
                    </svg>
                  Edit
                  </button>
                  <div className=" row-span-2 md:content-end content-start">
                    {car?.images[0]?.length > 0?
                    (<img
                      //src={`http://localhost:1000/uploads/${car.images[0]}`}
                      src={`${import.meta.env.VITE_API_URL}/uploads/${car.images[0]}`}
                      alt={car.name}
                      style={{ width: 'min-content', maxHeight: '130px'}}
                    />) : null} 
                  </div>
                </div>  
              </div>
            ))}

          </div>
        </div>
        
        <Modal 
          isOpen={isOpen} 
          onClose={() => {
          closeModal();
          setEditingCar(null);
          }}
          className="max-w-[700px] m-4"
        >
          <div className="no-scrollbar max-h-screen relative w-full max-w-[700px] overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-10 lg:pt-6">
            <div className="px-2 pr-14">
              <h4 className="mb-2 lg:text-2xl text-lg font-semibold text-gray-800 dark:text-white/90">
                Edit Car
              </h4>
              <p className="mb-4 text-sm text-gray-500 dark:text-gray-400 lg:mb-4">
                Update car details or
                <span
                onClick={() => {setChangesOrDelete(prev => ({...prev, deleteCar:true})); 
                openThirdModal()}}
                className="underline text-red-500 hover:text-red-700 cursor-pointer ml-2"
                role="button"
                >
                delete car
                </span>
              </p>
            </div>
            <form className="flex flex-col">
              <div className="custom-scrollbar h-[450px] overflow-y-auto px-2 pb-3  [&::-webkit-scrollbar]:w-4">
                <div className="mt-4">
                  <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
                    
                    <div className="col-span-2 xsm:col-span-1">
                      <Label>Car Name</Label>
                      <Input type="text" value={editingCar?.name || ""} 
                      className="py-2"
                      //className= {errors.carNameError ? "bg-red-50 border border-red-500 text-red-900 placeholder-red-700 text-sm rounded-lg focus:ring-red-500 dark:bg-gray-700 focus:border-red-500 block w-full p-2.5 dark:text-red-500 dark:placeholder-red-500 dark:border-red-500" : ""}
                      //onChange={(e) => setEditingCar(prev => prev? {...prev, name:e.target.value} : prev)}  
                      onChange={(e) => onChangeCarName(e)}
                      />
                      {errors.carNameError && <p className="text-red-500 text-sm mt-1">{errors.carNameError}</p>}
                    </div>

                    <div className="col-span-2 xsm:col-span-1 ">
                      <label htmlFor="types" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Type</label>                     
                      <select id="types" value={editingCar?.type || ""} 
                      onChange={(e) => setEditingCar(prev => prev? {...prev, type:e.target.value} : prev)}
                      className="block w-full p-2 mb-6 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500">
                        <option value="car">car</option>
                        <option value="truck">truck</option>
                      </select>
                    </div>

                    <div className="col-span-2 xsm:col-span-1">
                      <label htmlFor="cities" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">City</label>                     
                      <select id="cities" value={editingCar?.city || ""}
                      onChange={(e) => setEditingCar(prev => prev? {...prev, city:e.target.value} : prev)}
                      className="block w-full p-2 mb-6 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500">
                        <option value="Vienna">Vienna</option>
                        <option value="Linz">Linz</option>
                        <option value="Krems">Krems</option>
                        <option value="Villach">Villach</option>
                        <option value="Graz">Graz</option>
                        <option value="Gerasdorf">Gerasdorf</option>  
                      </select>
                    </div>

                    <div className="col-span-2 xsm:col-span-1">
                      <label htmlFor="fuel" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Fuel type</label>                     
                      <select id="fuel" value={editingCar?.fuel || ""}
                      onChange={(e) => setEditingCar(prev => prev? {...prev, fuel: e.target.value} : prev)}
                      className="block w-full p-2 mb-6 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500">
                        <option value="diesel">diesel</option>
                        <option value="petrol">petrol</option>
                        <option value="electric">electric</option>
                      </select>
                    </div>

                    <div className="col-span-2 xsm:col-span-1">
                      <label htmlFor="seats" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Seats number</label>                     
                      <select id="seats" value={editingCar?.seats || ""}
                      onChange={(e) => setEditingCar(prev => prev? {...prev, seats: Number(e.target.value)} : prev)}
                       className="block w-full p-2 mb-6 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500">
                        <option value={5}>5</option>
                        <option value={4}>4</option>
                        <option value={3}>3</option>
                        <option value={2}>2</option> 
                      </select>
                    </div>

                    <div className="col-span-2 xsm:col-span-1">
                      <label htmlFor="number-input" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
                        Price
                      </label>
                      <input type="number" min={70} max={700} value={editingCar?.price || ""}
                      onChange={(e) => onChangeCarPrice(e)}
                      //onChange={(e) => setEditingCar(prev => prev? {...prev, price: Number(e.target.value)} : prev)}
                      id="number-input" aria-describedby="helper-text-explanation" className=" h-9 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" 
                       required />
                      {errors.carPriceError && <p className="text-red-500 text-sm mt-1 w-full xsm:w-38  sm:w-full">{errors.carPriceError}</p>}
                    </div>

                    <div className="col-span-2 xsm:col-span-1">
                      <ul className="items-center w-full text-sm font-medium text-gray-900 bg-white border border-gray-200 rounded-lg sm:flex dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                        <li className="w-full border-b border-gray-200 sm:border-b-0 sm:border-r dark:border-gray-600">
                          <div className="flex items-center ps-3">
                            <input id="automatic-checkbox-list" value={editingCar?.automatic ? "true" : "false"}
                            checked={editingCar?.automatic}
                            onChange={(e) => setEditingCar(prev => prev? {...prev, automatic: e.target.checked} : prev)}
                            type="checkbox" className="w-6 h-6 text-blue-600 bg-gray-100 border-gray-300 rounded-sm dark:ring-offset-gray-700 dark:focus:ring-offset-gray-700 dark:bg-gray-600 dark:border-gray-500"/>
                            <label htmlFor="automatic-checkbox-list" className="w-full py-3 ms-2 text-sm font-medium text-gray-900 dark:text-gray-300">Automatic</label>
                          </div>
                        </li>
                        <li className="w-full border-b border-gray-200 sm:border-b-0 sm:border-r dark:border-gray-600">
                          <div className="flex items-center ps-3">
                            <input id="luxus-checkbox-list" value={editingCar?.luxus ? "true" : "false"}
                            checked={editingCar?.luxus}
                            onChange={(e) => setEditingCar(prev => prev? {...prev, luxus: e.target.checked} : prev)}
                            type="checkbox" className="w-6 h-6 text-blue-600 bg-gray-100 border-gray-300 rounded-sm  dark:ring-offset-gray-700 dark:focus:ring-offset-gray-700 dark:bg-gray-600 dark:border-gray-500"/>
                            <label htmlFor="luxus-checkbox-list" className="w-full py-3 ms-2 text-sm font-medium text-gray-900 dark:text-gray-300">Luxus</label>
                          </div>
                        </li>
                      </ul>
                    </div>

                    <div className="col-span-2 xsm:col-span-1">
                      <button
                      onClick={openSecondModal}
                      type="button" className=" flex items-center gap-2 text-sm text-gray-900 bg-white border border-gray-300 focus:outline-none hover:bg-gray-100 focus:ring-4 focus:ring-gray-100 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2 dark:bg-gray-800 dark:text-white dark:border-gray-600 dark:hover:bg-gray-700 dark:hover:border-gray-600 dark:focus:ring-gray-700">
                        Calendar
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-6">
                        <path d="M12.75 12.75a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM7.5 15.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM8.25 17.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM9.75 15.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM10.5 17.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM12 15.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM12.75 17.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM14.25 15.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM15 17.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM16.5 15.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM15 12.75a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM16.5 13.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z" />
                        <path fillRule="evenodd" d="M6.75 2.25A.75.75 0 0 1 7.5 3v1.5h9V3A.75.75 0 0 1 18 3v1.5h.75a3 3 0 0 1 3 3v11.25a3 3 0 0 1-3 3H5.25a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3H6V3a.75.75 0 0 1 .75-.75Zm13.5 9a1.5 1.5 0 0 0-1.5-1.5H5.25a1.5 1.5 0 0 0-1.5 1.5v7.5a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5v-7.5Z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>

                    <p className="col-span-2 font-medium text-l mb-3">Images</p>
                    <div className="col-span-2 grid grid-cols-1 xsm:grid-cols-2 gap-y-4 gap-x-4 overflow-x-hidden justify-items-center">
                      {allCarImages.map((image, index) => (
                      <div className="col-span-1 relative xsm:w-48 sm:w-60 max-w-fit p-4 border-solid border border-[#d3d3d3] rounded-[1vw]"
                       key={image.url.split('/').pop()}>
                        <button className="absolute top-2 right-2"
                          onClick={() => deleteImage(image.url)}
                        > 
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-6">
                          <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm-1.72 6.97a.75.75 0 1 0-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 1 0 1.06 1.06L12 13.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L13.06 12l1.72-1.72a.75.75 0 1 0-1.06-1.06L12 10.94l-1.72-1.72Z" clipRule="evenodd" />
                          </svg>
                        </button>
                        <img
                          //key={index}
                          src= {image.url}//{`${import.meta.env.VITE_API_URL}/uploads/${image.url}`} 
                          alt={`Car ${index}`}
                          className="w-[200px] h-[150px] object-contain"
                        />
                      </div>
                      ))}
                      {allCarImages.length <= 5 && (
                        <div className="flex items-center justify-center w-full xsm:w-38 sm:w-48">
                          <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center h-38 p-2 w-full  border-2 border-gray-300 border-solid rounded-lg cursor-pointer bg-gray-50 dark:hover:bg-gray-800 dark:bg-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:hover:border-gray-500 dark:hover:bg-gray-600">
                            <div className="flex flex-col items-center justify-center pt-2 pb-2">
                              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-6">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                              </svg>
                              <p className="mb-2  text-sm text-gray-500 dark:text-gray-400"><span className="font-semibold">Add image</span></p> 
                            </div>
                            <input id="dropzone-file"
                              onChange={(e)=>handleFileChange(e)}
                              type="file" className="hidden" 
                            />
                          </label>
                        </div> 
                      )  
                      }
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-6 ">
                  {updateCarResultMessage.spinner && (
                  <div className="col-span-2 sm:col-span-1 flex justify-center mt-6 gap-2">
                    <PulseLoader
                      color="#065ade"
                      size={13}
                      margin={8}
                      speedMultiplier={1}
                    />
                    <p className="md:text-xl text-lg text-[#065ade] text-500 dark:text-gray-400 ml-2">
                      Updating car...
                    </p>    
                  </div>
                  )}
                  {updateCarResultMessage.errorMessage && (
                    <div className="col-span-2 sm:col-span-1 flex justify-center mt-6 gap-2">
                      <p className="p-2 bg-[#ffb6b6] md:text-xl text-[18px] text-red-600 self-end text-center rounded-sm mt-1">{updateCarResultMessage.errorMessage}</p>
                    </div>
                  )}
                  {updateCarResultMessage.successMessage && (
                    <div className="col-span-2 sm:col-span-1 flex justify-center mt-6 gap-2">
                      <p className="p-2 bg-[#c1bfff] md:text-xl text-[18px] text-[#140bf8] self-end text-center rounded-sm mt-1">{updateCarResultMessage.successMessage}</p>  
                    </div>
                  )}

                  <div className="flex items-center justify-center col-span-2 sm:col-span-1 gap-3 px-2 mt-6 ">
                    <Button size="sm" variant="outline"
                      onClick={() => {
                      closeModal(); 
                      setEditingCar(null);
                    }}
                    >
                      Close
                    </Button>
                    <Button size="sm" disabled={errors.carNameError || errors.carPriceError? true:false}
                      onClick={()=> {
                        openThirdModal()
                        setChangesOrDelete(prev => ({...prev, saveChanges:true}));
                      }
                      }
                      type="button"
                    >
                      Save Changes
                    </Button>
                  </div>
                </div>
              </div>
            </form>
            </div>
        </Modal>

        <Modal isOpen={isOpenSecond} onClose={closeSecondModal} className="max-w-[600px] sm:m-4 m-0">
          <p className="flex w-full pt-8 pl-8 text-xl text-[#4607ff] font-semibold">CALENDAR</p>
          <p className="pl-8 pt-4">Click on date to add or delete events</p>
          <div className="grid grid-cols-2 sm:p-4 p-2 max-h-screen relative w-full max-w-[900px] overflow-y-auto rounded-3xl bg-white dark:bg-gray-900 ">
            <div className="col-span-2 sm:p-4 pt-4 border border-gray-200 rounded-2xl dark:border-gray-800 ">
                <ReactCalendar />
            </div>
          </div>
        </Modal>

        <Modal 
          isOpen={isOpenThird} 
          onClose={()=> {
          closeThirdModal()
          setChangesOrDelete(prev => ({...prev, saveChanges:false, deleteCar:false}));
          }} 
          className="max-w-[700px] m-4"
          showCloseButton={false}
          >
         
          
          {changesOrDelete.saveChanges &&  (
          <div className="no-scrollbar max-h-screen relative w-full max-w-[700px] overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-11">
            <div className="px-2 pr-14">
              <div className="grid grid-cols-6 gap-4">
                <h4 className=" col-span-6 mb-2 md:text-2xl text-lg font-semibold text-gray-800 dark:text-white/90">
                  Are you sure you want to save the changes?
                </h4>
                <div className="col-span-6 flex gap-6 px-2 md:mt-6 mt-3 justify-self-center">
                  <Button size="sm" variant="outline" className="!md:text-lg !text-sm !h-[45px]" 
                    onClick={()=> {
                    closeThirdModal()
                    setChangesOrDelete(prev => ({...prev, saveChanges:false, deleteCar:false}));
                  }}
                >
                    discard 
                  </Button>
                  <Button 
                    size="sm"
                    className="!md:text-xl !text-sm !h-[45px]"
                    onClick={()=> {
                    handleSave()
                    closeThirdModal();
                    setChangesOrDelete(prev => ({...prev, saveChanges:false, deleteCar:false}));
                  }}
                  >
                    yes,save changes
                  </Button>
                </div>
              </div>   
            </div>
          </div>)}

          {changesOrDelete.deleteCar && (
          <div className="no-scrollbar max-h-screen relative w-full max-w-[700px] overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-11">
            <div className="px-2 pr-14">
              <div className="grid grid-cols-6 gap-4">
                <h4 className=" col-span-6 mb-2 md:text-2xl text-lg font-semibold text-gray-800 dark:text-white/90">
                  Are you sure you want to deleta a car?
                </h4>
                <div className="col-span-6 flex gap-6 px-2 md:mt-6 mt-3 justify-self-center">   
                  <Button size="sm" variant="outline" className="!md:text-lg !text-sm !h-[45px]" 
                    onClick={()=> {
                    closeThirdModal()
                    setChangesOrDelete(prev => ({...prev, saveChanges:false, deleteCar:false}));
                  }}
                  >
                  discard 
                  </Button>
                  <Button size="sm" className="!md:text-xl !text-sm !h-[45px]"
                  onClick={() => {
                    setChangesOrDelete(prev => ({...prev, saveChanges:false, deleteCar:false}));
                    mutationDelete.mutate(editingCar?._id); //delete req

                 }}
                  >
                    delete
                  </Button>
                </div> 
              </div>   
            </div>
          </div>)}
          
          {updateCarResultMessage.spinner && (
            <div className="no-scrollbar max-h-screen relative w-full max-w-[700px] overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-11">
              <div className="col-span-2 sm:col-span-1 flex justify-center mt-2 gap-2">
                    <PulseLoader
                      color="#065ade"
                      size={13}
                      margin={8}
                      speedMultiplier={1}
                    />
                    <p className="md:text-xl text-lg text-[#065ade] text-500 dark:text-gray-400 ml-2">
                      Deleting car...
                    </p>    
                  </div>
            </div>)}

            {updateCarResultMessage.successMessage && (
            <div className="no-scrollbar max-h-screen relative w-full max-w-[700px] overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-11">
              <div className="col-span-2 sm:col-span-1 flex justify-center mt-2 gap-2">
                    <p className="md:text-xl text-lg text-[#065ade] text-500 dark:text-gray-400 ml-2">
                      Car deleted
                    </p>    
                  </div>
            </div>)}

            {updateCarResultMessage.errorMessage && (
            <div className="no-scrollbar max-h-screen relative w-full max-w-[700px] overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-11">
              <div className="col-span-2 sm:col-span-1 flex justify-center mt-2 gap-2">
                    <p className="md:text-xl text-lg text-[#065ade] text-500 dark:text-gray-400 ml-2">
                      Error deleting car
                    </p>    
                  </div>
            </div>)}
          
        </Modal>
        
      </div>  
    </div>
  );
}

