import { Line } from "react-chartjs-2";
import {
Chart as ChartJS,
CategoryScale,
LinearScale,
PointElement,
LineElement
} from "chart.js";

ChartJS.register(
CategoryScale,
LinearScale,
PointElement,
LineElement
);

function ConsistencyChart({habits}){

const days=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

const totals = days.map((_,i)=>
habits.reduce((s,h)=>s+(h.days[i]?1:0),0)
);

const data={

labels:days,

datasets:[{

label:"Consistency",

data:totals,

borderColor:"green"

}]

};

return(

<div style={{width:"500px"}}>

<Line data={data}/>

</div>

);

}

export default ConsistencyChart;