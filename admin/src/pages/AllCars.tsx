import PageBreadcrumb from "../components/common/PageBreadCrumb";
import PageMeta from "../components/common/PageMeta";
import Cars from "../components/Cars/Cars";


export default function AllCars() {

    
  return (
    <>
      <PageMeta
        title="React.js AllCars | TailAdmin - Next.js Admin Dashboard Template"
        description="This is React.js AllCars page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      <PageBreadcrumb pageTitle="All Cars" />
      <div className="rounded-2xl  bg-white md:p-5 p-2 -800 dark:bg-white/[0.03] lg:p-6">
        
        <div className="space-y-6">
          <Cars /> 
        </div>
       
      </div>
    </>
  );
}



