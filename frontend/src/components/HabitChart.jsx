import { Bar } from "react-chartjs-2";
import {
Chart as ChartJS,
CategoryScale,
LinearScale,
BarElement
} from "chart.js";

ChartJS.register(CategoryScale,LinearScale,BarElement);

function HabitChart({habits}){

const data={

labels:habits.map(h=>h.name),

datasets:[{

label:"Completion",

data:habits.map(h=>h.days.filter(Boolean).length),

backgroundColor:"green"

}]

};

return(

<div style={{width:"500px"}}>

<Bar data={data}/>

</div>

);

}

export default HabitChart;