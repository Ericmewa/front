import React, { useMemo, useState } from "react";
import {
  Button,
  Divider,
  Table,
  Tag,
  Spin,
  Empty,
  Card,
  Row,
  Col,
  Input,
  Badge,
  Typography,
} from "antd";
import {
  SearchOutlined,
  FileTextOutlined,
  UserOutlined,
  CustomerServiceOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";
import { useGetChecklistsByCreatorQuery } from "../../api/checklistApi";
import CheckerReviewChecklistModal from "../../components/modals/CheckerReviewChecklistModal";
import dayjs from "dayjs";
// import ReviewChecklistModal from "../../components/modals/ReviewChecklistModal";
import CreatorCompletedChecklistModal from "../../components/modals/CreatorCompletedChecklistModal";
import { useSelector } from "react-redux";
/* ---------------- THEME COLORS ---------------- */
const PRIMARY_BLUE = "#164679";
const ACCENT_LIME = "#b5d334";
const HIGHLIGHT_GOLD = "#fcb116";
const LIGHT_YELLOW = "#fcd716";
const SECONDARY_PURPLE = "#7e6496";
const SUCCESS_GREEN = "#52c41a";

const { Text } = Typography;

const Completed = () => {
  const [selectedChecklist, setSelectedChecklist] = useState(null);
  const [searchText, setSearchText] = useState("");

  /* ---------------- FETCH DATA ---------------- */
  // const {
  //   data: allChecklists = [],
  //   isLoading,
  //   refetch,
  // } = useGetChecklistsByCreatorQuery();

  const { user } = useSelector((state) => state.auth);

  const creatorId = user?.id;

  const { data: allChecklists = [], isLoading } =
    useGetChecklistsByCreatorQuery(creatorId, {
      skip: !creatorId,
    });

  console.log("Creator ID:", creatorId);
  console.log("Redux user:", user);
  console.log("Creator ID:", user?._id);
  console.log("All Checklists in MyQueue:", allChecklists);

  /* ---------------- FILTER APPROVED ---------------- */
  const filteredData = useMemo(() => {
    let filtered = allChecklists.filter(
      (c) => c.status?.toLowerCase() === "approved"
    );

    if (searchText) {
      const q = searchText.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.dclNo?.toLowerCase().includes(q) ||
          c.customerNumber?.toLowerCase().includes(q) ||
          c.customerName?.toLowerCase().includes(q) ||
          c.loanType?.toLowerCase().includes(q) ||
          c.approvedBy?.name?.toLowerCase().includes(q)
      );
    }

    return filtered;
  }, [allChecklists, searchText]);

  /* ---------------- TABLE COLUMNS ---------------- */
  const columns = [
    {
      title: "DCL No",
      dataIndex: "dclNo",
      width: 140,
      fixed: "left",
      render: (text) => (
        <div
          style={{
            fontWeight: "bold",
            color: PRIMARY_BLUE,
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <FileTextOutlined style={{ color: SECONDARY_PURPLE }} />
          {text}
        </div>
      ),
    },
    {
      title: "Customer No",
      dataIndex: "customerNumber",
      width: 110,
      render: (text) => (
        <div style={{ color: SECONDARY_PURPLE, fontWeight: 500, fontSize: 13 }}>
          {text || "—"}
        </div>
      ),
    },
    {
      title: "Customer Name",
      dataIndex: "customerName",
      width: 160,
      render: (text) => (
        <div
          style={{
            fontWeight: 600,
            color: PRIMARY_BLUE,
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <CustomerServiceOutlined style={{ fontSize: 12 }} />
          {text}
        </div>
      ),
    },
    {
      title: "IBPS No", // ✅ New IBPS NO column
      dataIndex: "ibpsNo",
      width: 140,
      render: (text) => (
        <span
          style={{
            color: PRIMARY_BLUE,
            fontWeight: 500,
            fontFamily: "monospace",
            backgroundColor: text ? "rgba(181, 211, 52, 0.1)" : "transparent",
            padding: "2px 6px",
            borderRadius: 4,
            fontSize: 13,
          }}
        >
          {text || "Not set"}
        </span>
      ),
    },
    {
      title: "Loan Type",
      dataIndex: "loanType",
      width: 120,
      render: (text) => (
        <div style={{ fontSize: 12, color: "#666", fontWeight: 500 }}>
          {text}
        </div>
      ),
    },
    {
      title: "Checker - Approver",
      dataIndex: "approvedBy",
      width: 140,
      render: (approver) => (
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <UserOutlined style={{ color: PRIMARY_BLUE, fontSize: 12 }} />
          <span
            style={{
              color: PRIMARY_BLUE,
              fontWeight: 500,
              fontSize: 13,
            }}
          >
            {approver?.name || "N/A"}
          </span>
        </div>
      ),
    },
    {
      title: "Docs",
      dataIndex: "documents",
      width: 70,
      align: "center",
      render: (docs = []) => {
        const totalDocs =
          docs.reduce(
            (total, category) => total + (category.docList?.length || 0),
            0
          ) || 0;

        return (
          <Tag
            color={LIGHT_YELLOW}
            style={{
              fontSize: 11,
              borderRadius: 999,
              fontWeight: "bold",
              color: PRIMARY_BLUE,
              border: `1px solid ${HIGHLIGHT_GOLD}`,
              minWidth: 28,
              textAlign: "center",
            }}
          >
            {totalDocs}
          </Tag>
        );
      },
    },
    {
      title: "Completed Date",
      dataIndex: "updatedAt",
      width: 120,
      render: (date) => (
        <div style={{ fontSize: 12, fontWeight: 500 }}>
          {date ? dayjs(date).format("DD/MM/YYYY") : "—"}
        </div>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      width: 100,
      fixed: "right",
      render: () => (
        <Tag
          color="success"
          style={{ fontWeight: "bold", fontSize: 11 }}
          icon={<CheckCircleOutlined />}
        >
          Approved
        </Tag>
      ),
    },
  ];

  /* ---------------- TABLE STYLES ---------------- */
  const customTableStyles = `
    .creator-completed-table .ant-table-wrapper {
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 10px 30px rgba(22, 70, 121, 0.08);
      border: 1px solid #e0e0e0;
    }
    .creator-completed-table .ant-table-thead > tr > th {
      background-color: #f7f7f7 !important;
      color: ${PRIMARY_BLUE} !important;
      font-weight: 700;
      padding: 14px 12px !important;
      border-bottom: 3px solid ${SUCCESS_GREEN} !important;
    }
    .creator-completed-table .ant-table-tbody > tr:hover > td {
      background-color: rgba(82, 196, 26, 0.1) !important;
      cursor: pointer;
    }
  `;

  return (
    <div style={{ padding: 24 }}>
      <style>{customTableStyles}</style>

      {/* ---------------- HEADER ---------------- */}
      <Card
        style={{
          marginBottom: 24,
          borderRadius: 8,
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          borderLeft: `4px solid ${SUCCESS_GREEN}`,
        }}
        bodyStyle={{ padding: 16 }}
      >
        <Row justify="space-between" align="middle">
          <Col>
            <h2
              style={{
                margin: 0,
                color: PRIMARY_BLUE,
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              Completed Checklists
              <Badge
                count={filteredData.length}
                style={{ backgroundColor: SUCCESS_GREEN }}
              />
            </h2>
            <p style={{ margin: "4px 0 0", color: "#666" }}>
              Checklists approved by checkers
            </p>
          </Col>
        </Row>
      </Card>

      {/* ---------------- FILTER ---------------- */}
      <Card
        size="small"
        style={{
          marginBottom: 16,
          background: "#fafafa",
          borderRadius: 8,
        }}
      >
        <Row gutter={16}>
          <Col xs={24} sm={12} md={8}>
            <Input
              prefix={<SearchOutlined />}
              placeholder="Search by DCL, Customer, Loan Type or Checker"
              allowClear
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </Col>
        </Row>
      </Card>

      <Divider>
        <Text strong>Approved Checklists ({filteredData.length})</Text>
      </Divider>

      {/* ---------------- TABLE ---------------- */}
      {isLoading ? (
        <Spin style={{ display: "block", margin: "40px auto" }} />
      ) : filteredData.length === 0 ? (
        <Empty description="No approved checklists found" />
      ) : (
        <div className="creator-completed-table">
          <Table
            rowKey="_id"
            columns={columns}
            dataSource={filteredData}
            pagination={{ pageSize: 10, showSizeChanger: true }}
            scroll={{ x: 1000 }}
            onRow={(record) => ({
              onClick: () => setSelectedChecklist(record),
            })}
          />
        </div>
      )}

      {/* ---------------- MODAL ---------------- */}
      {selectedChecklist && (
        // <CheckerReviewChecklistModal
        //   open
        //   checklist={selectedChecklist}
        //   onClose={() => {
        //     setSelectedChecklist(null);
        //     refetch();
        //   }}
        // />

        // <ReviewChecklistModal
        <CreatorCompletedChecklistModal
          checklist={selectedChecklist}
          open={!!selectedChecklist}
          onClose={() => setSelectedChecklist(null)}
        />
      )}
    </div>
  );
};

export default Completed;
