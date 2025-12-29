using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddInterviewFrameAnalysis : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "InterviewFrameAnalyses",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    InterviewId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    FaceDetected = table.Column<bool>(type: "bit", nullable: false),
                    Emotion = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    AttentionScore = table.Column<double>(type: "float", nullable: false),
                    EyeContact = table.Column<bool>(type: "bit", nullable: false),
                    HeadPose = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Confidence = table.Column<double>(type: "float", nullable: false),
                    FrameWidth = table.Column<int>(type: "int", nullable: false),
                    FrameHeight = table.Column<int>(type: "int", nullable: false),
                    Timestamp = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatedDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ModifiedDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatedById = table.Column<string>(type: "nvarchar(450)", nullable: true),
                    ModifiedById = table.Column<string>(type: "nvarchar(450)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_InterviewFrameAnalyses", x => x.Id);
                    table.ForeignKey(
                        name: "FK_InterviewFrameAnalyses_AspNetUsers_CreatedById",
                        column: x => x.CreatedById,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_InterviewFrameAnalyses_AspNetUsers_ModifiedById",
                        column: x => x.ModifiedById,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_InterviewFrameAnalyses_Interviews_InterviewId",
                        column: x => x.InterviewId,
                        principalTable: "Interviews",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_InterviewFrameAnalyses_CreatedById",
                table: "InterviewFrameAnalyses",
                column: "CreatedById");

            migrationBuilder.CreateIndex(
                name: "IX_InterviewFrameAnalyses_InterviewId",
                table: "InterviewFrameAnalyses",
                column: "InterviewId");

            migrationBuilder.CreateIndex(
                name: "IX_InterviewFrameAnalyses_ModifiedById",
                table: "InterviewFrameAnalyses",
                column: "ModifiedById");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "InterviewFrameAnalyses");
        }
    }
}
