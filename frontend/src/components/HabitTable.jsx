import { useState } from "react";

function HabitTable({habits,setHabits}){

const [text,setText]=useState("");

function addHabit(){

if(!text) return;

setHabits([
...habits,
{name:text,days:[false,false,false,false,false,false,false]}
]);

setText("");

}

function toggle(i,j){

const copy=[...habits];

copy[i].days[j]=!copy[i].days[j];

setHabits(copy);

}

return(

<div>

<h3>Track Habits</h3>

<input
value={text}
onChange={e=>setText(e.target.value)}
placeholder="Add Habit"
/>

<button onClick={addHabit}>ADD</button>

<table>

<thead>

<tr>

<th>Habit</th>
<th>Sun</th>
<th>Mon</th>
<th>Tue</th>
<th>Wed</th>
<th>Thu</th>
<th>Fri</th>
<th>Sat</th>

</tr>

</thead>

<tbody>

{habits.map((h,i)=>(

<tr key={i}>

<td>{h.name}</td>

{h.days.map((d,j)=>(

<td key={j}>

<input
type="checkbox"
checked={d}
onChange={()=>toggle(i,j)}
/>

</td>

))}

</tr>

))}

</tbody>

</table>

</div>

);

}

export default HabitTable;