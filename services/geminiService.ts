import { GoogleGenAI, Type } from "@google/genai";
import { Project, Task } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // A simple alert for demonstration purposes. In a real app, handle this more gracefully.
  // FIX: Throw an error if the API key is not set, as this is a critical failure.
  // The alert is also a UI element which is not appropriate for a service file.
  throw new Error("API_KEY environment variable not set. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

interface SuggestedTask {
  title: string;
  description: string;
}

export const suggestTasksForProject = async (project: Project, existingTasks: Task[], customInstructions: string): Promise<SuggestedTask[]> => {
  const existingTaskTitles = existingTasks.map(t => `- ${t.title}`).join('\n');
  
  const prompt = `
    Based on the following project, suggest a list of 5 to 7 high-level tasks to get started.
    Project Name: ${project.name}
    Project Description: ${project.description}
    
    The project already has the following tasks planned:
    ${existingTaskTitles.length > 0 ? existingTaskTitles : "No tasks planned yet."}

    Please suggest NEW and DISTINCT tasks that complement the existing ones. Do not repeat any of the tasks listed above.
    
    Provide a list of tasks. For each task, provide a title and a brief one-sentence description.
    Do not include tasks like 'Create project' or 'Define requirements' as they are already done.
    Focus on actionable development, design, or planning steps.

    Here are some additional instructions from the user:
    "${customInstructions}"
  `;
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tasks: {
              type: Type.ARRAY,
              description: "A list of suggested tasks for the project.",
              items: {
                type: Type.OBJECT,
                properties: {
                  title: {
                    type: Type.STRING,
                    description: "The title of the task."
                  },
                  description: {
                    type: Type.STRING,
                    description: "A brief, one-sentence description of the task."
                  }
                },
                required: ["title", "description"]
              }
            }
          },
          required: ["tasks"]
        }
      }
    });

    const jsonText = response.text.trim();
    const result = JSON.parse(jsonText);
    return result.tasks || [];

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to generate task suggestions.");
  }
};

export const suggestProjectDescription = async (projectTitle: string): Promise<string> => {
  if (!projectTitle.trim()) {
    return "";
  }
  
  const prompt = `
    Generate a concise, professional, and engaging one-sentence project description for a project titled "${projectTitle}".
    The description should be suitable for a project management tool.
    Do not add any preamble or extra text, just return the description itself.
  `;
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    const description = response.text.trim().replace(/^"|"$/g, ''); // Clean up potential quotes
    return description;

  } catch (error) {
    console.error("Error calling Gemini API for description suggestion:", error);
    throw new Error("Failed to generate project description.");
  }
};