import React from "react";
import "./Reports.css";

const reportFiles = [
  {
    fileName: "BE project list 20-21.docx",
    label: "BE Project List 2020-21",
  },
  {
    fileName: "BE project list 24-25.docx",
    label: "BE Project List 2024-25",
  },
  {
    fileName: " BE project list-19_20 (1).docx",
    label: "BE Project List 2019-20",
  },
  {
    fileName: " BE project list-21-22.docx",
    label: "BE Project List 2021-22",
  },
  {
    fileName: "BE project list-22_23.docx",
    label: "BE Project List 2022-23",
  },
  {
    fileName: "BE project list23-24.....docx",
    label: "BE Project List 2023-24",
  },
];

const Reports = () => {
  return (
    <section className="reports-page">
      <div className="reports-header">
        <h1>BE Project Reports</h1>
        <p>Click on any file to download</p>
      </div>

      <div className="reports-grid">
        {reportFiles.map((report) => (
          <a
            key={report.fileName}
            className="report-card"
            href={`/assets/reports/${encodeURIComponent(report.fileName)}`}
            download
          >
            <span className="report-icon" aria-hidden="true">
              📄
            </span>
            <div className="report-content">
              <h3>{report.label}</h3>
              <p>{report.fileName}</p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
};

export default Reports;
