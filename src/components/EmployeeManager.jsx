import React, { useEffect, useState } from "react";
import { EmployeeApi } from "../services/api";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";


const schema = yup.object({
  name: yup.string().required().max(100),
  mobileNo: yup
    .string()
    .required("Mobile is required")
    .matches(/^[0-9]{10,15}$/, "Invalid mobile number"),
  location: yup.string().max(100).nullable(),
  department: yup.string().max(100).nullable(),
});

export default function EmployeeManager() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

    const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: yupResolver(schema) });

  useEffect(() => {
    (async () => {
      try {
        const data = await EmployeeApi.getAll();
        // Normalize response to always be an array
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.employees)
          ? data.employees
          : [];
  setEmployees(list);
  // debug: log the loaded shape so we can see what the API returned
  console.debug("Loaded employees (normalized):", list, "raw:", data);
      } catch {
        alert("Failed to load employees");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const onSubmit = async (data) => {
    try {
      const created = await EmployeeApi.create(data);
      // Normalize created item (could be returned directly or wrapped)
      const item = created && created.id
        ? created
        : created?.data
        ? created.data
        : created?.employee
        ? created.employee
        : created;

      // debug: log created shape
      console.debug("Created employee (normalized):", item, "raw:", created);

      setEmployees((prev) => [...(Array.isArray(prev) ? prev : []), item]);
      reset();
      alert("Employee added successfully");
    } catch {
      alert("Failed to create employee");
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="container mt-4">
      <h3 className="mb-3">Employee Management</h3>

      {/* Add Employee Form */}
      <form
        className="border rounded p-3 mb-4 shadow-sm bg-light"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="row g-3">
          <div className="col-md-3">
            <input
              className="form-control"
              placeholder="Name"
              {...register("name")}
            />
            <p className="text-danger small">{errors.name?.message}</p>
          </div>
          <div className="col-md-3">
            <input
              className="form-control"
              placeholder="Mobile No"
              {...register("mobile_no")}
            />
            <p className="text-danger small">{errors.mobileNo?.message}</p>
          </div>
          <div className="col-md-3">
            <input
              className="form-control"
              placeholder="Location"
              {...register("location")}
            />
          </div>
          <div className="col-md-3">
            <input
              className="form-control"
              placeholder="Department"
              {...register("department")}
            />
          </div>
        </div>
        <button type="submit" className="btn btn-primary mt-3">
          Add Employee
        </button>
      </form>

      {/* Employee Table */}
      <table className="table table-striped table-bordered">
        <thead className="table-dark">
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Mobile</th>
            <th>Location</th>
            <th>Department</th>
          </tr>
        </thead>
        <tbody>
          {(Array.isArray(employees) ? employees : []).map((e) => (
            <tr key={e.id}>
              <td>{e.id}</td>
              <td>{e.name}</td>
              <td>{e.mobileNo}</td>
              <td>{e.location}</td>
              <td>{e.department}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

}