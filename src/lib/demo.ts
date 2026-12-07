import { type Workspace } from "./types";
import { relativeDay } from "./workspace";

export function demoWorkspace(): Workspace {
  const day = relativeDay;
  return {
    clients: [
      { id: "c-studio", name: "Maya Patel", company: "Studio North", email: "maya@studionorth.example", phone: "+91 00000 01001", notes: "Send a short progress update before the Thursday design review." },
      { id: "c-fern", name: "Jordan Lee", company: "Fern & Field", email: "jordan@fernfield.example", phone: "", notes: "Jordan signs off on all creative deliverables." },
      { id: "c-kin", name: "Sam Rivera", company: "Kinfolk Coffee", email: "sam@kinfolk.example", phone: "+91 00000 01002", notes: "Share production-ready exports alongside editable files." },
      { id: "c-orbit", name: "Avery Chen", company: "Orbit Labs", email: "avery@orbitlabs.example", phone: "", notes: "Batch feedback after internal product reviews." },
      { id: "c-light", name: "Riley Brooks", company: "Lighthouse Co.", email: "riley@lighthouse.example", phone: "", notes: "" },
    ],
    projects: [
      { id: "p-north", clientId: "c-studio", title: "Brand Identity Refresh", description: "Refresh the visual identity and build a practical brand guide for the studio team.", budget: 6800000, agreed: 6400000, start: day(-18), deadline: day(5), status: "In Progress", priority: "High", progress: 72 },
      { id: "p-fern", clientId: "c-fern", title: "E-commerce Redesign", description: "Design a clearer shopping journey from the collection page to checkout.", budget: 5800000, agreed: 5600000, start: day(-12), deadline: day(10), status: "In Progress", priority: "High", progress: 45 },
      { id: "p-kin", clientId: "c-kin", title: "Spring Campaign", description: "Create the visual direction and launch assets for the seasonal coffee collection.", budget: 3200000, agreed: 3000000, start: day(-3), deadline: day(16), status: "Planning", priority: "Medium", progress: 15 },
      { id: "p-orbit", clientId: "c-orbit", title: "Product Landing Page", description: "Create a responsive product page for the upcoming beta.", budget: 3200000, agreed: 3000000, start: day(-27), deadline: day(22), status: "On Hold", priority: "Low", progress: 30 },
      { id: "p-light", clientId: "c-light", title: "Editorial Style Guide", description: "Create reusable typography and layout rules for the editorial team.", budget: 4200000, agreed: 4200000, start: day(-58), deadline: day(-14), status: "Completed", priority: "Medium", progress: null },
      { id: "p-photo", clientId: "c-kin", title: "Product Photography", description: "Art direction and shot list for the winter range.", budget: 2800000, agreed: 2800000, start: day(-47), deadline: day(-24), status: "Completed", priority: "Low", progress: null },
    ],
    tasks: [
      { id: "t-north-1", projectId: "p-north", title: "Present brand concepts", description: "Walk the client through both directions and agree on one.", deadline: day(1), priority: "High", status: "In Progress", milestone: true, completedOn: "" },
      { id: "t-fern-1", projectId: "p-fern", title: "Review checkout wireframes", description: "Review the mobile checkout before finalizing the desktop flow.", deadline: day(3), priority: "High", status: "To Do", milestone: false, completedOn: "" },
      { id: "t-kin-1", projectId: "p-kin", title: "Share campaign moodboard", description: "Share visual directions ahead of the kickoff call.", deadline: day(6), priority: "Medium", status: "To Do", milestone: false, completedOn: "" },
      { id: "t-north-2", projectId: "p-north", title: "Collect stakeholder feedback", description: "", deadline: day(-2), priority: "Medium", status: "To Do", milestone: false, completedOn: "" },
      { id: "t-north-3", projectId: "p-north", title: "Complete brand discovery", description: "", deadline: day(-9), priority: "Medium", status: "Completed", milestone: true, completedOn: day(-9) },
      { id: "t-fern-2", projectId: "p-fern", title: "Map product categories", description: "", deadline: day(-4), priority: "Low", status: "Completed", milestone: false, completedOn: day(-4) },
      { id: "t-light-1", projectId: "p-light", title: "Hand off style guide", description: "", deadline: day(-14), priority: "High", status: "Completed", milestone: true, completedOn: day(-14) },
    ],
    deliverables: [
      { id: "d-north", projectId: "p-north", title: "Brand concepts deck", description: "Two visual identity directions with sample layouts.", status: "Submitted", submittedOn: day(0), link: "", attachment: null, history: [
        { title: "Brand concepts deck", description: "Two visual identity directions with sample layouts.", status: "Pending", submittedOn: "", link: "", attachment: null, changedAt: day(-5) + "T12:00:00" },
      ] },
      { id: "d-fern", projectId: "p-fern", title: "Checkout wireframes", description: "Mobile and desktop checkout flows.", status: "Revision Required", submittedOn: day(-3), link: "", attachment: null, history: [] },
      { id: "d-kin", projectId: "p-kin", title: "Campaign moodboard", description: "Visual references for the spring collection.", status: "Pending", submittedOn: "", link: "", attachment: null, history: [] },
      { id: "d-light", projectId: "p-light", title: "Editorial playbook", description: "Final guide with type, layout, and examples.", status: "Approved", submittedOn: day(-15), link: "", attachment: null, history: [] },
    ],
    payments: [
      { id: "pay-fern", projectId: "p-fern", amount: 2400000, date: day(-3), type: "Advance", method: "UPI", notes: "Deposit received." },
      { id: "pay-north", projectId: "p-north", amount: 3200000, date: day(-12), type: "Advance", method: "Bank transfer", notes: "50% deposit." },
      { id: "pay-light", projectId: "p-light", amount: 4200000, date: day(-13), type: "Final", method: "Bank transfer", notes: "" },
      { id: "pay-photo", projectId: "p-photo", amount: 2800000, date: day(-22), type: "Final", method: "Bank transfer", notes: "" },
      { id: "pay-orbit", projectId: "p-orbit", amount: 1000000, date: day(-24), type: "Advance", method: "Bank transfer", notes: "" },
    ],
  };
}
