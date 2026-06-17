import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { useState } from "react";
import {toast} from "sonner";
import axios from "axios"
import { BACKEND_URL } from "@/lib/config";
export function Form(){
    const [github, setGithub] = useState("");


    async function onSubmit(){
        if(!github){
            toast("Please provide valid github url");
            return;
        }
        await axios.post(`${BACKEND_URL}/api/v1/pre-interview`,{
            github
        })

        
    }
    return(
        <div className="flex min-h-screen flex-col items-center justify-center">
      <div>
        <h2 className='scroll-m-20 border-b pb-2 text-3xl font-semibold tracking-tight first:mt-0'>
          Welcome to the Vine-Interview.
        </h2>
        <div className="p-2">
          <Input placeholder="Github URL" onChange={e => setGithub(e.target.value)}/>
        </div>
        <div className="flex justify-center p-4">
          <Button onClick={onSubmit}>Start Interview</Button>
        </div>
      </div>
    </div>
    )
}